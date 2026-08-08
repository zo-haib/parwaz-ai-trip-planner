import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Heart, Hotel, Utensils, MapPin, Trash2 } from "lucide-react";
import * as api from "@/services/api";
import { ApiError } from "@/services/api";
import { SkeletonGrid } from "@/components/common/Loading";
import ErrorState from "@/components/common/ErrorState";
import EmptyState from "@/components/common/EmptyState";
import Button from "@/components/common/Button";
import type { Favorite, FavoriteType } from "@/types/destination";

const tabs: { key: FavoriteType; label: string; icon: typeof Heart }[] = [
  { key: "trip", label: "Trips", icon: MapPin },
  { key: "hotel", label: "Hotels", icon: Hotel },
  { key: "restaurant", label: "Restaurants", icon: Utensils },
  { key: "attraction", label: "Attractions", icon: Heart },
];

export default function Favorites() {
  const [active, setActive] = useState<FavoriteType>("trip");
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getFavorites(active);
      setFavorites(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load your favorites.");
    } finally {
      setLoading(false);
    }
  }, [active]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string) => {
    await api.removeFavorite(id);
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-14">
      <h1 className="text-4xl md:text-5xl font-semibold text-parwaz-text tracking-[-0.02em] mb-8">Favorites</h1>

      <div className="flex gap-2 mb-10 overflow-x-auto scrollbar-none">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
              active === key ? "bg-parwaz-dark text-white" : "bg-white text-parwaz-muted border border-parwaz-text/10"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonGrid count={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : favorites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet."
          description="Discover somewhere worth remembering."
          action={
            <Link to="/explore">
              <Button>Explore Destinations</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {favorites.map((fav) => (
            <div key={fav.id} className="bg-white rounded-2xl border border-parwaz-text/8 p-5 flex items-start justify-between gap-3">
              <div>
                {fav.trip_id ? (
                  <Link to={`/trip/${fav.trip_id}`} className="font-semibold text-parwaz-text hover:text-parwaz-terracotta transition-colors">
                    {fav.name}
                  </Link>
                ) : (
                  <p className="font-semibold text-parwaz-text">{fav.name}</p>
                )}
                {(fav.city || fav.country) && (
                  <p className="text-xs text-parwaz-muted mt-1">{[fav.city, fav.country].filter(Boolean).join(", ")}</p>
                )}
                {fav.notes && <p className="text-sm text-parwaz-muted mt-2">{fav.notes}</p>}
              </div>
              <button onClick={() => remove(fav.id)} aria-label="Remove favorite" className="text-parwaz-muted hover:text-red-600 transition-colors shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
