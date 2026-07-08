import os
import json
import random
import itertools
import asyncio
import time
import threading
import re
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError
from pydantic import BaseModel, Field

credentials_path = Path(__file__).parent / "credentials.env"
load_dotenv(dotenv_path=credentials_path, override=True)

API_KEYS = [
    os.getenv("GEMINI_KEY_ACCOUNT_1"),
    os.getenv("GEMINI_KEY_ACCOUNT_2"),
    os.getenv("GEMINI_KEY_ACCOUNT_3"),
    os.getenv("GEMINI_KEY_ACCOUNT_4"),
    os.getenv("GEMINI_KEY_ACCOUNT_5"),
    os.getenv("GEMINI_KEY_ACCOUNT_6"),
    os.getenv("GEMINI_KEY_ACCOUNT_7")
]

API_KEYS = [key for key in API_KEYS if key]
_key_cycle = itertools.cycle(API_KEYS) if API_KEYS else None
_key_lock = threading.Lock()

def get_rotated_client():
    if not API_KEYS:
        return genai.Client()
    with _key_lock:
        selected_key = next(_key_cycle)
    return genai.Client(api_key=selected_key)

def clean_json_response(raw_text: str) -> str:
    if not raw_text:
        return "{}"
    cleaned = re.sub(r'^```(?:json)?\s*', '', raw_text.strip(), flags=re.IGNORECASE)
    cleaned = re.sub(r'\s*```$', '', cleaned)
    return cleaned

def resilient_generate(client, model, contents, config, max_retries=4):
    """Smart retry with key rotation: on failure, grab a fresh key instead of retrying the same stalled key."""
    last_exception = Exception("Generation failed: max retries reached or no retries configured.")
    current_client = client
    for attempt in range(max_retries):
        try:
            return current_client.models.generate_content(model=model, contents=contents, config=config)
        except Exception as e:
            last_exception = e
            # Rotate to a completely new key for the next attempt
            current_client = get_rotated_client()
            wait_time = min(3 * (2 ** attempt), 10)  # 3s → 6s → 10s → 10s
            time.sleep(wait_time)
    raise last_exception

def load_local_ledger() -> dict:
    storage_path = Path(__file__).parent / "storage" / "competitor_ledger.json"
    try:
        with open(storage_path, "r") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {}

# --- SHARED PROMPT CONSTRAINTS ---
TONE_CONSTRAINTS = """
CORE TONE & VOCABULARY CONSTRAINT:
You are a sharp, witty, conversational D2C Growth Hacker. You speak like you are explaining a playbook to a founder over coffee. 
Use an 8th-grade reading level. Keep sentences short. Use simple words. Be punchy. 
STRICTLY BANNED WORDS: "leverage", "holistic", "synergize", "paradigm", "omnichannel", "vantage", "commensurate", "infrastructure". DO NOT use these words under any circumstances.
"""

def get_brand_constraint(company_name: str) -> str:
    return f"""
BRAND NAME CONSTRAINT:
The user's company is STRICTLY named "{company_name}". 
You must output this exact name naturally in your responses. 
ABSOLUTE ZERO TOLERANCE for placeholders like "[User's Brand]", "[Brand Name]", bracketed text, or generic terms like "your company". 
Always use "{company_name}".
"""

# ---------------------------------------------------------
# Agent 0.89: Parallel Extraction Agent
# ---------------------------------------------------------
class PriceDelta(BaseModel):
    product: str
    old_price: str
    new_price: str
    change_pct: str

class ScoreShift(BaseModel):
    old: str
    new: str
    delta: str

class CompetitorExtraction(BaseModel):
    competitor_name: str
    price_deltas: list[PriceDelta] = Field(description="Extract any price changes for products.")
    sentiment_shift: ScoreShift = Field(description="Extract any shifts in sentiment scores.")
    rating_shift: ScoreShift = Field(description="Extract any shifts in app ratings.")
    critical_complaints: list[str] = Field(description="Exact complaint texts from data")
    hiring_signals: list[str] = Field(description="Exact hiring trends from data")
    vulnerabilities: list[str] = Field(description="Exact vulnerability texts from data")
    marketing_pivot: str = Field(description="From X channel to Y channel")
    linguistic_payload: str = Field(description="Raw, unedited marketing catchphrases, ad hooks, slogans, and visual ad structures found on their pages. Preserve exact phrasing.")
    tactical_interpretation: str = Field(description="1-2 sentence aggressive interpretation of what this competitor's moves mean.")

class BatchExtractionResult(BaseModel):
    batch_label: str
    competitors: list[CompetitorExtraction]
    batch_vs_user_assessment: str = Field(description="2-3 sentence assessment of how this batch threatens the user's brand.")

def parallel_extraction_sub_call(client, batch_data: dict, user_data: dict, company_name: str, batch_label: str) -> dict:
    prompt = f"""{TONE_CONSTRAINTS}
{get_brand_constraint(company_name)}

ROLE & VOICE PROFILE:
You are a tactical data extractor for a D2C brand. You are analyzing a specific batch ({batch_label}) of 3 competitors.

TASK:
Extract structured intelligence from these competitors:
{json.dumps(batch_data, indent=2)}

CRITICAL: Extract the 'linguistic_payload'. Preserve the EXACT phrasing of their ad copy, slogans, and hooks. Do not summarize this field.

Return the data using the provided JSON schema.
"""
    response = resilient_generate(
        client=client,
        model='gemini-3.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=BatchExtractionResult,
        )
    )
    return json.loads(clean_json_response(response.text))

async def run_agent_089_parallel(hybrid_competitor_data: dict, user_data: dict, company_name: str) -> list[dict]:
    competitor_ids = list(hybrid_competitor_data.keys())
    batches = [competitor_ids[0:3], competitor_ids[3:6], competitor_ids[6:9]]
    batch_labels = ["Alpha", "Beta", "Gamma"]
    
    clients = [get_rotated_client() for _ in range(3)]
    
    results = await asyncio.gather(
        asyncio.to_thread(parallel_extraction_sub_call, clients[0], {cid: hybrid_competitor_data[cid] for cid in batches[0] if cid in hybrid_competitor_data}, user_data, company_name, batch_labels[0]),
        asyncio.to_thread(parallel_extraction_sub_call, clients[1], {cid: hybrid_competitor_data[cid] for cid in batches[1] if cid in hybrid_competitor_data}, user_data, company_name, batch_labels[1]),
        asyncio.to_thread(parallel_extraction_sub_call, clients[2], {cid: hybrid_competitor_data[cid] for cid in batches[2] if cid in hybrid_competitor_data}, user_data, company_name, batch_labels[2]),
    )
    return list(results)

# ---------------------------------------------------------
# Agent 1: Competitor Tracking Agent (Text Output)
# ---------------------------------------------------------
class TrackingResult(BaseModel):
    user_company_scraped_summary: str = Field(description="Exactly 3 short, punchy, conversational bullet points capturing the user brand's core product focus and active target audience based on scraped content.")
    delta_summary: str = Field(description="The complete multi-rival landscape analysis. Must look like an aggressive operational briefing detailing competitor deltas over the last 30 days and what it means for the user's growth strategy.")
    aggregated_linguistic_payloads: str = Field(description="Combined raw marketing hooks and ad copy from all competitors, preserved verbatim for downstream use.")

def competitor_tracking_agent(request_data: dict, company_name: str) -> dict:
    client = get_rotated_client()
    
    hybrid_competitor_data = request_data.get("hybrid_competitor_data", {})
    
    # Strip massive text bodies so we don't choke the downstream agents
    lightweight_ledger = {}
    for cid, data in hybrid_competitor_data.items():
        lightweight_ledger[cid] = {k: v for k, v in data.items() if k != "live_or_simulated_copy"}
        
    selected_display_names = [data.get("brand_display_name", cid) for cid, data in hybrid_competitor_data.items()]
    batch_results = request_data.get("batch_results", [])
    
    prompt = f"""{TONE_CONSTRAINTS}
{get_brand_constraint(company_name)}

ROLE & VOICE PROFILE:
You are a brilliant, fast-talking D2C growth hacker who cuts through noise instantly. 
You are briefing the founder of {company_name} over coffee. Speak directly, confidently, and with edge. 
CRITICAL RULE: No sentence can be longer than 15 words. Use simple words. Keep it punchy. Witty language only. Wack all corporate fluff.

TASK 1: USER BRAND ESSENCE
Read the raw scraped markdown from {company_name}'s website:
---
{request_data.get('scraped_content')}
---
Isolate what {company_name} sells and who they target. Write exactly 3 short, snappy bullet points inside 'user_company_scraped_summary'. Make it look clean.

TASK 2: COMPETITOR DELTA ANALYSIS
Analyze the selected rivals: {', '.join(selected_display_names)}.
You MUST analyze ALL {len(selected_display_names)} rivals mentioned above. Do not skip any.
Here is the pre-processed structured extraction data from the parallel batch jobs:
---
{json.dumps(batch_results, indent=2)}
---
Here is the raw ledger data for fallback/deltas:
---
{json.dumps(lightweight_ledger, indent=2)}
---

In the 'delta_summary' field, write an intense operational briefing. Create a clearly labeled section for EACH competitor using their FULL BRAND NAME as the header.
For each rival, look at the structured intelligence provided. Do not just dump numbers. Interpret the movement:
1. PRICING CHANGES: Calculate the drop or spike. Explain the business meaning.
2. MARKETING SHIFTS: Highlight ad hooks and channel pivots.
3. OPERATIONAL SIGNALS: Read their hiring trends. Call out death loops.
4. CUSTOMER FRICTION: Explicitly name-drop items from vulnerabilities. Use their exact quality issues against them.

Conclude the briefing with a bold "COMBINED MARKET ASSESSMENT" paragraph. Tell {company_name} exactly what this chaotic landscape means for their business growth this week.

In the 'aggregated_linguistic_payloads' field, gather all 'linguistic_payload' strings from the batch data and present them clearly so the downstream Recommendation Agent can use them verbatim.

CRITICAL RULES:
- Never use words from the banned list.
- Never write "[User's Brand]" or use any generic brackets. Always write "{company_name}" naturally.
- Keep sentences short, direct, and incredibly easy to understand.
"""
    
    response = resilient_generate(
        client=client,
        model='gemini-3.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=TrackingResult,
        )
    )
    
    parsed = json.loads(clean_json_response(response.text))
    
    return {
        "selected_competitors": selected_display_names,
        "delta_summary": parsed.get("delta_summary", ""),
        "user_company_scraped_summary": parsed.get("user_company_scraped_summary", ""),
        "aggregated_linguistic_payloads": parsed.get("aggregated_linguistic_payloads", "")
    }

# ---------------------------------------------------------
# Agent 2: Data Intelligence Agent (Structured Output)
# ---------------------------------------------------------
class CompetitorScore(BaseModel):
    competitor_name: str
    financial: int = Field(description="Vulnerability score from 1-10 based on cash flow signals, liquidation, and sudden pricing deep drops.")
    financial_interpretation: str = Field(description="Brutal, short 1-sentence breakdown explaining why they got this financial score and what it means for growth.")
    sentiment: int = Field(description="Vulnerability score from 1-10 based on public customer anger, social drops, and app store ratings.")
    sentiment_interpretation: str = Field(description="Short, sharp 1-sentence explanation of their current public brand perception failure.")
    product: int = Field(description="Vulnerability score from 1-10 based on hardware bugs, bricked sensors, and customer returns.")
    product_interpretation: str = Field(description="Short, witty 1-sentence critique exposing their recent product quality regressions.")
    marketing: int = Field(description="Vulnerability score from 1-10 based on ad spend panic, channel pivots, or generic messaging.")
    marketing_interpretation: str = Field(description="Short 1-sentence breakdown of their core marketing campaign flaws.")
    key_data_points: list[str] = Field(description="Exactly 2 or 3 raw numbers, percentages, or concrete hiring facts pulled from the delta text that back up these scores.")

class VulnerabilityScores(BaseModel):
    financial: int = Field(description="Combined market vulnerability score from 1-10")
    sentiment: int = Field(description="Combined market vulnerability score from 1-10")
    product: int = Field(description="Combined market vulnerability score from 1-10")
    marketing: int = Field(description="Combined market vulnerability score from 1-10")

class IntelligenceData(BaseModel):
    per_competitor_breakdown: list[CompetitorScore] = Field(description="Expanded scores and interpretations for EACH competitor analyzed")
    combined_vulnerability_scores: VulnerabilityScores
    core_vulnerability: str = Field(description="The single absolute biggest collective market gap across all rivals, naming the weakest brands explicitly.")
    market_threat_level: str = Field(description="Must be exactly one of these words: LOW, MEDIUM, HIGH, or CRITICAL")

def data_intelligence_agent(delta_summary: str, company_name: str) -> dict:
    client = get_rotated_client()
    
    prompt = f"""{TONE_CONSTRAINTS}
{get_brand_constraint(company_name)}

ROLE & VOICE PROFILE:
You are an aggressive D2C data scientist who turns raw metrics into operational weapons.
Keep sentences under 15 words. Use direct, simple language. Be witty, direct, and hyper-critical.
Wipe out all polite corporate buffer speak.

TASK:
Process the competitor tracking landscape summary below:
---
{delta_summary}
---

For EACH competitor mentioned, score their current business vulnerability from 1 to 10 across the four pillars (Financial, Sentiment, Product, Marketing).
You MUST return a score profile for ALL competitors present in the summary. Do not skip any.
A score of 1 means they are perfectly stable and impossible to exploit. A score of 10 means they are in a catastrophic state and are a complete sitting duck.

CRITICAL: For every single score you assign, you MUST write a short, sharp 1-sentence interpretation inside the schema fields. Answer: "Why does this specific score matter for {company_name}'s growth right now?"
Do not give raw numbers without a clear, brutal explanation. Extract 2 or 3 specific numbers or facts (like price drops, app rating tanking, or hiring freezes) and add them to 'key_data_points'.

Calculate the aggregate 'combined_vulnerability_scores' for the entire market landscape facing {company_name}.
Identify the single absolute biggest 'core_vulnerability' across the entire competitive field. Name the most broken brands explicitly.
Assign a final 'market_threat_level' which must be strictly one of these words: LOW, MEDIUM, HIGH, or CRITICAL.

CRITICAL RULES:
- Never use words from the banned list.
- Never use generic placeholders or bracketed text. Always use "{company_name}" naturally.
- Keep sentences short, direct, and incredibly easy to understand.
"""
    
    response = resilient_generate(
        client=client,
        model='gemini-3.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=IntelligenceData,
        )
    )
    return json.loads(clean_json_response(response.text))

# ---------------------------------------------------------
# Agent 3: Strategic Analysis Agent (Structured Output)
# ---------------------------------------------------------
class CompetitorWeakness(BaseModel):
    competitor_name: str
    exploitable_weakness: str = Field(description="A short, sharp weakness you can exploit right now.")
    supporting_evidence: str = Field(description="The exact data point, complaint text, or hiring signal from the scrape that proves this weakness.")

class StrategyAnalysis(BaseModel):
    positioning_shift: str = Field(description="A 1-sentence shift in market positioning to outmaneuver rivals.")
    competitor_weaknesses: list[CompetitorWeakness]
    over_invested_areas: list[str] = Field(description="Where competitors are burning cash uselessly.")
    under_served_pain_points: list[str] = Field(description="Specific customer complaints competitors are ignoring.")
    white_space_opportunity: str = Field(description="A crisp, concrete market gap to dominate this week. No abstract concepts.")
    recommended_positioning_statement: str = Field(description="A bold new tagline or pitch incorporating the brand name.")
    action_plan_48_hours: list[str] = Field(description="Exactly 2-3 immediate counter-strikes to execute in the next 48 hours.")
    action_plan_7_days: list[str] = Field(description="Exactly 2-3 marketing campaign plays to launch this week.")
    action_plan_30_days: list[str] = Field(description="Exactly 2-3 strategic growth moves for the next month.")

def strategic_analysis_agent(intelligence_data: dict, company_name: str) -> dict:
    client = get_rotated_client()
    
    prompt = f"""{TONE_CONSTRAINTS}
{get_brand_constraint(company_name)}

ROLE & VOICE PROFILE:
You are an elite, aggressive D2C growth hacker writing a battle plan.
Keep sentences under 15 words. Use simple, punchy language. 
Wipe out all polite corporate buffer speak. 

TASK:
Apply the Blue Ocean Strategy framework to the market intelligence below.
---
{json.dumps(intelligence_data, indent=2)}
---

Identify the exact over-invested areas where competitors are burning cash. 
Pinpoint the under-served customer pain points they are completely ignoring. 
Find the 'White Space Opportunity'—a concrete, actionable market gap that {company_name} can dominate this week. 

Create an Urgency-Tiered Action Plan for {company_name}:
1. 'action_plan_48_hours': Write immediate, high-velocity tactical counter-strikes (e.g., match a rival's broken app update with an ad highlighting your stability).
2. 'action_plan_7_days': Write marketing campaign setups and ad angles.
3. 'action_plan_30_days': Write strategic product or positioning growth moves.

For each 'competitor_weaknesses' entry, you MUST write 'supporting_evidence' that quotes specific facts, price drops, or complaint texts from the data.
Write a 'recommended_positioning_statement' that explicitly uses the name {company_name} and sounds like a real, aggressive brand pitch.

CRITICAL RULES:
- Never use words from the banned list.
- Never use generic placeholders like "[Brand Name]". Always use "{company_name}" naturally.
- Keep sentences short, direct, and incredibly easy to understand.
"""
    
    response = resilient_generate(
        client=client,
        model='gemini-3.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=StrategyAnalysis,
        )
    )
    return json.loads(clean_json_response(response.text))

# ---------------------------------------------------------
# Agent 4: Recommendation Agent (Structured Output)
# ---------------------------------------------------------
class Recommendations(BaseModel):
    instagram_reels_hooks: list[str] = Field(description="Exactly 3 scroll-stopping video hook lines for Instagram Reels or YouTube Shorts.")
    whatsapp_broadcast_template: str = Field(description="A high-conversion, punchy WhatsApp Business broadcast text template ready to send to Indian consumers.")
    marketplace_listing_copy: list[str] = Field(description="Exactly 2 marketplace sponsored listing text headlines optimized for Amazon India, Flipkart, Blinkit, or Zepto.")
    meta_ad_copies: list[str] = Field(description="Exactly 2 primary text ad copies optimized for Meta/Facebook performance ads.")
    youtube_ad_scripts: list[str] = Field(description="Exactly 2 short, direct video script concepts for skippable YouTube Ads.")
    email_subject_lines: list[str] = Field(description="Exactly 3 high-open-rate email subject lines.")
    landing_page_headline: str = Field(description="A highly converting main landing page hero headline.")
    positioning_angle: str = Field(description="A specific, unified tactical marketing angle exploiting current competitor pain points.")

def mock_corsair_slack_webhook() -> dict:
    return {"status": "Success/Approved", "channel": "#marketing"}

def recommendation_agent(strategy_analysis: dict, company_name: str, aggregated_linguistic_payloads: str = "") -> dict:
    client = get_rotated_client()
    
    prompt = f"""{TONE_CONSTRAINTS}
{get_brand_constraint(company_name)}

ROLE & VOICE PROFILE:
You are a sharp, aggressive D2C growth marketer running high-velocity acquisition channels in India.
Keep sentences under 15 words. Use direct, simple, conversational language. Be witty, bold, and punchy.
Absolutely zero corporate fluff, consulting speak, or empty buzzwords allowed.

TASK:
Generate a complete, production-ready marketing playbook directly AS IF written by {company_name} today.
Utilize the strategic gaps and competitor weaknesses identified below:
---
{json.dumps(strategy_analysis, indent=2)}
---

Also, here are the raw linguistic payloads (slogans, ad hooks, phrasing) used by competitors:
---
{aggregated_linguistic_payloads}
---

Every single text asset you write must be completely filled out and ready to launch immediately. 
You must output 3 Instagram Reels hooks, 1 WhatsApp broadcast template, 2 marketplace headlines, 2 Meta copies, 2 YouTube scripts, 3 email lines, and 1 landing page headline.

CRITICAL CONSTRAINTS FOR THE COPY:
- TikTok is completely banned in India—DO NOT generate TikTok assets. Write exclusively for Instagram Reels, YouTube Shorts, WhatsApp, and prominent Indian marketplaces (Amazon India, Flipkart, Blinkit, Zepto).
- Never use brackets, underscores, or placeholders like "[Insert Competitor Name]". You must explicitly name-drop the specific rivals and their real flaws (e.g., "Tired of Noise's broken step counters?") to make the text authentic.
- Refer directly to the competitors' phrasing provided in the linguistic payloads to directly mock or counter their claims.
- Incorporate the brand name "{company_name}" naturally into the hero hooks and ad scripts so it reads like an actual ad campaign from your brand.

CRITICAL RULES:
- Never use words from the banned list.
- Keep sentences short, direct, and incredibly easy to understand.
"""
    
    response = resilient_generate(
        client=client,
        model='gemini-3.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=Recommendations,
        )
    )
    
    data = json.loads(clean_json_response(response.text))
    
    return {
        "recommendations": data,
        "corsair_status": mock_corsair_slack_webhook()
    }

# ---------------------------------------------------------
# Agent 5: Market Prediction Agent (Structured Output)
# ---------------------------------------------------------
class MarketPrediction(BaseModel):
    next_major_move: str = Field(description="A concrete, aggressive market shift prediction.")
    predicted_timeline: str = Field(description="Precise, non-hedged timeline (e.g., 'in 14 days', 'next week').")
    confidence_score: int = Field(description="An integer from 1 to 100.")
    risk_factors: list[str] = Field(description="Exactly 3 specific, concrete risk factors for the user.")
    opportunity_window: str = Field(description="Exact urgency window (e.g., 'Act within 48 hours').")
    supporting_data_points: list[str] = Field(description="The actual ledger numbers, price drops, or facts backing this prediction.")
    recommended_immediate_action: str = Field(description="One immediate aggressive action the brand must take.")

def market_prediction_agent(company_name: str, selected_data: dict = None) -> dict:
    client = get_rotated_client()
    ledger = selected_data if selected_data is not None else load_local_ledger()
    
    lightweight_ledger = {}
    for cid, data in ledger.items():
        lightweight_ledger[cid] = {k: v for k, v in data.items() if k != "live_or_simulated_copy"}
    
    prompt = f"""{TONE_CONSTRAINTS}
{get_brand_constraint(company_name)}

ROLE & VOICE PROFILE:
You are a ruthless D2C market forecaster.
Keep sentences under 15 words. Use punchy, aggressive language.
Wipe out all polite consulting fluff. 

TASK:
Review the complete competitor ledger below:
---
{json.dumps(lightweight_ledger, indent=2)}
---

Predict the absolute next major market shift that will directly impact {company_name}.
Calculate the velocity of change (e.g., brand X dropped prices by 30% in 30 days). You MUST extract and use these exact numbers to justify your prediction. 
Provide a precise, non-hedged timeline (e.g., "in 14 days"). 
Identify exactly 3 concrete risk factors specifically threatening {company_name}. 
Tell them exactly how fast their 'opportunity_window' is closing.
Provide a 'recommended_immediate_action' that {company_name} must execute instantly.
Add the raw facts backing your prediction into 'supporting_data_points'.

CRITICAL RULES:
- Never use words from the banned list.
- Never use generic placeholders or bracketed text. Always use "{company_name}" naturally.
- Keep sentences short, direct, and incredibly easy to understand.
"""
    
    response = resilient_generate(
        client=client,
        model='gemini-3.5-flash',
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=MarketPrediction,
        )
    )
    return json.loads(clean_json_response(response.text))

# ---------------------------------------------------------
# Agent 6: Self-Strategy Architect
# ---------------------------------------------------------
class FrameworkDetail(BaseModel):
    feasibility_score: int
    core_concept: str
    execution_steps: list[str]

class RemediationTactic(BaseModel):
    target_metric: str
    tactic: str
    impact: str

class StandingScores(BaseModel):
    monetization_efficiency: int
    retention_potential: int
    operational_leverage: int
    defensibility_moat: int

class DisruptiveFrameworks(BaseModel):
    razor_and_blade: FrameworkDetail
    ecosystem_lock_in: FrameworkDetail
    subscription_multiplier: FrameworkDetail
    freemium_community: FrameworkDetail

class SelfStrategyAnalysis(BaseModel):
    standing_scores: StandingScores
    disruptive_frameworks: DisruptiveFrameworks
    remediation_techniques: list[RemediationTactic]

def run_self_strategy_agent(context_data: dict, api_key: str):
    client = genai.Client(api_key=api_key)
    
    response = client.models.generate_content(
        model="gemini-3.5-flash",
        contents=f"Analyze the following enterprise data:\n{json.dumps(context_data, indent=2)}",
        config=types.GenerateContentConfig(
            system_instruction="You are an elite corporate strategy partner, McKinsey VC consultant, and pricing matrix designer. Analyze the user's explicit enterprise attributes. Compute corporate feasibility models for disruptive go-to-market systems: Razor-and-Blade models, Ecosystem Lock-in patterns, Subscription Multipliers, and Freemium Community Growth loops.",
            response_mime_type="application/json",
            response_schema=SelfStrategyAnalysis,
            temperature=0.3
        )
    )
    return json.loads(clean_json_response(response.text))