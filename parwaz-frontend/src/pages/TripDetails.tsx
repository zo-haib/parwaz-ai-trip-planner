import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import * as api from "@/services/api";
import { ApiError } from "@/services/api";
import Loading from "@/components/common/Loading";
import ErrorState from "@/components/common/ErrorState";
import TripHeader from "@/components/trip/TripHeader";
import TripOverview from "@/components/trip/TripOverview";
import ItineraryTimeline from "@/components/trip/ItineraryTimeline";
import HotelRecommendations from "@/components/trip/HotelRecommendations";
import RestaurantRecommendations from "@/components/trip/RestaurantRecommendations";
import AttractionRecommendations from "@/components/trip/AttractionRecommendations";
import FlightRecommendations from "@/components/trip/FlightRecommendations";
import WeatherCard from "@/components/trip/WeatherCard";
import BudgetBreakdown from "@/components/trip/BudgetBreakdown";
import PackingChecklist from "@/components/trip/PackingChecklist";
import TravelTips from "@/components/trip/TravelTips";
import type { Trip } from "@/types/trip";
import type { FavoriteType } from "@/types/destination";

const sections = [
  { id: "itinerary", label: "Itinerary" },
  { id: "hotels", label: "Hotels" },
  { id: "restaurants", label: "Restaurants" },
  { id: "attractions", label: "Attractions" },
  { id: "flights", label: "Flights" },
  { id: "weather", label: "Weather" },
  { id: "budget", label: "Budget" },
  { id: "packing", label: "Packing" },
  { id: "tips", label: "Tips" },
];

export default function TripDetails() {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [favoriteId, setFavoriteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [tripData, favorites] = await Promise.all([api.getTrip(id), api.getFavorites("trip" as FavoriteType)]);
      setTrip(tripData);
      const existing = favorites.find((f) => f.trip_id === id);
      setFavoriteId(existing?.id ?? null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load this trip.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFavorite = async () => {
    if (!trip) return;
    try {
      if (favoriteId) {
        await api.removeFavorite(favoriteId);
        setFavoriteId(null);
      } else {
        const fav = await api.addFavorite({
          favorite_type: "trip",
          name: `${trip.destination_city}, ${trip.destination_country}`,
          city: trip.destination_city,
          country: trip.destination_country,
          trip_id: trip.id,
        });
        setFavoriteId(fav.id);
      }
    } catch {
      // Non-critical — the button state simply won't update.
    }
  };

  if (loading) return <Loading full label="Loading your journey…" />;
  if (error || !trip) return <ErrorState message={error ?? "Trip not found."} onRetry={load} />;

  const itinerary = trip.itinerary_json ?? null;

  return (
    <div>
      <TripHeader trip={trip} isFavorited={!!favoriteId} onToggleFavorite={toggleFavorite} />

      <div className="max-w-[1360px] mx-auto px-6 md:px-10 -mt-10 relative z-10 pb-20">
        <TripOverview trip={trip} />

        <nav className="flex gap-2 overflow-x-auto scrollbar-none mt-10 mb-8 border-b border-parwaz-text/8 pb-1">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="shrink-0 text-sm font-medium text-parwaz-muted hover:text-parwaz-text px-3 py-2 transition-colors"
            >
              {s.label}
            </a>
          ))}
        </nav>

        {!itinerary ? (
          <div className="bg-white rounded-2xl border border-parwaz-text/8 p-8 prose prose-sm max-w-none whitespace-pre-wrap text-parwaz-text">
            {trip.itinerary_markdown}
          </div>
        ) : (
          <div className="space-y-16">
            <section id="itinerary">
              <h2 className="text-xl font-semibold text-parwaz-text mb-5">Itinerary</h2>
              <ItineraryTimeline days={itinerary.days ?? []} />
            </section>

            <section id="hotels">
              <h2 className="text-xl font-semibold text-parwaz-text mb-5">Hotels</h2>
              <HotelRecommendations hotels={itinerary.hotels ?? []} />
            </section>

            <section id="restaurants">
              <h2 className="text-xl font-semibold text-parwaz-text mb-5">Restaurants</h2>
              <RestaurantRecommendations restaurants={itinerary.restaurants ?? []} />
            </section>

            <section id="attractions">
              <h2 className="text-xl font-semibold text-parwaz-text mb-5">Attractions</h2>
              <AttractionRecommendations attractions={itinerary.attractions ?? []} />
            </section>

            <section id="flights">
              <h2 className="text-xl font-semibold text-parwaz-text mb-5">Flights</h2>
              <FlightRecommendations flights={itinerary.flights ?? []} />
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <section id="weather">
                <h2 className="text-xl font-semibold text-parwaz-text mb-5">Weather</h2>
                <WeatherCard weather={itinerary.weather} city={trip.destination_city} />
              </section>

              <section id="budget">
                <h2 className="text-xl font-semibold text-parwaz-text mb-5">Budget</h2>
                <BudgetBreakdown budget={itinerary.budget_overview} currency={trip.currency} estimatedTotal={itinerary.estimated_total_cost} />
              </section>
            </div>

            <section id="packing">
              <h2 className="text-xl font-semibold text-parwaz-text mb-5">Packing Checklist</h2>
              <PackingChecklist items={itinerary.packing_checklist ?? []} />
            </section>

            <section id="tips">
              <h2 className="text-xl font-semibold text-parwaz-text mb-5">Travel Tips</h2>
              <TravelTips tips={itinerary.local_tips} />
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
