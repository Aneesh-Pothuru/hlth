"use client";

import MetricCard from "./MetricCard";

interface NutritionData {
  calories?: number;
  protein_g?: number;
  carbs_g?: number;
  fat_g?: number;
  fiber_g?: number;
  sugar_g?: number;
  sodium_mg?: number;
  caffeine_mg?: number;
  water_ml?: number;
  vitamin_d_iu?: number;
  magnesium_mg?: number;
  calcium_mg?: number;
  potassium_mg?: number;
  omega3_mg?: number;
}

export default function NutritionPanel({ data }: { data: NutritionData | null }) {
  if (!data) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-semibold text-zinc-300 mb-3">Nutrition</h2>
        <p className="text-zinc-500 text-sm">No nutrition data</p>
      </div>
    );
  }

  // Macro bar
  const totalMacroG = (data.protein_g || 0) + (data.carbs_g || 0) + (data.fat_g || 0);
  const macros = [
    { label: "Protein", g: data.protein_g, color: "bg-emerald-500", kcalPer: 4 },
    { label: "Carbs", g: data.carbs_g, color: "bg-blue-500", kcalPer: 4 },
    { label: "Fat", g: data.fat_g, color: "bg-amber-500", kcalPer: 9 },
  ];

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <h2 className="text-lg font-semibold text-zinc-300 mb-4">Nutrition</h2>

      {data.calories && (
        <div className="text-2xl font-bold text-zinc-200 mb-3">
          {data.calories.toLocaleString()} <span className="text-sm font-normal text-zinc-500">kcal</span>
        </div>
      )}

      {/* Macro bar */}
      {totalMacroG > 0 && (
        <div className="mb-4">
          <div className="flex rounded-full overflow-hidden h-3">
            {macros.map(
              (m) =>
                m.g && m.g > 0 && (
                  <div
                    key={m.label}
                    className={m.color}
                    style={{ width: `${(m.g / totalMacroG) * 100}%` }}
                  />
                )
            )}
          </div>
          <div className="flex gap-4 mt-2">
            {macros.map(
              (m) =>
                m.g !== undefined && (
                  <div key={m.label} className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <div className={`w-2 h-2 rounded-full ${m.color}`} />
                    {m.label}: {m.g?.toFixed(0)}g ({((m.g * m.kcalPer / (data.calories || 1)) * 100).toFixed(0)}%)
                  </div>
                )
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <MetricCard label="Fiber" value={data.fiber_g?.toFixed(0) ?? null} unit="g" />
        <MetricCard label="Water" value={data.water_ml ? (data.water_ml / 1000).toFixed(1) : null} unit="L" />
        <MetricCard label="Caffeine" value={data.caffeine_mg?.toFixed(0) ?? null} unit="mg" />
        <MetricCard label="Sodium" value={data.sodium_mg?.toFixed(0) ?? null} unit="mg" />
        {data.vitamin_d_iu && <MetricCard label="Vitamin D" value={data.vitamin_d_iu.toFixed(0)} unit="IU" />}
        {data.magnesium_mg && <MetricCard label="Magnesium" value={data.magnesium_mg.toFixed(0)} unit="mg" />}
      </div>
    </div>
  );
}
