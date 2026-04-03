"use client";

import MetricCard from "./MetricCard";

interface HeartData {
  resting_hr?: number;
  lowest_rhr?: number;
  avg_hrv_rmssd?: number;
  ah_avg_hrv_sdnn?: number;
  hrv_balance?: number;
  vo2_max?: number;
  walking_hr?: number;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  blood_glucose?: number;
}

export default function HeartPanel({ data }: { data: HeartData | null }) {
  if (!data) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-semibold text-zinc-300 mb-3">Heart & HRV</h2>
        <p className="text-zinc-500 text-sm">No heart data</p>
      </div>
    );
  }

  const bp =
    data.blood_pressure_systolic && data.blood_pressure_diastolic
      ? `${data.blood_pressure_systolic}/${data.blood_pressure_diastolic}`
      : null;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <h2 className="text-lg font-semibold text-zinc-300 mb-4">Heart & HRV</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <MetricCard label="Resting HR" value={data.resting_hr ?? null} unit="bpm" />
        <MetricCard label="Lowest RHR" value={data.lowest_rhr ?? null} unit="bpm" />
        <MetricCard label="HRV (RMSSD)" value={data.avg_hrv_rmssd?.toFixed(0) ?? null} unit="ms" />
        <MetricCard label="HRV (SDNN)" value={data.ah_avg_hrv_sdnn?.toFixed(0) ?? null} unit="ms" />
        <MetricCard label="VO2 Max" value={data.vo2_max?.toFixed(1) ?? null} unit="mL/kg/min" />
        <MetricCard label="Walking HR" value={data.walking_hr?.toFixed(0) ?? null} unit="bpm" />
        {bp && <MetricCard label="Blood Pressure" value={bp} unit="mmHg" />}
        {data.blood_glucose && <MetricCard label="Blood Glucose" value={data.blood_glucose.toFixed(0)} unit="mg/dL" />}
      </div>
    </div>
  );
}
