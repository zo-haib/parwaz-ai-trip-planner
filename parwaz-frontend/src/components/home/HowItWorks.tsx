import { Sparkles, Wand2, Compass } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Sparkles,
    title: "Tell Us Your Dream",
    description: "Describe your destination, budget, interests, and travel style.",
  },
  {
    number: "02",
    icon: Wand2,
    title: "Parwaz Plans",
    description: "Our AI analyzes your preferences and creates your personalized journey.",
  },
  {
    number: "03",
    icon: Compass,
    title: "Explore & Go",
    description: "Get your itinerary, hotels, restaurants, attractions, weather, budget, and travel tips.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white py-20">
      <div className="max-w-[1360px] mx-auto px-6 md:px-10">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.12em] text-parwaz-terracotta font-semibold mb-2">The process</p>
          <h2 className="text-3xl md:text-4xl font-semibold text-parwaz-text tracking-[-0.02em]">How Parwaz works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {steps.map(({ number, icon: Icon, title, description }) => (
            <div key={number} className="text-center px-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-parwaz-cream flex items-center justify-center mb-5">
                <Icon className="w-6 h-6 text-parwaz-terracotta" />
              </div>
              <p className="text-xs font-semibold text-parwaz-sand tracking-[0.1em] mb-2">{number}</p>
              <h3 className="text-lg font-semibold text-parwaz-text mb-2">{title}</h3>
              <p className="text-parwaz-muted text-sm leading-relaxed max-w-[280px] mx-auto">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
