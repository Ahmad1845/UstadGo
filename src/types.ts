export interface PartEstimate {
  item: string;
  estimated_pkr: number;
  type: 'labor' | 'part' | 'inspection';
}

export interface IntentAnalysis {
  raw_text: string;
  service: string;
  location: string;
  urgency: 'low' | 'medium' | 'high';
  complexity: 'basic' | 'intermediate' | 'complex';
  confidence: number;
  diagnosis_summary: string;
  roman_urdu_tip: string;
  estimated_parts: PartEstimate[];
  ai_model_used: string;
}

export interface RankingBreakdown {
  distance_score: number;
  rating_score: number;
  reliability_score: number;
  price_fairness_score: number;
  specialization_score: number;
  workload_balance_score: number;
  composite_score: number;
}

export interface Provider {
  id: string;
  name: string;
  specialty_category: string;
  services: string[];
  rating: number;
  completed_jobs: number;
  cancellation_rate: number;
  base_price: number;
  location: string;
  distance_km: number;
  eta_mins: number;
  verified_cnic: boolean;
  availability_slots: string[];
  workload_score: number;
  coords: { x: number; y: number }; // Relative radar coords (-100 to 100)
  ranking?: RankingBreakdown;
}

export interface PricingGuidance {
  service: string;
  complexity: 'basic' | 'intermediate' | 'complex';
  location: string;
  market_low: number;
  fair_price: number;
  market_high: number;
  user_budget: number;
  below_fair_wage_floor: boolean;
  acceptance_probability: number;
  price_band_label: 'Fair-Wage Floor Violation' | 'Tight Budget' | 'Fair Market Rate' | 'Priority Instant Match';
  reasoning: string;
}

export interface Bid {
  id: string;
  provider_id: string;
  provider_name: string;
  provider_rating: number;
  completed_jobs: number;
  verified_cnic: boolean;
  location: string;
  distance_km: number;
  amount: number;
  eta_mins: number;
  expires_in: number;
  note: string;
  is_ustad_counter?: boolean;
}

export interface TraceStep {
  step_number: number;
  agent: string;
  status: 'completed' | 'warning' | 'active';
  duration_ms: number;
  summary: string;
  detail: string;
  timestamp: string;
}

export interface RadiusSweepStep {
  radius_km: number;
  matches_found: number;
  status: 'expanded' | 'locked';
}

export interface OrchestrationResult {
  intent: IntentAnalysis;
  pricing: PricingGuidance;
  providers: Provider[];
  bids: Bid[];
  radius_sweep: RadiusSweepStep[];
  final_radius_km: number;
  traces: TraceStep[];
}

export interface BookingRecord {
  id: string;
  user_id: string;
  customer_name: string;
  provider_id: string;
  provider_name: string;
  provider_location: string;
  service: string;
  issue_summary: string;
  agreed_price_pkr: number;
  payment_method: 'JazzCash Escrow' | 'Easypaisa Escrow' | 'NayaPay Escrow' | 'Cash on Verification';
  status: 'confirmed' | 'cancelled' | 'recovered' | 'completed' | 'disputed';
  scheduled_slot: string;
  customer_location: string;
  eta_mins: number;
  created_at: string;
  replacement_for?: string | null;
  recovery_history?: {
    previous_provider_name: string;
    new_provider_name: string;
    reason: string;
    recovered_at: string;
    steps: { step: string; detail: string }[];
  };
  rating?: number;
  review?: string;
}

export interface DisputeRecord {
  id: string;
  booking_id: string;
  issue_type: string;
  description: string;
  requested_resolution: string;
  status: 'open' | 'resolved' | 'compensated';
  ai_recommendation: string;
  created_at: string;
}

export interface AgentLog {
  id: string;
  agent_name: string;
  action: string;
  details: string;
  created_at: string;
}
