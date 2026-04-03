"use client";

import MetricCard from "./MetricCard";

interface BodyData {
  weight_kg?: number;
  bmi?: number;
  body_fat_pct?: number;
  lean_body_mass_kg?: number;
  waist_circumference_cm?: number;
  body_temp_celsius?: number;
}

export default function BodyPanel({ data }: { data: BodyData | null }) {
  if (!data) return null;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <h2 className="text-lg font-semibold text-zinc-300 mb-4">Body</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <MetricCard label="Weight" value={data.weight_kg?.toFixed(1) ?? null} unit="kg" />
        <MetricCard label="BMI" value={data.bmi?.toFixed(1) ?? null} />
        <MetricCard label="Body Fat" value={data.body_fat_pct?.toFixed(1) ?? null} unit="%" />
        <MetricCard label="Lean Mass" value={data.lean_body_mass_kg?.toFixed(1) ?? null} unit="kg" />
        {data.waist_circumference_cm && (
          <MetricCard label="Waist" value={data.waist_circumference_cm.toFixed(1)} unit="cm" />
        )}
        {data.body_temp_celsius && (
          <MetricCard label="Body Temp" value={data.body_temp_celsius.toFixed(1)} unit="°C" />
        )}
      </div>
    </div>
  );
}
