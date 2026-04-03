"use client";

interface MetricCardProps {
  label: string;
  value: string | number | null;
  unit?: string;
  subtext?: string;
}

export default function MetricCard({ label, value, unit, subtext }: MetricCardProps) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-zinc-500 uppercase tracking-wide">{label}</span>
      <span className="text-lg font-semibold text-zinc-200">
        {value !== null && value !== undefined ? (
          <>
            {value}
            {unit && <span className="text-sm font-normal text-zinc-500 ml-1">{unit}</span>}
          </>
        ) : (
          <span className="text-zinc-600">--</span>
        )}
      </span>
      {subtext && <span className="text-xs text-zinc-500">{subtext}</span>}
    </div>
  );
}
