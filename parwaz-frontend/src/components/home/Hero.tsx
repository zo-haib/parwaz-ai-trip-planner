import { useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, X as XIcon, ArrowRight } from "lucide-react";

/**
 * Cinematic full-viewport hero: looping background video + a frosted
 * liquid-glass AI prompt card. Layout/interaction pattern adapted from the
 * "Wandor" landing reference, rebuilt under the Parwaz AI brand and color
 * system (per brand guidelines — the Wandor name/palette are not used).
 */
export default function Hero() {
  const [prompt, setPrompt] = useState(
    "Plan a 7-day trip to Japan in October. I love food, hidden cafés, scenic hikes, and want to avoid crowds."
  );
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
  };

  const handlePlan = () => {
    navigate("/planner", { state: { prompt, inspirationFileName: file?.name } });
  };

  return (
    <section className="relative min-h-[92svh] w-full overflow-hidden">
      <video
        autoPlay
        muted
        loop
        playsInline
        poster="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1600&q=60"
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source
          src="https://cdn.coverr.co/videos/coverr-flying-over-clouds-2633/1080p.mp4"
          type="video/mp4"
        />
      </video>

      <div
        className="absolute inset-x-0 top-0 h-[500px] md:h-[687px] pointer-events-none z-[1]"
        style={{ background: "linear-gradient(180deg, rgba(247,244,239,1) 0%, rgba(247,244,239,0) 100%)" }}
      />
      <div className="absolute inset-0 bg-black/25 z-[1]" />

      <div className="relative z-[2] max-w-[1360px] mx-auto flex flex-col items-center px-6 pt-28 md:pt-36 pb-20 text-center">
        <h1 className="font-sans text-[clamp(36px,6vw,68px)] font-medium text-white leading-[1.05] tracking-[-0.03em] max-w-[820px] mb-5 drop-shadow-sm">
          Your journey. Reimagined by AI.
        </h1>
        <p className="font-sans text-lg md:text-xl font-medium text-white/85 leading-relaxed max-w-[540px] mb-10">
          Tell Parwaz where you want to go, what you love, and how you want to travel. We'll create a personalized journey around you.
        </p>

        <div className="relative w-full max-w-[701px] min-h-[208px] bg-white/[0.08] border-[3px] border-white/90 rounded-[36px] shadow-[0_8px_30px_rgba(0,0,0,0.2)] overflow-hidden backdrop-blur-[20px] text-left">
          <div className="flex items-center gap-2 px-6 pt-5 text-white/90 text-xs font-semibold uppercase tracking-[0.12em]">
            <span aria-hidden>✦</span> Parwaz AI
          </div>

          <p className="px-6 pt-3 pb-20 w-full text-lg md:text-xl font-medium text-white leading-relaxed break-words">
            {prompt}
          </p>

          <input ref={fileInputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleFileChange} />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Upload travel inspiration"
            className="absolute left-5 bottom-5 w-11 h-11 bg-transparent border border-white/70 rounded-full cursor-pointer flex items-center justify-center backdrop-blur-[14px] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <Upload className="w-[18px] h-[18px] text-white flex-shrink-0" />
          </button>

          {file && (
            <span className="absolute left-[76px] bottom-[26px] max-w-[180px] truncate text-xs text-white/80 bg-black/30 rounded-full px-3 py-1.5 flex items-center gap-1.5">
              {file.name}
              <button type="button" onClick={() => setFile(null)} aria-label="Remove file">
                <XIcon className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            type="button"
            onClick={handlePlan}
            className="absolute bottom-5 right-5 h-14 px-6 bg-black border-none rounded-[44px] shadow-sm cursor-pointer flex items-center justify-center gap-2 font-sans text-[15px] font-medium text-white uppercase tracking-[0.02em] transition-all hover:bg-[#262626] active:scale-95"
          >
            Plan My Trip <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={() => navigate("/explore")}
          className="mt-8 text-white/90 text-sm font-medium uppercase tracking-[0.08em] underline underline-offset-4 hover:text-white transition-colors"
        >
          Explore Destinations
        </button>
      </div>
    </section>
  );
}
