import { Heart, UtensilsCrossed } from "lucide-react";
import type { RestaurantOption } from "@/types/trip";

interface Props {
  restaurants: RestaurantOption[];
  onFavorite?: (restaurant: RestaurantOption) => void;
}

export default function RestaurantRecommendations({ restaurants, onFavorite }: Props) {
  if (!restaurants || restaurants.length === 0) return <p className="text-parwaz-muted text-sm">No restaurant recommendations available.</p>;

  return (
    <div className="flex gap-4 overflow-x-auto scrollbar-none pb-2">
      {restaurants.map((r, i) => (
        <div key={i} className="min-w-[240px] bg-white rounded-2xl border border-parwaz-text/8 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-parwaz-text">{r.name}</h4>
            {onFavorite && (
              <button onClick={() => onFavorite(r)} aria-label="Save restaurant" className="text-parwaz-muted hover:text-parwaz-terracotta transition-colors shrink-0">
                <Heart className="w-4 h-4" />
              </button>
            )}
          </div>
          {r.cuisine_type && (
            <span className="inline-flex items-center gap-1.5 text-xs text-parwaz-muted mt-1">
              <UtensilsCrossed className="w-3.5 h-3.5" /> {r.cuisine_type}
            </span>
          )}
          {r.price_range && <p className="text-sm font-medium text-parwaz-terracotta mt-2">{r.price_range}</p>}
          {r.notes && <p className="text-xs text-parwaz-muted mt-2 leading-relaxed">{r.notes}</p>}
        </div>
      ))}
    </div>
  );
}
