import type { Insight, InsightRule, InsightContext } from "../types";

function evaluateBody(date: string, ctx: InsightContext): Insight[] {
  const insights: Insight[] = [];
  const current = ctx.getCurrent("body") as Record<string, number> | undefined;
  if (!current) return insights;

  const recent30 = ctx.getRecent("body", 30) as { weight_kg?: number; body_fat_pct?: number; date: string }[];

  // Weight trend (7-day rolling average to smooth daily fluctuation)
  if (current.weight_kg) {
    const weightValues = recent30
      .filter((r) => r.weight_kg)
      .map((r) => r.weight_kg!);

    if (weightValues.length >= 7) {
      const avg7 = weightValues.slice(0, 7).reduce((s, v) => s + v, 0) / 7;
      const avgPrev7 = weightValues.length >= 14
        ? weightValues.slice(7, 14).reduce((s, v) => s + v, 0) / Math.min(7, weightValues.length - 7)
        : null;

      insights.push({
        date,
        category: "body",
        severity: "info",
        title: `Weight: ${current.weight_kg.toFixed(1)} kg (7d avg: ${avg7.toFixed(1)} kg)`,
        body: avgPrev7
          ? `Week-over-week change: ${(avg7 - avgPrev7).toFixed(2)} kg. Daily fluctuations of 1-2 kg are normal (hydration, food timing). Use the 7-day average for meaningful trends.`
          : `Tracking weight. Daily fluctuations of 1-2 kg are normal. Focus on the 7-day rolling average for meaningful trends.`,
        metricRefs: ["body.weight_kg"],
        evidence: { current: current.weight_kg, avg_7d: avg7, avg_prev_7d: avgPrev7 },
      });

      // Rapid weight change warning
      if (avgPrev7) {
        const weeklyChangePct = Math.abs((avg7 - avgPrev7) / avgPrev7) * 100;
        if (weeklyChangePct > 1.5) {
          insights.push({
            date,
            category: "body",
            severity: "notice",
            title: `Rapid weight change: ${weeklyChangePct.toFixed(1)}%/week`,
            body: `A change of >${1}% body weight per week may indicate aggressive caloric deficit (risking muscle loss) or excess (rapid fat gain). Sustainable change is 0.5-1% per week. If unintentional, investigate hydration, diet, or medical causes.`,
            metricRefs: ["body.weight_kg"],
            evidence: { weekly_change_pct: weeklyChangePct, avg_7d: avg7, avg_prev_7d: avgPrev7 },
          });
        }
      }
    }
  }

  // Body fat trend
  if (current.body_fat_pct) {
    const fatValues = recent30
      .filter((r) => r.body_fat_pct)
      .map((r) => r.body_fat_pct!);

    if (fatValues.length >= 2) {
      const trend = fatValues[0] - fatValues[fatValues.length - 1];
      insights.push({
        date,
        category: "body",
        severity: "info",
        title: `Body fat: ${current.body_fat_pct.toFixed(1)}%`,
        body: `${fatValues.length}-measurement trend: ${trend > 0 ? "+" : ""}${trend.toFixed(1)}%. Body fat percentage is a better indicator of body composition than weight alone. For general health, aim for 10-20% (male) or 18-28% (female).`,
        metricRefs: ["body.body_fat_pct"],
        evidence: { current: current.body_fat_pct, measurements: fatValues.length, trend },
      });
    }
  }

  return insights;
}

export const bodyRules: InsightRule[] = [
  { category: "body", evaluate: evaluateBody },
];
