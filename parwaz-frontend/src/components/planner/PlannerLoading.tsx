import PlanningProgress from "./PlanningProgress";

export default function PlannerLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 animate-fadeIn">
      <div className="max-w-md w-full bg-white rounded-3xl border border-parwaz-text/8 shadow-lg p-8 text-center">
        <p className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-parwaz-terracotta mb-6">
          <span aria-hidden>✦</span> Parwaz AI
        </p>
        <h2 className="text-xl font-semibold text-parwaz-text mb-6">Planning your journey…</h2>
        <PlanningProgress />
      </div>
    </div>
  );
}
