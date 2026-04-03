"use client";

interface ScoreCardProps {
  label: string;
  score: number | null;
  subtitle?: string;
}

function getScoreColor(score: number): string {
  if (score >= 85) return "text-emerald-400";
  if (score >= 70) return "text-yellow-400";
  if (score >= 60) return "text-orange-400";
  return "text-red-400";
}

function getScoreBg(score: number): string {
  if (score >= 85) return "bg-emerald-950/50 border-emerald-800/50";
  if (score >= 70) return "bg-yellow-950/50 border-yellow-800/50";
  if (score >= 60) return "bg-orange-950/50 border-orange-800/50";
  return "bg-red-950/50 border-red-800/50";
}

export default function ScoreCard({ label, score, subtitle }: ScoreCardProps) {
  if (score === null || score === undefined) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="text-sm font-medium text-zinc-500 uppercase tracking-wide">{label}</div>
        <div className="mt-2 text-3xl font-bold text-zinc-600">--</div>
        {subtitle && <div className="mt-1 text-xs text-zinc-600">{subtitle}</div>}
      </div>
    );
  }

  return (
    <div className={`rounded-xl border p-5 ${getScoreBg(score)}`}>
      <div className="text-sm font-medium text-zinc-400 uppercase tracking-wide">{label}</div>
      <div className={`mt-2 text-4xl font-bold ${getScoreColor(score)}`}>{score}</div>
      {subtitle && <div className="mt-1 text-xs text-zinc-400">{subtitle}</div>}
    </div>
  );
}
