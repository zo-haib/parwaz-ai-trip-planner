import { formatCurrency } from "@/utils/formatters";
import type { BudgetBreakdown as BudgetBreakdownType } from "@/types/trip";

interface Props {
  budget?: BudgetBreakdownType;
  currency: string;
  estimatedTotal?: string | null;
}

const categoryLabels: { key: keyof BudgetBreakdownType; label: string }[] = [
  { key: "flights", label: "Flights" },
  { key: "hotels", label: "Hotels" },
  { key: "food", label: "Food" },
  { key: "transport", label: "Transportation" },
  { key: "activities", label: "Activities" },
  { key: "shopping", label: "Shopping" },
  { key: "emergency_reserve", label: "Emergency" },
];

const barColors: Record<string, string> = {
  flights: "bg-parwaz-terracotta",
  hotels: "bg-parwaz-green",
  food: "bg-parwaz-sand",
  transport: "bg-[#8FA0C9]",
  activities: "bg-[#B98BC9]",
  shopping: "bg-[#C98B8B]",
  emergency_reserve: "bg-parwaz-muted",
};

export default function BudgetBreakdown({ budget, currency, estimatedTotal }: Props) {
  if (!budget) return <p className="text-parwaz-muted text-sm">No budget breakdown available.</p>;

  // Sum only the known numeric categories — budget also carries a
  // `currency` string field that Object.values() would otherwise include.
  const total = categoryLabels.reduce((sum, { key }) => sum + (Number(budget[key]) || 0), 0);
  const displayCurrency = budget.currency || currency;

  return (
    <div className="bg-white rounded-2xl border border-parwaz-text/8 p-6">
      <div className="flex items-baseline justify-between mb-6">
        <p className="text-sm text-parwaz-muted">Estimated Total</p>
        <p className="text-2xl font-semibold text-parwaz-text">{estimatedTotal || formatCurrency(total, displayCurrency)}</p>
      </div>

      <div className="space-y-4">
        {categoryLabels.map(({ key, label }) => {
          const value = Number(budget[key]) || 0;
          const pct = total > 0 ? Math.round((value / total) * 100) : 0;
          return (
            <div key={key}>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-parwaz-text font-medium">{label}</span>
                <span className="text-parwaz-muted">{formatCurrency(value, displayCurrency)}</span>
              </div>
              <div className="h-2 rounded-full bg-parwaz-cream overflow-hidden">
                <div className={`h-full rounded-full ${barColors[key]}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
