import { useState } from "react";
import { Check } from "lucide-react";

export default function PackingChecklist({ items }: { items: string[] }) {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  if (!items || items.length === 0) {
    return <p className="text-parwaz-muted text-sm">No packing list was generated for this trip.</p>;
  }

  const toggle = (item: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      next.has(item) ? next.delete(item) : next.add(item);
      return next;
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-parwaz-text/8 p-6">
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {items.map((item) => {
          const isChecked = checked.has(item);
          return (
            <li key={item}>
              <button
                onClick={() => toggle(item)}
                className="flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl hover:bg-parwaz-cream/70 transition-colors"
              >
                <span
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isChecked ? "bg-parwaz-green border-parwaz-green" : "border-parwaz-text/20"
                  }`}
                >
                  {isChecked && <Check className="w-3 h-3 text-white" />}
                </span>
                <span className={`text-sm ${isChecked ? "text-parwaz-muted line-through" : "text-parwaz-text"}`}>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
