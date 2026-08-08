import { Sparkles, Compass, Wallet, CloudSun, Backpack, Globe } from "lucide-react";

const features = [
  { icon: Sparkles, title: "AI-Powered Itineraries", description: "Personalized day-by-day travel plans." },
  { icon: Compass, title: "Smart Recommendations", description: "Hotels, restaurants, attractions, and experiences." },
  { icon: Wallet, title: "Budget Planning", description: "Know where your money goes." },
  { icon: CloudSun, title: "Weather-Aware Planning", description: "Recommendations based on weather." },
  { icon: Backpack, title: "Smart Packing", description: "Generate a personalized packing checklist." },
  { icon: Globe, title: "Local Intelligence", description: "Customs, transport, currency, safety, and useful phrases." },
];

export default function Features() {
  return (
    <section className="max-w-[1360px] mx-auto px-6 md:px-10 py-20">
      <div className="text-center mb-14">
        <p className="text-xs uppercase tracking-[0.12em] text-parwaz-terracotta font-semibold mb-2">Why Parwaz</p>
        <h2 className="text-3xl md:text-4xl font-semibold text-parwaz-text tracking-[-0.02em]">Everything for the perfect trip</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map(({ icon: Icon, title, description }, i) => (
          <div
            key={title}
            className="rounded-3xl border border-parwaz-text/8 bg-white p-7 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 ease-out animate-slideUp"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="w-11 h-11 rounded-xl bg-parwaz-cream flex items-center justify-center mb-4">
              <Icon className="w-5 h-5 text-parwaz-green" />
            </div>
            <h3 className="text-base font-semibold text-parwaz-text mb-1.5">{title}</h3>
            <p className="text-sm text-parwaz-muted leading-relaxed">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
