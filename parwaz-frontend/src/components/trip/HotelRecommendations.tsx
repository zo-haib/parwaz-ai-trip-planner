import { Star, Heart } from "lucide-react";
import type { HotelOption } from "@/types/trip";

interface Props {
  hotels: HotelOption[];
  onFavorite?: (hotel: HotelOption) => void;
}

export default function HotelRecommendations({ hotels, onFavorite }: Props) {
  if (!hotels || hotels.length === 0) return <p className="text-parwaz-muted text-sm">No hotel recommendations available.</p>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {hotels.map((hotel, i) => (
        <div key={i} className="bg-white rounded-2xl border border-parwaz-text/8 overflow-hidden hover:shadow-md transition-shadow">
          <div className="h-32 bg-parwaz-cream flex items-center justify-center text-parwaz-sand text-xs uppercase tracking-wide">
            {hotel.category || "Hotel"}
          </div>
          <div className="p-5">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-semibold text-parwaz-text">{hotel.name}</h4>
              {onFavorite && (
                <button onClick={() => onFavorite(hotel)} aria-label="Save hotel" className="text-parwaz-muted hover:text-parwaz-terracotta transition-colors shrink-0">
                  <Heart className="w-4 h-4" />
                </button>
              )}
            </div>
            {hotel.rating && (
              <span className="inline-flex items-center gap-1 text-xs text-parwaz-muted mt-1">
                <Star className="w-3.5 h-3.5 fill-parwaz-sand text-parwaz-sand" /> {hotel.rating}
              </span>
            )}
            {hotel.price_range && <p className="text-sm font-medium text-parwaz-terracotta mt-2">{hotel.price_range}</p>}
            {hotel.nearby_attractions?.length > 0 && (
              <p className="text-xs text-parwaz-muted mt-2">Near: {hotel.nearby_attractions.join(", ")}</p>
            )}
            {hotel.pros?.length > 0 && (
              <ul className="text-xs text-parwaz-green mt-2 space-y-0.5">
                {hotel.pros.slice(0, 3).map((p, idx) => <li key={idx}>+ {p}</li>)}
              </ul>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
