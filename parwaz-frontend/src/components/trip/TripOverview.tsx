import { MapPin, Calendar, Users, Wallet, Sparkles } from "lucide-react";
import { formatCurrency, tripDurationDays } from "@/utils/formatters";
import type { Trip } from "@/types/trip";

export default function TripOverview({ trip }: { trip: Trip }) {
  const cards = [
    { icon: MapPin, label: "Destination", value: `${trip.destination_city}, ${trip.destination_country}` },
    { icon: Calendar, label: "Duration", value: `${tripDurationDays(trip.start_date, trip.end_date)} Days` },
    { icon: Users, label: "Travelers", value: `${trip.travelers}` },
    { icon: Wallet, label: "Budget", value: formatCurrency(trip.budget, trip.currency) },
    { icon: Sparkles, label: "Travel Style", value: trip.travel_style },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {cards.map(({ icon: Icon, label, value }) => (
        <div key={label} className="bg-white rounded-2xl border border-parwaz-text/8 p-5">
          <Icon className="w-4 h-4 text-parwaz-terracotta mb-2.5" />
          <p className="text-[11px] uppercase tracking-wide text-parwaz-muted mb-0.5">{label}</p>
          <p className="text-sm font-semibold text-parwaz-text truncate">{value}</p>
        </div>
      ))}
    </div>
  );
}
