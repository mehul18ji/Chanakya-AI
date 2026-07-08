export interface CompetitorScore {
  competitor_name: string;
  financial: number;
  financial_interpretation: string;
  sentiment: number;
  sentiment_interpretation: string;
  product: number;
  product_interpretation: string;
  marketing: number;
  marketing_interpretation: string;
  key_data_points: string[];
}

export interface VulnerabilityScores {
  financial: number;
  sentiment: number;
  product: number;
  marketing: number;
}

export interface IntelligenceData {
  per_competitor_breakdown: CompetitorScore[];
  combined_vulnerability_scores: VulnerabilityScores;
  core_vulnerability: string;
  market_threat_level: string;
}

export interface CompetitorWeakness {
  competitor_name: string;
  exploitable_weakness: string;
  supporting_evidence: string;
}

export interface StrategyAnalysis {
  positioning_shift: string;
  competitor_weaknesses: CompetitorWeakness[];
  over_invested_areas: string[];
  under_served_pain_points: string[];
  white_space_opportunity: string;
  recommended_positioning_statement: string;
  action_plan_48_hours: string[];
  action_plan_7_days: string[];
  action_plan_30_days: string[];
}

export interface Recommendations {
  instagram_reels_hooks: string[];
  whatsapp_broadcast_template: string;
  marketplace_listing_copy: string[];
  meta_ad_copies: string[];
  youtube_ad_scripts: string[];
  email_subject_lines: string[];
  landing_page_headline: string;
  positioning_angle: string;
}

export interface CorsairStatus {
  status: string;
  channel: string;
}

export interface MarketPrediction {
  next_major_move: string;
  predicted_timeline: string;
  confidence_score: number;
  risk_factors: string[];
  opportunity_window: string;
  supporting_data_points: string[];
  recommended_immediate_action: string;
}

export interface AnalysisResponse {
  status: string;
  selected_competitors: string[];
  user_company_scraped_summary: string;
  corsair_status: CorsairStatus;
  delta_summary: string;
  intelligence_data: IntelligenceData;
  strategy_analysis: StrategyAnalysis;
  recommendations: Recommendations;
  predictions: MarketPrediction;
}

export interface TelemetryEvent {
  type: "telemetry" | "agent_result" | "complete" | "error";
  timestamp: number;
  tag: string;
  message: string;
  data?: AnalysisResponse;
}
