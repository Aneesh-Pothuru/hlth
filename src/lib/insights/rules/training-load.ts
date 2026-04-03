import type { Insight, InsightRule, InsightContext } from "../types";

function evaluateTrainingLoad(date: string, ctx: InsightContext): Insight[] {
  const insights: Insight[] = [];

  // Use active calories as training load proxy (available from both sources)
  const recent28 = ctx.getRecent("activity", 28) as { active_calories?: number; exercise_minutes?: number; date: string }[];
  if (recent28.length < 14) return insights; // Need at least 2 weeks

  const loadValues = recent28.map((r) => r.active_calories || 0);

  // Acute load: last 7 days
  const acute7 = loadValues.slice(0, Math.min(7, loadValues.length));
  const acuteAvg = acute7.reduce((s, v) => s + v, 0) / 7;

  // Chronic load: last 28 days
  const chronicAvg = loadValues.reduce((s, v) => s + v, 0) / 28;

  // ACWR: Acute:Chronic Workload Ratio (Hulin et al., 2016)
  if (chronicAvg > 0) {
    const acwr = acuteAvg / chronicAvg;

    if (acwr > 1.5) {
      insights.push({
        date,
        category: "training",
        severity: "alert",
        title: `High injury risk — ACWR ${acwr.toFixed(2)}`,
        body: `Your acute:chronic workload ratio is ${acwr.toFixed(2)}. Research (Hulin et al., BJSM 2016) shows ACWR >1.5 significantly increases injury risk. You've ramped up training too quickly. Reduce volume by 20-30% this week.`,
        metricRefs: ["activity.active_calories"],
        evidence: { acwr, acute_avg: acuteAvg, chronic_avg: chronicAvg },
      });
    } else if (acwr > 1.3) {
      insights.push({
        date,
        category: "training",
        severity: "warning",
        title: `Elevated training load — ACWR ${acwr.toFixed(2)}`,
        body: `ACWR of ${acwr.toFixed(2)} is in the caution zone (1.3-1.5). The sweet spot is 0.8-1.3 for optimal adaptation with minimal injury risk. Consider moderating intensity this week.`,
        metricRefs: ["activity.active_calories"],
        evidence: { acwr, acute_avg: acuteAvg, chronic_avg: chronicAvg },
      });
    } else if (acwr < 0.8 && acuteAvg > 0) {
      insights.push({
        date,
        category: "training",
        severity: "notice",
        title: `Training load decreasing — ACWR ${acwr.toFixed(2)}`,
        body: `Your recent training is ${((1 - acwr) * 100).toFixed(0)}% below your chronic baseline. While deload weeks are valuable, prolonged undertraining leads to deconditioning. If intentional, great. If not, consider gradually increasing activity.`,
        metricRefs: ["activity.active_calories"],
        evidence: { acwr, acute_avg: acuteAvg, chronic_avg: chronicAvg },
      });
    } else if (acwr >= 0.8 && acwr <= 1.3) {
      insights.push({
        date,
        category: "training",
        severity: "info",
        title: `Training load balanced — ACWR ${acwr.toFixed(2)}`,
        body: `Your acute:chronic workload ratio is in the optimal 0.8-1.3 range. This minimizes injury risk while promoting positive training adaptations.`,
        metricRefs: ["activity.active_calories"],
        evidence: { acwr, acute_avg: acuteAvg, chronic_avg: chronicAvg },
      });
    }
  }

  // Training monotony (Bannister, 1991)
  if (acute7.length === 7) {
    const weekMean = acute7.reduce((s, v) => s + v, 0) / 7;
    if (weekMean > 0) {
      const weekStdDev = Math.sqrt(
        acute7.reduce((s, v) => s + (v - weekMean) ** 2, 0) / 7
      );
      const monotony = weekMean / (weekStdDev || 1);
      const strain = weekMean * 7 * monotony;

      if (monotony > 2) {
        insights.push({
          date,
          category: "training",
          severity: "notice",
          title: "High training monotony",
          body: `Training monotony index is ${monotony.toFixed(1)}. You're doing very similar loads every day. Varying intensity (hard/easy days) reduces overtraining risk and improves adaptation. Try the 80/20 rule: 80% low intensity, 20% high intensity.`,
          metricRefs: ["activity.active_calories"],
          evidence: { monotony, strain, week_mean: weekMean, week_std: weekStdDev },
        });
      }
    }
  }

  return insights;
}

export const trainingLoadRules: InsightRule[] = [
  { category: "training", evaluate: evaluateTrainingLoad },
];
