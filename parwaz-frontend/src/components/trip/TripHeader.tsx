import { Heart, Share2 } from "lucide-react";
import { formatDateRange, tripDurationDays } from "@/utils/formatters";
import type { Trip } from "@/types/trip";

interface TripHeaderProps {
  trip: Trip;
  isFavorited: boolean;
  onToggleFavorite: () => void;
}

const heroImages: Record<string, string> = {
  default: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=70",
};

export default function TripHeader({ trip, isFavorited, onToggleFavorite }: TripHeaderProps) {
  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: `${trip.destination_city} trip`, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  return (
    <div className="relative h-72 md:h-96 w-full overflow-hidden">
      <img src={heroImages.default} alt={trip.destination_city} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

      <div className="relative z-10 max-w-[1360px] mx-auto h-full flex flex-col justify-end px-6 md:px-10 pb-8 text-white">
        <p className="text-sm uppercase tracking-[0.1em] text-white/70 mb-2">{trip.destination_country}</p>
        <h1 className="text-3xl md:text-5xl font-semibold tracking-[-0.02em] mb-3">Your Journey to {trip.destination_city}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-white/90 mb-5">
          <span>{formatDateRange(trip.start_date, trip.end_date)}</span>
          <span>·</span>
          <span>{tripDurationDays(trip.start_date, trip.end_date)} Days</span>
          <span>·</span>
          <span>{trip.travelers} Traveler{trip.travelers > 1 ? "s" : ""}</span>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onToggleFavorite}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-colors ${
              isFavorited ? "bg-parwaz-terracotta text-white" : "bg-white/15 text-white backdrop-blur-md hover:bg-white/25"
            }`}
          >
            <Heart className="w-4 h-4" fill={isFavorited ? "currentColor" : "none"} /> {isFavorited ? "Saved" : "Save Trip"}
          </button>
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium bg-white/15 text-white backdrop-blur-md hover:bg-white/25 transition-colors"
          >
            <Share2 className="w-4 h-4" /> Share
          </button>
        </div>
      </div>
    </div>
  );
}
