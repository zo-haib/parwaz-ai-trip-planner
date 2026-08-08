import { useState } from "react";
import { ShieldAlert, Landmark, Coins, HandCoins, MessageCircle, Bus, Wifi, Phone } from "lucide-react";
import type { TravelTips as TravelTipsType } from "@/types/trip";

type ListTabKey = "local_customs" | "safety_advice" | "scams_to_avoid" | "currency_tips" | "emergency_numbers";
type TextTabKey = "tipping_etiquette" | "best_transportation" | "sim_card_advice" | "internet_availability";

const listTabs: { key: ListTabKey; label: string; icon: typeof Landmark }[] = [
  { key: "local_customs", label: "Customs", icon: Landmark },
  { key: "safety_advice", label: "Safety", icon: ShieldAlert },
  { key: "scams_to_avoid", label: "Scams to Avoid", icon: ShieldAlert },
  { key: "currency_tips", label: "Currency", icon: Coins },
  { key: "emergency_numbers", label: "Emergency Numbers", icon: Phone },
];

const textTabs: { key: TextTabKey; label: string; icon: typeof Bus }[] = [
  { key: "best_transportation", label: "Transport", icon: Bus },
  { key: "tipping_etiquette", label: "Tipping", icon: HandCoins },
  { key: "sim_card_advice", label: "SIM Cards", icon: Wifi },
  { key: "internet_availability", label: "Internet", icon: Wifi },
];

export default function TravelTips({ tips }: { tips?: TravelTipsType | null }) {
  const [active, setActive] = useState<ListTabKey | TextTabKey | null>(null);

  if (!tips) return <p className="text-parwaz-muted text-sm">No travel tips were generated for this trip.</p>;

  const availableListTabs = listTabs.filter((t) => tips[t.key]?.length > 0);
  const availableTextTabs = textTabs.filter((t) => tips[t.key]);
  const currentTab = active ?? availableListTabs[0]?.key ?? availableTextTabs[0]?.key ?? null;

  return (
    <div className="bg-white rounded-2xl border border-parwaz-text/8 p-6">
      <div className="flex flex-wrap gap-2 mb-5">
        {[...availableListTabs, ...availableTextTabs].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
              currentTab === key ? "bg-parwaz-dark text-white" : "bg-parwaz-cream text-parwaz-muted hover:text-parwaz-text"
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {currentTab && availableListTabs.some((t) => t.key === currentTab) ? (
        <ul className="text-sm text-parwaz-text space-y-2 list-disc list-inside">
          {(tips[currentTab as ListTabKey] as string[]).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      ) : currentTab ? (
        <p className="text-sm text-parwaz-text leading-relaxed">{tips[currentTab as TextTabKey] as string}</p>
      ) : (
        <p className="text-sm text-parwaz-muted">No details available.</p>
      )}

      {tips.useful_phrases && tips.useful_phrases.length > 0 && (
        <div className="mt-6 pt-6 border-t border-parwaz-text/8">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-parwaz-muted mb-3">
            <MessageCircle className="w-3.5 h-3.5" /> Useful phrases
          </p>
          <ul className="text-sm text-parwaz-text space-y-1.5">
            {tips.useful_phrases.map((phrase, i) => (
              <li key={i}>{phrase}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
