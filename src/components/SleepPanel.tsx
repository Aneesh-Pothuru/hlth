"use client";

import MetricCard from "./MetricCard";

interface SleepData {
  oura_sleep_score?: number;
  total_sleep_seconds?: number;
  deep_sleep_seconds?: number;
  light_sleep_seconds?: number;
  rem_sleep_seconds?: number;
  awake_seconds?: number;
  efficiency?: number;
  latency_seconds?: number;
  breathing_rate?: number;
  lowest_hr?: number;
  avg_hr?: number;
  avg_hrv_rmssd?: number;
  skin_temp_deviation?: number;
}

function formatDuration(seconds: number | undefined): string {
  if (!seconds) return "--";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

function pctOfTotal(part: number | undefined, total: number | undefined): string {
  if (!part || !total || total === 0) return "";
  return `${((part / total) * 100).toFixed(0)}%`;
}

export default function SleepPanel({ data }: { data: SleepData | null }) {
  if (!data) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-semibold text-zinc-300 mb-3">Sleep</h2>
        <p className="text-zinc-500 text-sm">No sleep data</p>
      </div>
    );
  }

  const total = data.total_sleep_seconds;

  // Sleep stage bar
  const stages = [
    { label: "Deep", seconds: data.deep_sleep_seconds, color: "bg-indigo-500" },
    { label: "REM", seconds: data.rem_sleep_seconds, color: "bg-purple-500" },
    { label: "Light", seconds: data.light_sleep_seconds, color: "bg-sky-400" },
    { label: "Awake", seconds: data.awake_seconds, color: "bg-zinc-500" },
  ];

  const stageTotal = stages.reduce((s, st) => s + (st.seconds || 0), 0);

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <h2 className="text-lg font-semibold text-zinc-300 mb-4">Sleep</h2>

      {/* Stage bar */}
      {stageTotal > 0 && (
        <div className="mb-4">
          <div className="flex rounded-full overflow-hidden h-3">
            {stages.map(
              (st) =>
                st.seconds && st.seconds > 0 && (
                  <div
                    key={st.label}
                    className={`${st.color}`}
                    style={{ width: `${(st.seconds / stageTotal) * 100}%` }}
                  />
                )
            )}
          </div>
          <div className="flex gap-4 mt-2">
            {stages.map(
              (st) =>
                st.seconds !== undefined &&
                st.seconds > 0 && (
                  <div key={st.label} className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <div className={`w-2 h-2 rounded-full ${st.color}`} />
                    {st.label}: {formatDuration(st.seconds)}
                    {total ? ` (${pctOfTotal(st.seconds, total)})` : ""}
                  </div>
                )
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <MetricCard label="Total Sleep" value={formatDuration(total)} />
        <MetricCard label="Efficiency" value={data.efficiency?.toFixed(0) ?? null} unit="%" />
        <MetricCard label="Latency" value={data.latency_seconds ? Math.round(data.latency_seconds / 60) : null} unit="min" />
        <MetricCard label="Lowest HR" value={data.lowest_hr ?? null} unit="bpm" />
        <MetricCard label="Avg HRV" value={data.avg_hrv_rmssd?.toFixed(0) ?? null} unit="ms" />
        <MetricCard label="Breathing Rate" value={data.breathing_rate?.toFixed(1) ?? null} unit="br/min" />
        <MetricCard
          label="Skin Temp"
          value={data.skin_temp_deviation !== undefined ? (data.skin_temp_deviation > 0 ? "+" : "") + data.skin_temp_deviation.toFixed(2) : null}
          unit="°C"
        />
      </div>
    </div>
  );
}
