import { Link } from "react-router-dom";
import { Trash2, Plus, Calendar } from "lucide-react";
import { useTrips } from "@/hooks/useTrips";
import { SkeletonGrid } from "@/components/common/Loading";
import ErrorState from "@/components/common/ErrorState";
import EmptyState from "@/components/common/EmptyState";
import Button from "@/components/common/Button";
import { formatCurrency, formatDateRange, tripDurationDays } from "@/utils/formatters";

export default function MyTrips() {
  const { trips, loading, error, reload, remove } = useTrips(1, 50);

  return (
    <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-14">
      <div className="flex items-center justify-between mb-10 flex-wrap gap-4">
        <h1 className="text-4xl md:text-5xl font-semibold text-parwaz-text tracking-[-0.02em]">My Journeys</h1>
        <Link to="/planner">
          <Button>
            <Plus className="w-4 h-4" /> Plan New Trip
          </Button>
        </Link>
      </div>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : trips.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No journeys yet"
          description="Plan your first trip and Parwaz will build the whole itinerary for you."
          action={
            <Link to="/planner">
              <Button>Plan My Trip</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => (
            <div key={trip.id} className="bg-white rounded-2xl border border-parwaz-text/8 overflow-hidden hover:shadow-md transition-shadow group">
              <Link to={`/trip/${trip.id}`} className="block h-40 bg-parwaz-cream relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=60"
                  alt={trip.destination_city}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <div className="p-5">
                <Link to={`/trip/${trip.id}`}>
                  <h3 className="font-semibold text-parwaz-text mb-1">{trip.destination_city}, {trip.destination_country}</h3>
                </Link>
                <p className="text-sm text-parwaz-muted mb-3">
                  {tripDurationDays(trip.start_date, trip.end_date)} Days · {formatDateRange(trip.start_date, trip.end_date)}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-parwaz-terracotta">
                    {trip.estimated_cost ?? formatCurrency(trip.budget, trip.currency)}
                  </span>
                  <button
                    onClick={() => remove(trip.id)}
                    aria-label="Delete trip"
                    className="text-parwaz-muted hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
