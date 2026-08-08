import type { Destination } from "@/types/destination";
import DestinationCard from "./DestinationCard";
import EmptyState from "@/components/common/EmptyState";
import { Search } from "lucide-react";

export default function DestinationGrid({ destinations }: { destinations: Destination[] }) {
  if (destinations.length === 0) {
    return <EmptyState icon={Search} title="No destinations found" description="Try a different search or filter." />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {destinations.map((d, i) => (
        <div key={d.slug} className="animate-slideUp" style={{ animationDelay: `${i * 40}ms` }}>
          <DestinationCard destination={d} />
        </div>
      ))}
    </div>
  );
}
