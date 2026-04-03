import type { Insight, InsightRule, InsightContext } from "../types";

function evaluateStress(date: string, ctx: InsightContext): Insight[] {
  const insights: Insight[] = [];
  const current = ctx.getCurrent("stress") as Record<string, unknown> | undefined;

  // Stress-recovery balance
  if (current?.oura_stress_level !== undefined) {
    const stressLevel = current.oura_stress_level as number;
    const mindfulness = (current.mindfulness_minutes as number) || 0;
    const resilience = current.resilience_level as string | undefined;

    // Get sleep quality for cross-referencing
    const sleep = ctx.getCurrent("sleep") as { efficiency?: number; total_sleep_seconds?: number } | undefined;
    const heart = ctx.getCurrent("heart") as { avg_hrv_rmssd?: number } | undefined;

    // Compounding stress signals
    const stressSignals: string[] = [];
    if (stressLevel > 70) stressSignals.push("high daytime stress");
    if (sleep?.efficiency && sleep.efficiency < 80) stressSignals.push("poor sleep efficiency");
    if (sleep?.total_sleep_seconds && sleep.total_sleep_seconds < 6 * 3600) stressSignals.push("insufficient sleep");

    if (stressSignals.length >= 2) {
      insights.push({
        date,
        category: "stress",
        severity: "alert",
        title: "Compounding stress-recovery signals",
        body: `Multiple warning signs: ${stressSignals.join(", ")}. When stress, poor sleep, and low recovery co-occur, the effect is multiplicative — not additive. This pattern significantly impairs immune function, cognitive performance, and mood. Immediate action: prioritize sleep, reduce stimulants, consider canceling high-intensity training.`,
        metricRefs: ["stress.oura_stress_level", "sleep.efficiency"],
        evidence: { stress_level: stressLevel, signals: stressSignals },
      });
    } else if (stressLevel > 70) {
      insights.push({
        date,
        category: "stress",
        severity: "warning",
        title: "Elevated stress detected",
        body: `Oura stress level: ${stressLevel}. Chronic elevated stress increases cortisol, which impairs sleep quality, promotes visceral fat storage, and suppresses immune function. Consider stress-reduction techniques: breathing exercises, walking in nature, or meditation.`,
        metricRefs: ["stress.oura_stress_level"],
        evidence: { stress_level: stressLevel },
      });
    }

    // Mindfulness-to-stress ratio
    if (stressLevel > 50 && mindfulness === 0) {
      insights.push({
        date,
        category: "stress",
        severity: "notice",
        title: "No active recovery despite stress",
        body: `Moderate-to-high stress detected but no mindfulness or meditation logged. Even 10 minutes of focused breathing can activate the parasympathetic nervous system and lower cortisol. Research (Goyal et al., JAMA 2014) shows mindfulness meditation reduces anxiety, depression, and pain.`,
        metricRefs: ["stress.oura_stress_level", "stress.mindfulness_minutes"],
        evidence: { stress_level: stressLevel, mindfulness_minutes: mindfulness },
      });
    } else if (mindfulness >= 15) {
      insights.push({
        date,
        category: "stress",
        severity: "info",
        title: `${mindfulness} min mindfulness logged`,
        body: `Great active recovery practice. Regular mindfulness practice is associated with lower baseline cortisol, improved HRV, and better emotional regulation.`,
        metricRefs: ["stress.mindfulness_minutes"],
        evidence: { mindfulness_minutes: mindfulness },
      });
    }

    // Resilience tracking
    if (resilience) {
      const resilienceMap: Record<string, string> = {
        excellent: "Your body handles stress exceptionally well, with rapid physiological recovery.",
        good: "Solid stress resilience. Your body recovers well from daily stressors.",
        moderate: "Average stress resilience. Focus on sleep quality and regular exercise to improve.",
        low: "Low stress resilience. Your body is struggling to recover from daily demands. Prioritize rest, sleep consistency, and reduce stressors where possible.",
      };
      insights.push({
        date,
        category: "stress",
        severity: resilience === "low" ? "warning" : "info",
        title: `Stress resilience: ${resilience}`,
        body: resilienceMap[resilience] || `Resilience level: ${resilience}.`,
        metricRefs: ["stress.resilience_level"],
        evidence: { resilience_level: resilience },
      });
    }
  }

  // 7-day stress trend
  const recent7 = ctx.getRecent("stress", 7) as { oura_stress_level?: number }[];
  const stressValues = recent7
    .filter((r) => r.oura_stress_level !== undefined)
    .map((r) => r.oura_stress_level!);

  if (stressValues.length >= 5) {
    const avg = stressValues.reduce((s, v) => s + v, 0) / stressValues.length;
    if (avg > 60) {
      insights.push({
        date,
        category: "stress",
        severity: "warning",
        title: `Sustained high stress (7-day avg: ${avg.toFixed(0)})`,
        body: `Your average stress level over the past ${stressValues.length} days is elevated. Chronic stress exposure leads to HPA axis dysregulation, impaired sleep architecture, and increased inflammation. Consider identifying and addressing root causes.`,
        metricRefs: ["stress.oura_stress_level"],
        evidence: { avg_7d: avg, days: stressValues.length },
      });
    }
  }

  return insights;
}

export const stressRules: InsightRule[] = [
  { category: "stress", evaluate: evaluateStress },
];
