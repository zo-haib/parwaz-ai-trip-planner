import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Destination } from "@/types/destination";

export default function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <Link
      to={`/explore?country=${destination.slug}`}
      className="group relative rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 ease-out block h-80"
    >
      <img
        src={destination.image}
        alt={destination.country}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

      <div className="relative z-10 flex flex-col justify-end h-full p-6 text-white">
        <p className="text-xs uppercase tracking-[0.1em] text-white/70 mb-1">{destination.cities.join(" · ")}</p>
        <h3 className="text-2xl font-semibold mb-2">{destination.country}</h3>
        <p className="text-sm text-white/80 line-clamp-2 mb-4">{destination.description}</p>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium group-hover:gap-2.5 transition-all">
          Explore <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}
