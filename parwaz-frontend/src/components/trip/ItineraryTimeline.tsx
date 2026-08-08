import { Clock, MapPin, DollarSign } from "lucide-react";
import type { DayPlan } from "@/types/trip";

export default function ItineraryTimeline({ days }: { days: DayPlan[] }) {
  if (!days || days.length === 0) {
    return <p className="text-parwaz-muted text-sm">No day-by-day itinerary was included for this trip.</p>;
  }

  const periods: { key: "morning" | "afternoon" | "evening"; label: string }[] = [
    { key: "morning", label: "Morning" },
    { key: "afternoon", label: "Afternoon" },
    { key: "evening", label: "Evening" },
  ];

  return (
    <div className="space-y-10">
      {days.map((day) => (
        <div key={day.day_number}>
          <div className="flex items-baseline gap-3 mb-1">
            <span className="text-xs font-bold uppercase tracking-[0.1em] text-parwaz-sand">
              Day {String(day.day_number).padStart(2, "0")}
            </span>
            <h3 className="text-lg font-semibold text-parwaz-text">{day.date_label}</h3>
          </div>
          {day.reason && <p className="text-sm text-parwaz-muted mb-5">{day.reason}</p>}

          <div className="relative pl-8 border-l-2 border-parwaz-text/8 space-y-4">
            {periods
              .filter((p) => day[p.key])
              .map((p) => (
                <div key={p.key} className="relative">
                  <span className="absolute -left-[37px] top-1 w-3.5 h-3.5 rounded-full bg-parwaz-terracotta border-4 border-parwaz-cream" />
                  <div className="bg-white rounded-2xl border border-parwaz-text/8 p-5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-parwaz-terracotta mb-2">
                      <Clock className="w-3.5 h-3.5" /> {p.label}
                    </span>
                    <p className="text-sm text-parwaz-text leading-relaxed">{day[p.key]}</p>
                  </div>
                </div>
              ))}
          </div>

          <div className="flex flex-wrap gap-4 mt-4 ml-8 text-xs text-parwaz-muted">
            {day.estimated_expense && (
              <span className="inline-flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" /> {day.estimated_expense}
              </span>
            )}
            {day.travel_time_notes && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {day.travel_time_notes}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
