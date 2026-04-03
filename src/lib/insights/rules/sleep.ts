import type { Insight, InsightRule, InsightContext } from "../types";

function evaluateSleep(date: string, ctx: InsightContext): Insight[] {
  const insights: Insight[] = [];
  const current = ctx.getCurrent("sleep");
  if (!current) return insights;

  const totalSec = (current.total_sleep_seconds as number) || 0;
  const totalHrs = totalSec / 3600;

  // NSF guideline: adults need 7-9 hours
  if (totalHrs > 0 && totalHrs < 7) {
    insights.push({
      date,
      category: "sleep",
      severity: totalHrs < 6 ? "warning" : "notice",
      title: "Below recommended sleep duration",
      body: `You slept ${totalHrs.toFixed(1)}h. The National Sleep Foundation recommends 7-9 hours for adults. Chronic short sleep is associated with increased cardiovascular risk, impaired glucose metabolism, and reduced cognitive performance.`,
      metricRefs: ["sleep.total_sleep_seconds"],
      evidence: { total_hours: totalHrs, threshold: 7 },
    });
  } else if (totalHrs > 9) {
    insights.push({
      date,
      category: "sleep",
      severity: "notice",
      title: "Unusually long sleep duration",
      body: `You slept ${totalHrs.toFixed(1)}h. While occasional long sleep is normal (recovery), consistently exceeding 9 hours may indicate underlying fatigue, illness, or depression.`,
      metricRefs: ["sleep.total_sleep_seconds"],
      evidence: { total_hours: totalHrs },
    });
  } else if (totalHrs >= 7) {
    insights.push({
      date,
      category: "sleep",
      severity: "info",
      title: "Sleep duration on target",
      body: `${totalHrs.toFixed(1)}h of sleep — within the recommended 7-9 hour window.`,
      metricRefs: ["sleep.total_sleep_seconds"],
      evidence: { total_hours: totalHrs },
    });
  }

  // Sleep efficiency: AASM threshold is 85%
  const efficiency = current.efficiency as number | undefined;
  if (efficiency !== undefined) {
    if (efficiency < 85) {
      insights.push({
        date,
        category: "sleep",
        severity: efficiency < 75 ? "warning" : "notice",
        title: "Low sleep efficiency",
        body: `Sleep efficiency was ${efficiency.toFixed(0)}%. The AASM clinical threshold for good sleep efficiency is ≥85%. Consider consistent sleep/wake times, limiting screen time before bed, and keeping your bedroom cool (65-68°F / 18-20°C).`,
        metricRefs: ["sleep.efficiency"],
        evidence: { efficiency, threshold: 85 },
      });
    } else {
      insights.push({
        date,
        category: "sleep",
        severity: "info",
        title: `Sleep efficiency ${efficiency.toFixed(0)}%`,
        body: `Excellent — above the 85% clinical threshold.`,
        metricRefs: ["sleep.efficiency"],
        evidence: { efficiency },
      });
    }
  }

  // Sleep architecture: REM 20-25%, Deep 15-20%
  if (totalSec > 0) {
    const remSec = (current.rem_sleep_seconds as number) || 0;
    const deepSec = (current.deep_sleep_seconds as number) || 0;
    const remPct = (remSec / totalSec) * 100;
    const deepPct = (deepSec / totalSec) * 100;

    if (remSec > 0 && remPct < 15) {
      insights.push({
        date,
        category: "sleep",
        severity: "notice",
        title: "Low REM sleep proportion",
        body: `REM was ${remPct.toFixed(0)}% of total sleep (${(remSec / 60).toFixed(0)}min). Target is 20-25%. REM is critical for memory consolidation, emotional regulation, and learning. Alcohol, cannabis, and certain medications can suppress REM.`,
        metricRefs: ["sleep.rem_sleep_seconds"],
        evidence: { rem_pct: remPct, rem_minutes: remSec / 60 },
      });
    }

    if (deepSec > 0 && deepPct < 10) {
      insights.push({
        date,
        category: "sleep",
        severity: "notice",
        title: "Low deep sleep proportion",
        body: `Deep sleep was ${deepPct.toFixed(0)}% of total (${(deepSec / 60).toFixed(0)}min). Target is 15-20%. Deep sleep is essential for physical recovery, immune function, and growth hormone release. Intense exercise earlier in the day and avoiding alcohol can help.`,
        metricRefs: ["sleep.deep_sleep_seconds"],
        evidence: { deep_pct: deepPct, deep_minutes: deepSec / 60 },
      });
    }
  }

  // Sleep latency
  const latency = current.latency_seconds as number | undefined;
  if (latency !== undefined) {
    const latMin = latency / 60;
    if (latMin > 20) {
      insights.push({
        date,
        category: "sleep",
        severity: "notice",
        title: "Elevated sleep latency",
        body: `Took ${latMin.toFixed(0)} minutes to fall asleep. >20min may indicate hyperarousal, caffeine, or anxiety. Consider a wind-down routine 30-60 minutes before bed.`,
        metricRefs: ["sleep.latency_seconds"],
        evidence: { latency_minutes: latMin },
      });
    } else if (latMin < 5 && totalHrs > 0) {
      insights.push({
        date,
        category: "sleep",
        severity: "notice",
        title: "Very rapid sleep onset",
        body: `Fell asleep in under 5 minutes. While this may seem good, it can indicate significant sleep debt. Healthy latency is 10-20 minutes.`,
        metricRefs: ["sleep.latency_seconds"],
        evidence: { latency_minutes: latMin },
      });
    }
  }

  // 7-day sleep trend
  const recent = ctx.getRecent("sleep", 7) as { total_sleep_seconds?: number }[];
  if (recent.length >= 5) {
    const avgHrs =
      recent.reduce((s, r) => s + ((r.total_sleep_seconds || 0) / 3600), 0) /
      recent.length;
    if (avgHrs < 7) {
      insights.push({
        date,
        category: "sleep",
        severity: "warning",
        title: "Chronic sleep deficit detected",
        body: `Your 7-day average is ${avgHrs.toFixed(1)}h/night. Accumulated sleep debt impairs reaction time, decision-making, and immune function. Prioritize getting to bed 30 minutes earlier.`,
        metricRefs: ["sleep.total_sleep_seconds"],
        evidence: { avg_7d_hours: avgHrs, days: recent.length },
      });
    }
  }

  return insights;
}

export const sleepRules: InsightRule[] = [
  { category: "sleep", evaluate: evaluateSleep },
];
