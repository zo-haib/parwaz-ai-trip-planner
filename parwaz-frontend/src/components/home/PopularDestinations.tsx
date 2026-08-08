import { destinations } from "@/data/destinations";
import DestinationCard from "@/components/destinations/DestinationCard";

export default function PopularDestinations() {
  return (
    <section className="max-w-[1360px] mx-auto px-6 md:px-10 py-20">
      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-parwaz-terracotta font-semibold mb-2">Where to next</p>
          <h2 className="text-3xl md:text-4xl font-semibold text-parwaz-text tracking-[-0.02em]">Popular destinations</h2>
        </div>
      </div>

      <div className="flex gap-5 overflow-x-auto scrollbar-none pb-2 md:grid md:grid-cols-3 lg:grid-cols-5 md:overflow-visible">
        {destinations.map((d) => (
          <div key={d.slug} className="min-w-[260px] md:min-w-0">
            <DestinationCard destination={d} />
          </div>
        ))}
      </div>
    </section>
  );
}
