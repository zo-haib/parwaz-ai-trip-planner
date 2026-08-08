import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageSquare, ListChecks } from "lucide-react";
import TripPrompt from "@/components/planner/TripPrompt";
import TripForm from "@/components/planner/TripForm";
import PlannerLoading from "@/components/planner/PlannerLoading";
import * as api from "@/services/api";
import { ApiError } from "@/services/api";
import type { PlannerGeneratePayload } from "@/types/trip";

type Mode = "prompt" | "form";

export default function Planner() {
  const location = useLocation() as { state?: { prompt?: string } };
  const [mode, setMode] = useState<Mode>(location.state?.prompt ? "prompt" : "form");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleGenerate = async (payload: PlannerGeneratePayload) => {
    setGenerating(true);
    setError(null);
    try {
      const result = await api.generateTrip(payload);
      if (result.trip) {
        navigate(`/trip/${result.trip.id}`);
      } else {
        setError("Your itinerary was generated but couldn't be saved. Please try again.");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't generate your itinerary. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  if (generating) return <PlannerLoading />;

  return (
    <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-14">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-semibold text-parwaz-text tracking-[-0.02em] mb-3">Where are you going next?</h1>
        <p className="text-parwaz-muted text-lg">Tell Parwaz about your trip and we'll build the journey.</p>
      </div>

      <div className="flex justify-center gap-2 mb-10">
        <button
          onClick={() => setMode("prompt")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
            mode === "prompt" ? "bg-parwaz-dark text-white" : "bg-white text-parwaz-muted border border-parwaz-text/10"
          }`}
        >
          <MessageSquare className="w-4 h-4" /> AI Prompt
        </button>
        <button
          onClick={() => setMode("form")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
            mode === "form" ? "bg-parwaz-dark text-white" : "bg-white text-parwaz-muted border border-parwaz-text/10"
          }`}
        >
          <ListChecks className="w-4 h-4" /> Detailed Planner
        </button>
      </div>

      {error && (
        <div className="max-w-2xl mx-auto mb-6 bg-red-50 border border-red-100 text-red-700 text-sm rounded-2xl px-4 py-3">
          {error}
        </div>
      )}

      {mode === "prompt" ? (
        <TripPrompt onSwitchToForm={() => setMode("form")} initialPrompt={location.state?.prompt} />
      ) : (
        <TripForm onSubmit={handleGenerate} submitting={generating} />
      )}
    </div>
  );
}
