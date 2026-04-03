"use client";

import MetricCard from "./MetricCard";

interface ActivityData {
  oura_activity_score?: number;
  steps?: number;
  distance_meters?: number;
  flights_climbed?: number;
  active_calories?: number;
  total_calories?: number;
  resting_calories?: number;
  low_intensity_minutes?: number;
  medium_intensity_minutes?: number;
  high_intensity_minutes?: number;
  inactive_minutes?: number;
  met_minutes?: number;
  stand_hours?: number;
  exercise_minutes?: number;
}

interface WorkoutData {
  id: number;
  workout_type: string;
  duration_seconds?: number;
  active_calories?: number;
  avg_hr?: number;
  max_hr?: number;
  distance_meters?: number;
  intensity?: string;
  source?: string;
}

export default function ActivityPanel({
  data,
  workouts,
}: {
  data: ActivityData | null;
  workouts: WorkoutData[];
}) {
  if (!data && workouts.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-semibold text-zinc-300 mb-3">Activity</h2>
        <p className="text-zinc-500 text-sm">No activity data</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <h2 className="text-lg font-semibold text-zinc-300 mb-4">Activity</h2>

      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
          <MetricCard label="Steps" value={data.steps?.toLocaleString() ?? null} />
          <MetricCard label="Active Calories" value={data.active_calories?.toLocaleString() ?? null} unit="kcal" />
          <MetricCard label="Total Calories" value={data.total_calories?.toLocaleString() ?? null} unit="kcal" />
          <MetricCard label="Exercise" value={data.exercise_minutes ?? null} unit="min" />
          <MetricCard label="Distance" value={data.distance_meters ? (data.distance_meters / 1000).toFixed(1) : null} unit="km" />
          <MetricCard label="Stand Hours" value={data.stand_hours ?? null} unit="hr" />
          {data.high_intensity_minutes !== undefined && (
            <MetricCard label="High Intensity" value={data.high_intensity_minutes} unit="min" />
          )}
          {data.met_minutes !== undefined && (
            <MetricCard label="MET Minutes" value={Math.round(data.met_minutes)} />
          )}
        </div>
      )}

      {workouts.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-zinc-400 mb-2 uppercase tracking-wide">
            Workouts ({workouts.length})
          </h3>
          <div className="space-y-2">
            {workouts.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between rounded-lg bg-zinc-800/50 px-4 py-2"
              >
                <div>
                  <span className="text-sm font-medium text-zinc-300 capitalize">
                    {w.workout_type.replace(/_/g, " ")}
                  </span>
                  {w.intensity && (
                    <span className="ml-2 text-xs text-zinc-500 uppercase">{w.intensity}</span>
                  )}
                </div>
                <div className="flex gap-4 text-xs text-zinc-400">
                  {w.duration_seconds && (
                    <span>{Math.round(w.duration_seconds / 60)}min</span>
                  )}
                  {w.active_calories && <span>{w.active_calories} kcal</span>}
                  {w.avg_hr && <span>{w.avg_hr} bpm avg</span>}
                  {w.distance_meters && (
                    <span>{(w.distance_meters / 1000).toFixed(1)}km</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
