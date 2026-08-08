import { useState } from "react";
import { Send, Upload, X, Sparkles } from "lucide-react";
import * as api from "@/services/api";
import { ApiError } from "@/services/api";

interface TripPromptProps {
  onSwitchToForm: () => void;
  initialPrompt?: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function TripPrompt({ onSwitchToForm, initialPrompt }: TripPromptProps) {
  const [prompt, setPrompt] = useState(initialPrompt ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAsk = async () => {
    if (!prompt.trim()) return;
    const question = prompt.trim();
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setPrompt("");
    setLoading(true);
    setError(null);
    try {
      const res = await api.askTravelAssistant(question, sessionId);
      setSessionId(res.session_id);
      setMessages((prev) => [...prev, { role: "assistant", content: res.answer }]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The AI assistant is unavailable right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl border border-parwaz-text/10 shadow-sm overflow-hidden">
        <div className="p-6">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-parwaz-terracotta mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Ask Parwaz AI
          </p>

          {messages.length > 0 && (
            <div className="space-y-4 mb-5 max-h-80 overflow-y-auto pr-1">
              {messages.map((m, i) => (
                <div key={i} className={`text-sm leading-relaxed ${m.role === "user" ? "text-parwaz-text font-medium" : "text-parwaz-muted"}`}>
                  <span className="block text-[11px] uppercase tracking-wide text-parwaz-sand mb-1">
                    {m.role === "user" ? "You" : "Parwaz"}
                  </span>
                  {m.content}
                </div>
              ))}
              {loading && <p className="text-sm text-parwaz-muted animate-pulse">Parwaz is thinking…</p>}
            </div>
          )}

          {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={"Tell us about your trip...\n\nExample:\nI'm planning a 7-day trip to Japan in October. I love food, hidden cafes, scenic hikes..."}
            rows={4}
            className="w-full resize-none rounded-2xl border border-parwaz-text/10 bg-parwaz-cream/60 p-4 text-[15px] text-parwaz-text placeholder:text-parwaz-muted focus:outline-none focus:ring-2 focus:ring-parwaz-terracotta/40"
          />

          <div className="flex items-center justify-between mt-4">
            <label className="inline-flex items-center gap-2 text-sm text-parwaz-muted cursor-pointer hover:text-parwaz-text transition-colors">
              <Upload className="w-4 h-4" />
              <span>{file ? file.name : "Upload travel inspiration"}</span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              {file && (
                <button type="button" onClick={(e) => { e.preventDefault(); setFile(null); }} aria-label="Remove file">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </label>

            <button
              onClick={handleAsk}
              disabled={loading || !prompt.trim()}
              className="inline-flex items-center gap-2 bg-parwaz-dark text-white text-sm font-medium px-5 py-3 rounded-full hover:bg-[#262626] active:scale-95 transition-all disabled:opacity-40"
            >
              Send <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="border-t border-parwaz-text/8 bg-parwaz-cream/50 px-6 py-4 flex items-center justify-between">
          <p className="text-xs text-parwaz-muted">Ready for a full day-by-day itinerary, budget, and packing list?</p>
          <button onClick={onSwitchToForm} className="text-xs font-semibold text-parwaz-terracotta uppercase tracking-wide hover:opacity-70 transition-opacity">
            Use the detailed planner →
          </button>
        </div>
      </div>
    </div>
  );
}
