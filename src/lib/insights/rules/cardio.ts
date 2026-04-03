import type { Insight, InsightRule, InsightContext } from "../types";

function evaluateCardio(date: string, ctx: InsightContext): Insight[] {
  const insights: Insight[] = [];
  const heart = ctx.getCurrent("heart") as Record<string, number> | undefined;
  if (!heart) return insights;

  // VO2 Max assessment (ACSM classification)
  if (heart.vo2_max) {
    const vo2 = heart.vo2_max;
    let classification: string;
    // Simplified classification (male 20-39 range, adjust as needed)
    if (vo2 >= 52) classification = "Superior";
    else if (vo2 >= 47) classification = "Excellent";
    else if (vo2 >= 42) classification = "Good";
    else if (vo2 >= 37) classification = "Fair";
    else if (vo2 >= 30) classification = "Below Average";
    else classification = "Poor";

    insights.push({
      date,
      category: "cardio",
      severity: "info",
      title: `VO2 Max: ${vo2.toFixed(1)} mL/kg/min (${classification})`,
      body: `Cardiorespiratory fitness is one of the strongest predictors of all-cause mortality (Mandsager et al., JAMA 2018). Every 1 mL/kg/min increase in VO2 max is associated with ~9% reduction in cardiovascular mortality risk.`,
      metricRefs: ["heart.vo2_max"],
      evidence: { vo2_max: vo2, classification },
    });

    // VO2 Max trend
    const recent30 = ctx.getRecent("heart", 30) as { vo2_max?: number }[];
    const vo2Values = recent30
      .filter((r) => r.vo2_max)
      .map((r) => r.vo2_max!);
    if (vo2Values.length >= 5) {
      const oldest = vo2Values[vo2Values.length - 1];
      const newest = vo2Values[0];
      const change = newest - oldest;
      if (change > 1) {
        insights.push({
          date,
          category: "cardio",
          severity: "info",
          title: `VO2 Max trending up (+${change.toFixed(1)})`,
          body: `Your cardio fitness has improved over the past ${vo2Values.length} measurements. Keep up the aerobic training.`,
          metricRefs: ["heart.vo2_max"],
          evidence: { change, oldest, newest },
        });
      } else if (change < -1) {
        insights.push({
          date,
          category: "cardio",
          severity: "notice",
          title: `VO2 Max declining (${change.toFixed(1)})`,
          body: `Your cardio fitness has decreased. Consider adding more zone 2 aerobic training (conversational pace for 30-60 minutes, 3-4x/week) — this is the most efficient way to build aerobic base.`,
          metricRefs: ["heart.vo2_max"],
          evidence: { change, oldest, newest },
        });
      }
    }
  }

  // Resting heart rate trend
  const rhr = heart.resting_hr || heart.lowest_rhr;
  if (rhr) {
    const recent14 = ctx.getRecent("heart", 14) as { resting_hr?: number; lowest_rhr?: number }[];
    const rhrValues = recent14
      .map((r) => r.resting_hr || r.lowest_rhr)
      .filter((v): v is number => v !== undefined && v > 0);

    if (rhrValues.length >= 7) {
      const avg = rhrValues.reduce((s, v) => s + v, 0) / rhrValues.length;
      const deviation = rhr - avg;

      if (deviation > 5) {
        insights.push({
          date,
          category: "cardio",
          severity: "warning",
          title: `Resting HR elevated: ${rhr} bpm (+${deviation.toFixed(0)} from avg)`,
          body: `Your resting heart rate is notably above your recent average of ${avg.toFixed(0)} bpm. Acute elevations can signal illness onset, dehydration, overtraining, alcohol consumption, or high stress. Monitor closely over the next 24-48 hours.`,
          metricRefs: ["heart.resting_hr"],
          evidence: { rhr, avg_14d: avg, deviation },
        });
      } else if (deviation < -3 && rhrValues.length >= 14) {
        insights.push({
          date,
          category: "cardio",
          severity: "info",
          title: `Resting HR improving: ${rhr} bpm`,
          body: `Your resting HR is trending down from a 14-day average of ${avg.toFixed(0)} bpm. A declining RHR indicates improving cardiovascular fitness and parasympathetic tone.`,
          metricRefs: ["heart.resting_hr"],
          evidence: { rhr, avg_14d: avg },
        });
      }
    }
  }

  return insights;
}

export const cardioRules: InsightRule[] = [
  { category: "cardio", evaluate: evaluateCardio },
];
