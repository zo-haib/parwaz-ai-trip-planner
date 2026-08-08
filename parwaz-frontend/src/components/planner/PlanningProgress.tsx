import { useEffect, useState } from "react";
import { Check, Circle } from "lucide-react";

const steps = [
  "Understanding your preferences",
  "Researching your destination",
  "Building your itinerary",
  "Checking your budget",
  "Preparing travel recommendations",
];

/** High-level progress only — no chain-of-thought or reasoning is ever shown. */
export default function PlanningProgress() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <ul className="space-y-3 text-left">
      {steps.map((step, i) => {
        const done = i < activeIndex;
        const active = i === activeIndex;
        return (
          <li key={step} className="flex items-center gap-3 text-[15px]">
            {done ? (
              <span className="w-5 h-5 rounded-full bg-parwaz-green flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-white" />
              </span>
            ) : active ? (
              <span className="w-5 h-5 rounded-full border-2 border-parwaz-terracotta flex items-center justify-center shrink-0">
                <span className="w-2 h-2 rounded-full bg-parwaz-terracotta animate-pulse" />
              </span>
            ) : (
              <Circle className="w-5 h-5 text-parwaz-text/20 shrink-0" />
            )}
            <span className={done || active ? "text-parwaz-text" : "text-parwaz-muted"}>{step}</span>
          </li>
        );
      })}
    </ul>
  );
}
