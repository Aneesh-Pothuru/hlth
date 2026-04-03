"use client";

import { useState, useEffect, useCallback } from "react";
import ScoreCard from "./ScoreCard";
import InsightsPanel from "./InsightsPanel";
import SleepPanel from "./SleepPanel";
import HeartPanel from "./HeartPanel";
import ActivityPanel from "./ActivityPanel";
import NutritionPanel from "./NutritionPanel";
import BodyPanel from "./BodyPanel";
import TrendChart from "./TrendChart";
import DateNav from "./DateNav";

interface DayData {
  daily: Record<string, unknown> | null;
  sleep: Record<string, unknown> | null;
  heart: Record<string, unknown> | null;
  activity: Record<string, unknown> | null;
  workouts: Record<string, unknown>[];
  body: Record<string, unknown> | null;
  nutrition: Record<string, unknown> | null;
  respiratory: Record<string, unknown> | null;
  stress: Record<string, unknown> | null;
  oura_scores: Record<string, unknown> | null;
  mobility: Record<string, unknown> | null;
}

interface InsightRow {
  id: number;
  date: string;
  category: string;
  severity: string;
  title: string;
  body: string;
}

export default function Dashboard() {
  const [dates, setDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [data, setData] = useState<DayData | null>(null);
  const [insights, setInsights] = useState<InsightRow[]>([]);
  const [trendData, setTrendData] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  // Load available dates
  useEffect(() => {
    fetch("/api/metrics?dates=true")
      .then((r) => r.json())
      .then((d) => {
        if (d.dates?.length) {
          setDates(d.dates);
          setSelectedDate(d.dates[0]);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Load data for selected date
  const loadDate = useCallback(async (date: string) => {
    if (!date) return;
    try {
      const [metricsRes, insightsRes] = await Promise.all([
        fetch(`/api/metrics?date=${date}`),
        fetch(`/api/insights?date=${date}`),
      ]);
      if (metricsRes.ok) {
        setData(await metricsRes.json());
      }
      if (insightsRes.ok) {
        const ins = await insightsRes.json();
        setInsights(ins.insights || []);
      }
    } catch {
      // ignore
    }
  }, []);

  // Load trend data (last 30 days from selected date)
  const loadTrends = useCallback(async (date: string) => {
    if (!date) return;
    const end = date;
    const startDate = new Date(date);
    startDate.setDate(startDate.getDate() - 30);
    const start = startDate.toISOString().slice(0, 10);

    try {
      const res = await fetch(`/api/metrics?start=${start}&end=${end}`);
      if (res.ok) {
        const d = await res.json();
        // Merge tables into flat array by date
        const dateMap = new Map<string, Record<string, unknown>>();
        for (const table of ["sleep", "heart", "activity", "body"]) {
          const rows = d[table] || [];
          for (const row of rows) {
            const existing = dateMap.get(row.date as string) || { date: row.date };
            Object.assign(existing, row);
            dateMap.set(row.date as string, existing);
          }
        }
        const merged = Array.from(dateMap.values()).sort((a, b) =>
          (a.date as string).localeCompare(b.date as string)
        );
        setTrendData(merged);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (selectedDate) {
      loadDate(selectedDate);
      loadTrends(selectedDate);
    }
  }, [selectedDate, loadDate, loadTrends]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-zinc-500">Loading...</div>
      </div>
    );
  }

  if (dates.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4 max-w-lg">
          <h1 className="text-3xl font-bold text-zinc-200">HLTH</h1>
          <p className="text-zinc-400">
            No data yet. POST health data to{" "}
            <code className="text-sm bg-zinc-800 px-2 py-1 rounded text-emerald-400">
              /api/ingest
            </code>{" "}
            to get started.
          </p>
          <p className="text-zinc-500 text-sm">
            GET the expected JSON schema from{" "}
            <code className="text-sm bg-zinc-800 px-2 py-1 rounded text-blue-400">
              /api/schema
            </code>
          </p>
        </div>
      </div>
    );
  }

  const scores = data?.oura_scores as Record<string, number> | null;
  const sleepScore = (data?.sleep as Record<string, number>)?.oura_sleep_score ?? scores?.sleep_score ?? null;
  const activityScore = scores?.activity_score ?? (data?.activity as Record<string, number>)?.oura_activity_score ?? null;
  const readinessScore = scores?.readiness_score ?? null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/90 backdrop-blur border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">HLTH</h1>
          <DateNav date={selectedDate} dates={dates} onDateChange={setSelectedDate} />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Score Cards */}
        <div className="grid grid-cols-3 gap-4">
          <ScoreCard label="Readiness" score={readinessScore} />
          <ScoreCard label="Sleep" score={sleepScore} />
          <ScoreCard label="Activity" score={activityScore} />
        </div>

        {/* Insights */}
        <InsightsPanel insights={insights} />

        {/* Metric Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SleepPanel data={data?.sleep as any} />
          <HeartPanel data={data?.heart as any} />
          <ActivityPanel data={data?.activity as any} workouts={(data?.workouts as any[]) || []} />
          <NutritionPanel data={data?.nutrition as any} />
        </div>

        <BodyPanel data={data?.body as any} />

        {/* Trend Charts */}
        {trendData.length > 1 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-zinc-300">Trends (30 days)</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TrendChart
                title="HRV & Resting HR"
                data={trendData as any}
                series={[
                  { key: "avg_hrv_rmssd", label: "HRV (ms)", color: "#818cf8" },
                  { key: "resting_hr", label: "RHR (bpm)", color: "#f87171" },
                ]}
              />
              <TrendChart
                title="Sleep Duration"
                data={trendData.map((d: any) => ({
                  ...d,
                  sleep_hours: d.total_sleep_seconds ? (d.total_sleep_seconds / 3600).toFixed(1) : undefined,
                })) as any}
                series={[
                  { key: "sleep_hours", label: "Hours", color: "#a78bfa" },
                ]}
              />
              <TrendChart
                title="Activity"
                data={trendData as any}
                series={[
                  { key: "steps", label: "Steps", color: "#34d399" },
                ]}
              />
              <TrendChart
                title="Weight"
                data={trendData as any}
                series={[
                  { key: "weight_kg", label: "Weight (kg)", color: "#fbbf24" },
                ]}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
