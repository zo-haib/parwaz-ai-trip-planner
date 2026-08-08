import { CloudSun, Droplets, Umbrella } from "lucide-react";
import type { WeatherSummary } from "@/types/trip";

export default function WeatherCard({ weather, city }: { weather?: WeatherSummary | null; city: string }) {
  if (!weather) return <p className="text-parwaz-muted text-sm">No weather forecast available.</p>;

  return (
    <div className="bg-white rounded-2xl border border-parwaz-text/8 p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-sm text-parwaz-muted mb-1">{city}</p>
          <p className="text-2xl font-semibold text-parwaz-text">{weather.avg_temperature || weather.current || "—"}</p>
          <p className="text-sm text-parwaz-muted">{weather.forecast ?? "Forecast unavailable"}</p>
        </div>
        <CloudSun className="w-12 h-12 text-parwaz-terracotta" />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm text-parwaz-muted">
          <Umbrella className="w-4 h-4" /> Rain: {weather.rain_probability ?? "—"}
        </div>
        <div className="flex items-center gap-2 text-sm text-parwaz-muted">
          <Droplets className="w-4 h-4" /> Humidity: {weather.humidity ?? "—"}
        </div>
      </div>

      {weather.packing_advice && (
        <div className="pt-4 border-t border-parwaz-text/8">
          <p className="text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-1.5">What to pack</p>
          <p className="text-sm text-parwaz-text leading-relaxed">{weather.packing_advice}</p>
        </div>
      )}
    </div>
  );
}
