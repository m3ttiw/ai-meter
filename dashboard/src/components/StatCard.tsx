interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  delta?: number;
}

export function StatCard({ label, value, sub, delta }: StatCardProps) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <p className="text-sm text-zinc-400 mb-1">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
      {sub && <p className="text-sm text-zinc-500 mt-1">{sub}</p>}
      {delta !== undefined && (
        <p
          className={`text-sm mt-2 ${delta >= 0 ? "text-amber-400" : "text-emerald-400"}`}
        >
          {delta >= 0 ? "+" : ""}
          {delta.toFixed(1)}%
        </p>
      )}
    </div>
  );
}
