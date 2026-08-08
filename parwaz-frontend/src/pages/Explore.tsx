import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { destinations, exploreCategories } from "@/data/destinations";
import DestinationGrid from "@/components/destinations/DestinationGrid";

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const countryFilter = searchParams.get("country");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const activeCountry = countryFilter ? destinations.find((d) => d.slug === countryFilter) : null;

  const filtered = useMemo(() => {
    return destinations.filter((d) => {
      if (countryFilter && d.slug !== countryFilter) return false;
      const matchesQuery =
        !query ||
        d.country.toLowerCase().includes(query.toLowerCase()) ||
        d.cities.some((c) => c.toLowerCase().includes(query.toLowerCase()));
      const matchesCategory = !category || d.categories.includes(category);
      return matchesQuery && matchesCategory;
    });
  }, [query, category, countryFilter]);

  return (
    <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-14">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-semibold text-parwaz-text tracking-[-0.02em] mb-3">Explore the world</h1>
        <p className="text-parwaz-muted text-lg">Find your next destination and let Parwaz plan the rest.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-6 max-w-2xl mx-auto">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-parwaz-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destinations or cities…"
            aria-label="Search destinations"
            className="w-full pl-11 pr-4 py-3 rounded-full border border-parwaz-text/15 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40"
          />
        </div>
      </div>

      {activeCountry && (
        <div className="flex justify-center mb-6">
          <button
            onClick={() => setSearchParams({})}
            className="flex items-center gap-2 bg-parwaz-terracotta/10 text-parwaz-terracotta text-sm font-medium px-4 py-2 rounded-full hover:bg-parwaz-terracotta/15 transition-colors"
          >
            {activeCountry.country} <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 justify-center mb-12">
        <button
          onClick={() => setCategory(null)}
          className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wide transition-colors ${
            category === null ? "bg-parwaz-dark text-white" : "bg-white text-parwaz-muted border border-parwaz-text/10 hover:text-parwaz-text"
          }`}
        >
          All
        </button>
        {exploreCategories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c === category ? null : c)}
            className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wide transition-colors ${
              category === c ? "bg-parwaz-dark text-white" : "bg-white text-parwaz-muted border border-parwaz-text/10 hover:text-parwaz-text"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <DestinationGrid destinations={filtered} />
    </div>
  );
}
