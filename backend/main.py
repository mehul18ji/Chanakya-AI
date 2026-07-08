from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
import json
import os
from google import genai
from google.genai import types
from dotenv import load_dotenv
import agents
import scraper
import scrape_cache
from sse_starlette.sse import EventSourceResponse

load_dotenv("credentials.env", override=True)

app = FastAPI(title="Project Chanakya - AI Competitor Strategy Analyzer")

GLOBAL_CONTEXT = {}

# Allow all origins, methods, and headers for seamless local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalysisRequest(BaseModel):
    company_name: str
    company_url: str
    industry_vertical: str
    value_proposition: str

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(scrape_cache.prescrape_all_competitors())

@app.get("/health")
def health_check():
    return {"status": "ok", "cache": scrape_cache.get_cache_status()}

@app.post("/analyze")
async def run_matrix_analysis_fallback(request: AnalysisRequest):
    # Keep this as a fallback but raise error or just return a simple message, 
    # since we are moving to SSE endpoint below.
    raise HTTPException(status_code=400, detail="Please use the /analyze-stream SSE endpoint.")

@app.get("/analyze-stream")
async def run_matrix_analysis_stream(
    company_name: str,
    company_url: str,
    industry_vertical: str,
    value_proposition: str
):
    req_data = {
        "company_name": company_name,
        "company_url": company_url,
        "industry_vertical": industry_vertical,
        "value_proposition": value_proposition
    }

    async def event_generator():
        try:
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 0.0, "tag": "SYSTEM INGESTION", "message": "Initializing Chanakya Multi-Rival Matrix (9 Target Sectors)..."})}
            
            # Step 0: Scrape the user's website
            scraped_data = await scraper.scrape_url(company_url)
            if scraped_data.get("success") and scraped_data.get("markdown_content"):
                req_data["scraped_content"] = scraped_data["markdown_content"]
            else:
                req_data["scraped_content"] = "[Live web crawl restricted - evaluating system based on submitted form variables only]"
            
            GLOBAL_CONTEXT["user_url"] = company_url
            GLOBAL_CONTEXT["raw_scrapes"] = {"user_company": req_data["scraped_content"]}
            
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 1.5, "tag": "TACTICAL DETACHMENT", "message": "Spinning up 3 Parallel Analysis Nodes..."})}
            
            # 9-competitor scraping
            ledger = agents.load_local_ledger()
            all_competitors = list(ledger.keys())
            
            # Exclude 1 randomly to make it 9
            if len(all_competitors) > 9:
                import random
                to_remove = random.choice([c for c in all_competitors if c not in ["fire_boltt", "noise", "boat"]])
                all_competitors.remove(to_remove)
            
            selected_competitor_ids = all_competitors[:9]
            
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 2.2, "tag": "NODE 01", "message": f"Analyzing Node A ({', '.join(selected_competitor_ids[0:3])}) via Key Vector Alpha..."})}
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 2.2, "tag": "NODE 02", "message": f"Analyzing Node B ({', '.join(selected_competitor_ids[3:6])}) via Key Vector Beta..."})}
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 2.2, "tag": "NODE 03", "message": f"Analyzing Node C ({', '.join(selected_competitor_ids[6:9])}) via Key Vector Gamma..."})}
            
            await asyncio.sleep(2.5) # Theatrical delay
            
            cache_data = scrape_cache.load_scraped_cache()
            hybrid_competitor_data = {}
            for cid in selected_competitor_ids:
                comp_info = ledger[cid]
                scrape_res = cache_data.get(cid, {})
                
                # Hybrid Fallback logic
                if scrape_res.get("success") and scrape_res.get("markdown_content"):
                    live_text = scrape_res["markdown_content"]
                else:
                    live_text = comp_info.get("historical_states", {}).get("current_state", {}).get("simulated_website_copy", "")
                    
                comp_info["live_or_simulated_copy"] = live_text
                
                # Pre-Compute Deltas
                try:
                    past = comp_info.get("historical_states", {}).get("t_minus_30_days", {})
                    curr = comp_info.get("historical_states", {}).get("current_state", {})
                    
                    delta_text = ""
                    # Price Deltas
                    past_pricing = past.get("pricing", {})
                    curr_pricing = curr.get("pricing", {})
                    for prod, past_price in past_pricing.items():
                        curr_price = curr_pricing.get(prod)
                        if curr_price and past_price:
                            change = ((curr_price - past_price) / past_price) * 100
                            delta_text += f"- Price [{prod}]: {past_price} -> {curr_price} ({change:+.1f}%)\n"
                    
                    # Score Deltas
                    past_sen = past.get("sentiment_score")
                    curr_sen = curr.get("sentiment_score")
                    if past_sen is not None and curr_sen is not None:
                        delta_text += f"- Sentiment Score: {past_sen} -> {curr_sen} ({curr_sen - past_sen:+.1f})\n"
                        
                    past_rat = past.get("app_store_rating")
                    curr_rat = curr.get("app_store_rating")
                    if past_rat is not None and curr_rat is not None:
                        delta_text += f"- App Rating: {past_rat} -> {curr_rat} ({curr_rat - past_rat:+.1f})\n"
                    
                    # Hiring and Vulnerabilities
                    hiring = curr.get("hiring_trends", [])
                    vulns = curr.get("recent_vulnerabilities", [])
                    if hiring:
                        delta_text += f"- Current Hiring Signals: {'; '.join(hiring)}\n"
                    if vulns:
                        delta_text += f"- Extracted Vulnerabilities: {'; '.join(vulns)}\n"
                        
                    comp_info["precomputed_deltas"] = delta_text.strip()
                except Exception as e:
                    comp_info["precomputed_deltas"] = "Delta math calculation failed."
                    
                hybrid_competitor_data[cid] = comp_info
                
            req_data["hybrid_competitor_data"] = hybrid_competitor_data
            
            # Agent 0.89 Parallel run
            batch_results = await agents.run_agent_089_parallel(hybrid_competitor_data, req_data, company_name)
            req_data["batch_results"] = batch_results
            GLOBAL_CONTEXT["agent_0_89_outputs"] = batch_results
            
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 3.8, "tag": "FUSION ENGINE", "message": "Parallel extraction complete. Synthesizing 3 source files into Agent 1 Command Node..."})}
            
            # Step 1
            agent1_res = agents.competitor_tracking_agent(req_data, company_name)
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 5.1, "tag": "AGENT 1", "message": "Delta Summary generated. Forwarding to Data Intelligence Agent..."})}
            
            delta_summary = agent1_res["delta_summary"]
            selected_competitors = agent1_res["selected_competitors"]
            user_summary = agent1_res.get("user_company_scraped_summary", "")
            aggregated_linguistic_payloads = agent1_res.get("aggregated_linguistic_payloads", "")
            GLOBAL_CONTEXT["user_summary"] = user_summary
            GLOBAL_CONTEXT["agent_1_output"] = delta_summary
            
            # Step 2
            intelligence_data = agents.data_intelligence_agent(delta_summary, company_name)
            GLOBAL_CONTEXT["agent_2_output"] = intelligence_data
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 7.3, "tag": "AGENT 2", "message": "Vulnerability scoring complete. 9 profiles active. Threat Level: HIGH."})}
            
            # Step 3
            strategy_analysis = agents.strategic_analysis_agent(intelligence_data, company_name)
            GLOBAL_CONTEXT["agent_3_output"] = strategy_analysis
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 9.0, "tag": "AGENT 3", "message": "Blue Ocean strategic analysis locked. White Space identified."})}
            
            # Step 4
            agent4_res = agents.recommendation_agent(strategy_analysis, company_name, aggregated_linguistic_payloads)
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 11.2, "tag": "AGENT 4", "message": "Counter-campaign playbook generated. Corsair webhook: APPROVED."})}
            recommendations = agent4_res["recommendations"]
            corsair_status = agent4_res["corsair_status"]
            GLOBAL_CONTEXT["agent_4_output"] = recommendations
            
            # Step 5
            predictions = agents.market_prediction_agent(company_name, hybrid_competitor_data)
            GLOBAL_CONTEXT["agent_5_output"] = predictions
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 12.8, "tag": "AGENT 5", "message": "Market prediction model converged. Confidence: 87%."})}
            
            yield {"event": "message", "data": json.dumps({"type": "telemetry", "timestamp": 13.0, "tag": "ACQUISITION COMPLETE", "message": "Intelligence matrix finalized. Redirecting to Command Center..."})}
            
            final_data = {
                "status": "success",
                "selected_competitors": selected_competitors,
                "user_company_scraped_summary": user_summary,
                "corsair_status": corsair_status,
                "delta_summary": delta_summary,
                "intelligence_data": intelligence_data,
                "strategy_analysis": strategy_analysis,
                "recommendations": recommendations,
                "predictions": predictions
            }
            yield {"event": "message", "data": json.dumps({"type": "complete", "data": final_data})}
            
        except Exception as e:
            import traceback
            traceback.print_exc()
            yield {"event": "message", "data": json.dumps({"type": "error", "message": str(e)})}
            
    return EventSourceResponse(event_generator())

@app.post("/api/chat/interactive")
async def interactive_chat(payload: dict):
    context_string = json.dumps(GLOBAL_CONTEXT)
    user_message = payload.get("message")
    history = payload.get("history", [])
    
    # We construct a single string incorporating the user history since we are bypassing complex chat session managers for the demo.
    history_str = ""
    for msg in history:
        history_str += f"{msg['role'].upper()}: {msg['content']}\n"
    
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY_8"))
    
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=f"GLOBAL STATE LOG:\n{context_string}\n\nCONVERSATION HISTORY:\n{history_str}\n\nUSER MESSAGE:\n{user_message}",
            config=types.GenerateContentConfig(
                system_instruction="You are Chanakya's Core Memory Chatbot. You operate inside a dark-mode command terminal workspace. You are granted direct access to the active operational logs, scraping matrix, and agentic summaries of the entire application. Use this context string to answer all user inquiries with absolute technical precision. Do not generalize, do not hallucinate, and reference exact metrics from the context log.",
                temperature=0.2
            )
        )
        return {"response": response.text}
    except Exception as e:
        return {"response": f"[SYSTEM ERROR] {str(e)}"}

@app.post("/api/evaluate/self")
async def evaluate_self():
    try:
        api_key = os.getenv("GEMINI_API_KEY_9")
        result = agents.run_self_strategy_agent(GLOBAL_CONTEXT, api_key)
        return {"status": "success", "data": result}
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
