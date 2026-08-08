export interface Destination {
  slug: string;
  country: string;
  cities: string[];
  description: string;
  image: string;
  categories: string[];
}

export type FavoriteType = "hotel" | "restaurant" | "attraction" | "trip";

export interface Favorite {
  id: string;
  favorite_type: FavoriteType;
  name: string;
  city?: string | null;
  country?: string | null;
  notes?: string | null;
  trip_id?: string | null;
  data?: Record<string, unknown> | null;
  created_at: string;
}

export interface FavoriteCreatePayload {
  favorite_type: FavoriteType;
  name: string;
  city?: string;
  country?: string;
  notes?: string;
  trip_id?: string;
  data?: Record<string, unknown>;
}

export interface DestinationRecommendation {
  city: string | null;
  country?: string | null;
  trip_count: number;
}
