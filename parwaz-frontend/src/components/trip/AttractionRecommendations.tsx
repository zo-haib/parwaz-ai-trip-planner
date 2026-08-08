import { MapPin, Heart } from "lucide-react";
import type { AttractionOption } from "@/types/trip";

interface Props {
  attractions: AttractionOption[];
  onFavorite?: (attraction: AttractionOption) => void;
}

export default function AttractionRecommendations({ attractions, onFavorite }: Props) {
  if (!attractions || attractions.length === 0) return <p className="text-parwaz-muted text-sm">No attraction recommendations available.</p>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {attractions.map((a, i) => (
        <div key={i} className="bg-white rounded-2xl border border-parwaz-text/8 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-parwaz-text">{a.name}</h4>
            {onFavorite && (
              <button onClick={() => onFavorite(a)} aria-label="Save attraction" className="text-parwaz-muted hover:text-parwaz-terracotta transition-colors shrink-0">
                <Heart className="w-4 h-4" />
              </button>
            )}
          </div>
          {a.category && (
            <span className="inline-block mt-1.5 text-[11px] font-semibold uppercase tracking-wide text-parwaz-terracotta bg-parwaz-terracotta/10 px-2.5 py-1 rounded-full">
              {a.category}
            </span>
          )}
          {a.description && <p className="text-sm text-parwaz-muted mt-2 leading-relaxed line-clamp-3">{a.description}</p>}
          {a.location?.name && (
            <span className="inline-flex items-center gap-1 mt-3 text-xs text-parwaz-muted">
              <MapPin className="w-3.5 h-3.5" /> {a.location.name}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
