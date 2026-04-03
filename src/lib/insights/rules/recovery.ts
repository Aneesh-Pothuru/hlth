import type { Insight, InsightRule, InsightContext } from "../types";

function evaluateRecovery(date: string, ctx: InsightContext): Insight[] {
  const insights: Insight[] = [];
  const scores = ctx.getCurrent("oura_scores") as Record<string, number> | undefined;
  const sleep = ctx.getCurrent("sleep") as Record<string, number> | undefined;
  const heart = ctx.getCurrent("heart") as Record<string, number> | undefined;

  // Oura readiness score interpretation
  if (scores?.readiness_score) {
    const rs = scores.readiness_score;
    if (rs < 60) {
      insights.push({
        date,
        category: "recovery",
        severity: "alert",
        title: `Low readiness score: ${rs}`,
        body: `Your body is signaling it needs recovery. Readiness below 60 suggests accumulated fatigue from training, poor sleep, or elevated stress. Prioritize rest, hydration, and light movement (walking, stretching).`,
        metricRefs: ["oura_scores.readiness_score"],
        evidence: { readiness_score: rs },
      });
    } else if (rs < 70) {
      insights.push({
        date,
        category: "recovery",
        severity: "warning",
        title: `Below-average readiness: ${rs}`,
        body: `Consider moderate activity today. Your body is recovering but not fully primed for intense training.`,
        metricRefs: ["oura_scores.readiness_score"],
        evidence: { readiness_score: rs },
      });
    } else if (rs >= 85) {
      insights.push({
        date,
        category: "recovery",
        severity: "info",
        title: `Excellent readiness: ${rs}`,
        body: `Your body is well-recovered. Great day for challenging workouts or high-intensity training.`,
        metricRefs: ["oura_scores.readiness_score"],
        evidence: { readiness_score: rs },
      });
    }

    // Flag specific poor contributors
    const contribs = [
      { key: "readiness_hrv_contrib", label: "HRV Balance" },
      { key: "readiness_rhr_contrib", label: "Resting Heart Rate" },
      { key: "readiness_temp_contrib", label: "Body Temperature" },
      { key: "readiness_sleep_contrib", label: "Previous Night Sleep" },
      { key: "readiness_recovery_contrib", label: "Recovery Index" },
    ];

    const poorContribs = contribs.filter(
      (c) => scores[c.key] !== undefined && scores[c.key] < 60
    );
    if (poorContribs.length > 0) {
      insights.push({
        date,
        category: "recovery",
        severity: "notice",
        title: "Readiness dragged down by specific factors",
        body: `Key contributors scoring low: ${poorContribs.map((c) => `${c.label} (${scores[c.key]})`).join(", ")}. Address these areas for better recovery.`,
        metricRefs: poorContribs.map((c) => `oura_scores.${c.key}`),
        evidence: Object.fromEntries(poorContribs.map((c) => [c.key, scores[c.key]])),
      });
    }
  }

  // Multi-signal recovery assessment (when no Oura readiness)
  if (!scores?.readiness_score && sleep && heart) {
    const signals: string[] = [];
    let warningCount = 0;

    if (sleep.efficiency && sleep.efficiency < 80) {
      signals.push(`sleep efficiency ${sleep.efficiency}%`);
      warningCount++;
    }
    if (heart.resting_hr && heart.resting_hr > 70) {
      signals.push(`elevated RHR ${heart.resting_hr}bpm`);
      warningCount++;
    }
    const hrv = heart.avg_hrv_rmssd || heart.ah_avg_hrv_sdnn;
    const totalHrs = (sleep.total_sleep_seconds || 0) / 3600;
    if (totalHrs > 0 && totalHrs < 6.5) {
      signals.push(`short sleep ${totalHrs.toFixed(1)}h`);
      warningCount++;
    }

    if (warningCount >= 2) {
      insights.push({
        date,
        category: "recovery",
        severity: "warning",
        title: "Multiple recovery signals below threshold",
        body: `Detected: ${signals.join(", ")}. When multiple recovery markers are off, the cumulative effect on performance is greater than any single metric alone. Consider a recovery-focused day.`,
        metricRefs: ["sleep.efficiency", "heart.resting_hr", "sleep.total_sleep_seconds"],
        evidence: { signals, warning_count: warningCount },
      });
    }
  }

  return insights;
}

export const recoveryRules: InsightRule[] = [
  { category: "recovery", evaluate: evaluateRecovery },
];
