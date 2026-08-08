import { Plane } from "lucide-react";
import type { FlightOption } from "@/types/trip";

export default function FlightRecommendations({ flights }: { flights: FlightOption[] }) {
  if (!flights || flights.length === 0) return <p className="text-parwaz-muted text-sm">No flight estimates available.</p>;

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {flights.map((f, i) => (
          <div key={i} className="bg-white rounded-2xl border border-parwaz-text/8 p-5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-parwaz-terracotta mb-3">
              <Plane className="w-3.5 h-3.5" /> {f.option_type}
            </span>
            {f.airline && <p className="font-semibold text-parwaz-text">{f.airline}</p>}
            <div className="text-sm text-parwaz-muted mt-2 space-y-1">
              {f.duration && <p>Duration: {f.duration}</p>}
              {f.stops && <p>{f.stops}</p>}
            </div>
            {f.estimated_price && <p className="text-lg font-semibold text-parwaz-text mt-3">{f.estimated_price}</p>}
          </div>
        ))}
      </div>
      <p className="text-xs text-parwaz-muted mt-4">Prices are AI-generated estimates, not live fares.</p>
    </div>
  );
}
