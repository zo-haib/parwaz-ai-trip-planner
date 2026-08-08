export type TravelStyle = "Budget" | "Mid-range" | "Luxury" | "Backpacker";
export type GroupType = "Solo" | "Couple" | "Family" | "Friends" | "Business";
export type ActivityLevel = "Relaxed" | "Moderate" | "Active";

// --- Structured itinerary types — these mirror parwaz_ai/models/itinerary.py
// EXACTLY. Do not "improve" field names here without updating the backend
// model to match, or the two will drift again. ---

export interface MapLocation {
  name: string;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
}

export interface DayPlan {
  day_number: number;
  date_label: string;
  morning: string;
  afternoon: string;
  evening: string;
  estimated_expense: string;
  travel_time_notes: string;
  reason: string;
  locations: MapLocation[];
}

export interface HotelOption {
  name: string;
  category: string;
  rating: string;
  price_range: string;
  nearby_attractions: string[];
  pros: string[];
  cons: string[];
}

export interface FlightOption {
  option_type: string;
  airline: string;
  duration: string;
  stops: string;
  estimated_price: string;
}

export interface RestaurantOption {
  name: string;
  cuisine_type: string;
  price_range: string;
  notes: string;
}

export interface AttractionOption {
  name: string;
  category: string;
  description: string;
  location?: MapLocation | null;
}

export interface BudgetBreakdown {
  flights: number;
  hotels: number;
  food: number;
  transport: number;
  shopping: number;
  activities: number;
  emergency_reserve: number;
  currency: string;
}

export interface WeatherSummary {
  current: string;
  forecast: string;
  avg_temperature: string;
  rain_probability: string;
  humidity: string;
  packing_advice: string;
}

export interface TravelTips {
  scams_to_avoid: string[];
  safety_advice: string[];
  emergency_numbers: string[];
  local_customs: string[];
  currency_tips: string[];
  tipping_etiquette: string;
  useful_phrases: string[];
  best_transportation: string;
  sim_card_advice: string;
  internet_availability: string;
}

export interface Itinerary {
  trip_summary: string;
  destination_overview: string;
  budget_overview: BudgetBreakdown;
  flights: FlightOption[];
  hotels: HotelOption[];
  days: DayPlan[];
  restaurants: RestaurantOption[];
  attractions: AttractionOption[];
  transportation_notes: string;
  weather?: WeatherSummary | null;
  packing_checklist: string[];
  local_tips?: TravelTips | null;
  emergency_information: string;
  estimated_total_cost: string;
}

// --- Trip (saved-trip DB record) types ---

export interface Trip {
  id: string;
  user_id: string;
  destination_country: string;
  destination_city: string;
  start_date: string;
  end_date: string;
  travelers: number;
  budget: number;
  currency: string;
  interests: string[];
  travel_style: string;
  hotel_preference: string;
  transportation_preference: string;
  itinerary_markdown: string;
  itinerary_json?: Itinerary | null;
  estimated_cost?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TripSummary {
  id: string;
  destination_country: string;
  destination_city: string;
  start_date: string;
  end_date: string;
  travelers: number;
  budget: number;
  currency: string;
  estimated_cost?: string | null;
  created_at: string;
}

export interface PlannerGeneratePayload {
  destination_country: string;
  city: string;
  start_date: string;
  end_date: string;
  travelers: number;
  budget: number;
  currency: string;
  group_type: GroupType;
  interests: string[];
  hotel_preference: string;
  food_preference: string;
  transportation_preference: string;
  activity_level: ActivityLevel;
  travel_style: TravelStyle;
  preferred_language: string;
  save_trip: boolean;
}

export interface PlannerGenerateResult {
  trip: Trip | null;
  itinerary: Itinerary;
  itinerary_markdown: string;
  generation_seconds: number;
}

export interface TripCreatePayload {
  destination_country: string;
  destination_city: string;
  start_date: string;
  end_date: string;
  travelers: number;
  budget: number;
  currency: string;
  interests: string[];
  travel_style: string;
  hotel_preference: string;
  transportation_preference: string;
  itinerary_markdown: string;
  estimated_cost?: string;
}

export type TripUpdatePayload = Partial<TripCreatePayload>;
