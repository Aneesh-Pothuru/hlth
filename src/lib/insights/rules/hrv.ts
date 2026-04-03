import type { Insight, InsightRule, InsightContext } from "../types";

function evaluateHrv(date: string, ctx: InsightContext): Insight[] {
  const insights: Insight[] = [];
  const current = ctx.getCurrent("heart");
  if (!current) return insights;

  const hrv = (current.avg_hrv_rmssd as number) || (current.ah_avg_hrv_sdnn as number);
  if (!hrv) return insights;

  // Get 30-day baseline
  const recent30 = ctx.getRecent("heart", 30) as { avg_hrv_rmssd?: number; ah_avg_hrv_sdnn?: number }[];
  const hrvValues = recent30
    .map((r) => r.avg_hrv_rmssd || r.ah_avg_hrv_sdnn)
    .filter((v): v is number => v !== undefined && v > 0);

  if (hrvValues.length < 7) {
    insights.push({
      date,
      category: "hrv",
      severity: "info",
      title: `HRV: ${hrv.toFixed(0)}ms`,
      body: `Building baseline — need at least 7 days of data for trend analysis. Higher HRV generally indicates better autonomic nervous system balance and recovery capacity.`,
      metricRefs: ["heart.avg_hrv_rmssd"],
      evidence: { hrv, days_collected: hrvValues.length },
    });
    return insights;
  }

  const mean = hrvValues.reduce((s, v) => s + v, 0) / hrvValues.length;
  const stdDev = Math.sqrt(
    hrvValues.reduce((s, v) => s + (v - mean) ** 2, 0) / hrvValues.length
  );

  // 7-day rolling average
  const recent7 = hrvValues.slice(0, Math.min(7, hrvValues.length));
  const avg7 = recent7.reduce((s, v) => s + v, 0) / recent7.length;

  const zScore = stdDev > 0 ? (hrv - mean) / stdDev : 0;
  const pctChange = ((hrv - mean) / mean) * 100;

  if (zScore < -1.5) {
    insights.push({
      date,
      category: "hrv",
      severity: "alert",
      title: "Significant HRV drop",
      body: `HRV is ${hrv.toFixed(0)}ms — ${Math.abs(pctChange).toFixed(0)}% below your 30-day average of ${mean.toFixed(0)}ms. This indicates sympathetic nervous system dominance, which can signal overtraining, illness onset, high stress, or poor recovery. Consider a rest day or light activity only.`,
      metricRefs: ["heart.avg_hrv_rmssd"],
      evidence: { hrv, mean_30d: mean, std_dev: stdDev, z_score: zScore, pct_change: pctChange },
    });
  } else if (zScore < -1) {
    insights.push({
      date,
      category: "hrv",
      severity: "warning",
      title: "HRV below baseline",
      body: `HRV is ${hrv.toFixed(0)}ms — ${Math.abs(pctChange).toFixed(0)}% below your 30-day average (${mean.toFixed(0)}ms). Your autonomic nervous system may be under stress. Monitor how you feel and consider lighter training.`,
      metricRefs: ["heart.avg_hrv_rmssd"],
      evidence: { hrv, mean_30d: mean, z_score: zScore },
    });
  } else if (zScore > 1) {
    insights.push({
      date,
      category: "hrv",
      severity: "info",
      title: "HRV above baseline",
      body: `HRV is ${hrv.toFixed(0)}ms — ${pctChange.toFixed(0)}% above your 30-day average. Strong parasympathetic tone indicates good recovery. Great day for higher-intensity training.`,
      metricRefs: ["heart.avg_hrv_rmssd"],
      evidence: { hrv, mean_30d: mean, z_score: zScore },
    });
  } else {
    insights.push({
      date,
      category: "hrv",
      severity: "info",
      title: `HRV: ${hrv.toFixed(0)}ms (within normal range)`,
      body: `Your 30-day average is ${mean.toFixed(0)}ms. HRV is stable, indicating consistent autonomic balance.`,
      metricRefs: ["heart.avg_hrv_rmssd"],
      evidence: { hrv, mean_30d: mean, avg_7d: avg7 },
    });
  }

  // HRV coefficient of variation (day-to-day consistency)
  if (hrvValues.length >= 14) {
    const cv = (stdDev / mean) * 100;
    if (cv > 25) {
      insights.push({
        date,
        category: "hrv",
        severity: "notice",
        title: "High HRV variability",
        body: `Your HRV coefficient of variation is ${cv.toFixed(0)}% over the past ${hrvValues.length} days. High day-to-day swings suggest inconsistent recovery patterns. Focus on sleep consistency, stress management, and regular meal timing.`,
        metricRefs: ["heart.avg_hrv_rmssd"],
        evidence: { cv, std_dev: stdDev, mean },
      });
    }
  }

  return insights;
}

export const hrvRules: InsightRule[] = [
  { category: "hrv", evaluate: evaluateHrv },
];
