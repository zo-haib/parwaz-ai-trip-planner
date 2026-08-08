interface LoadingProps {
  label?: string;
  full?: boolean;
}

export default function Loading({ label = "Loading…", full }: LoadingProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-parwaz-muted ${full ? "min-h-[60vh]" : "py-12"}`}>
      <div className="w-8 h-8 rounded-full border-2 border-parwaz-terracotta/30 border-t-parwaz-terracotta animate-spin" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-2xl ${className}`} aria-hidden="true" />;
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} className="h-72" />
      ))}
    </div>
  );
}
