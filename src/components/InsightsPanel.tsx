"use client";

interface InsightRow {
  id: number;
  date: string;
  category: string;
  severity: string;
  title: string;
  body: string;
}

interface InsightsPanelProps {
  insights: InsightRow[];
}

const severityConfig: Record<string, { icon: string; color: string; bg: string }> = {
  alert: { icon: "!!", color: "text-red-400", bg: "bg-red-950/40 border-red-900/50" },
  warning: { icon: "!", color: "text-orange-400", bg: "bg-orange-950/40 border-orange-900/50" },
  notice: { icon: "~", color: "text-yellow-400", bg: "bg-yellow-950/30 border-yellow-900/40" },
  info: { icon: "i", color: "text-blue-400", bg: "bg-blue-950/30 border-blue-900/40" },
};

const severityOrder = ["alert", "warning", "notice", "info"];

export default function InsightsPanel({ insights }: InsightsPanelProps) {
  const sorted = [...insights].sort(
    (a, b) => severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity)
  );

  if (sorted.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-semibold text-zinc-300 mb-3">Insights</h2>
        <p className="text-zinc-500 text-sm">No insights yet. Ingest some data to get started.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
      <h2 className="text-lg font-semibold text-zinc-300 mb-4">
        Insights <span className="text-sm font-normal text-zinc-500">({sorted.length})</span>
      </h2>
      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {sorted.map((insight) => {
          const cfg = severityConfig[insight.severity] || severityConfig.info;
          return (
            <div key={insight.id} className={`rounded-lg border p-4 ${cfg.bg}`}>
              <div className="flex items-start gap-3">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${cfg.color} bg-zinc-900/80 flex-shrink-0 mt-0.5`}
                >
                  {cfg.icon}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${cfg.color}`}>
                      {insight.title}
                    </span>
                    <span className="text-xs text-zinc-600 uppercase">{insight.category}</span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-400 leading-relaxed">{insight.body}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
