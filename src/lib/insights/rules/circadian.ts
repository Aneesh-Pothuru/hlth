import type { Insight, InsightRule, InsightContext } from "../types";

function evaluateCircadian(date: string, ctx: InsightContext): Insight[] {
  const insights: Insight[] = [];

  const recent14 = ctx.getRecent("sleep", 14) as {
    bedtime_start?: string;
    bedtime_end?: string;
    date: string;
  }[];

  // Need bedtime data
  const bedtimes = recent14
    .filter((r) => r.bedtime_start)
    .map((r) => {
      const d = new Date(r.bedtime_start!);
      // Convert to minutes past midnight (handling day boundary)
      let mins = d.getHours() * 60 + d.getMinutes();
      if (mins > 720) mins -= 1440; // Treat times after noon as "previous day evening"
      return mins;
    });

  const wakeTimes = recent14
    .filter((r) => r.bedtime_end)
    .map((r) => {
      const d = new Date(r.bedtime_end!);
      return d.getHours() * 60 + d.getMinutes();
    });

  if (bedtimes.length < 5) return insights;

  // Calculate standard deviation of bedtimes
  const avgBedtime = bedtimes.reduce((s, v) => s + v, 0) / bedtimes.length;
  const bedtimeStdDev = Math.sqrt(
    bedtimes.reduce((s, v) => s + (v - avgBedtime) ** 2, 0) / bedtimes.length
  );

  // Social jet lag: >60 min std dev in bed/wake times
  if (bedtimeStdDev > 60) {
    insights.push({
      date,
      category: "circadian",
      severity: "warning",
      title: "Significant sleep schedule variability",
      body: `Your bedtime varies by ±${bedtimeStdDev.toFixed(0)} minutes over the past ${bedtimes.length} nights. Research on "social jet lag" (Wittmann et al., 2006) shows >60 min variability is associated with metabolic dysfunction, weight gain, and cardiovascular risk. Try to keep bedtime within a 30-minute window.`,
      metricRefs: ["sleep.bedtime_start"],
      evidence: { bedtime_std_dev_min: bedtimeStdDev, days: bedtimes.length },
    });
  } else if (bedtimeStdDev > 30) {
    insights.push({
      date,
      category: "circadian",
      severity: "notice",
      title: "Moderate bedtime variability",
      body: `Bedtime varies by ±${bedtimeStdDev.toFixed(0)} minutes. Aim for <30 minutes variation for optimal circadian alignment. Consistent sleep-wake timing is one of the most impactful sleep hygiene practices.`,
      metricRefs: ["sleep.bedtime_start"],
      evidence: { bedtime_std_dev_min: bedtimeStdDev },
    });
  } else {
    insights.push({
      date,
      category: "circadian",
      severity: "info",
      title: "Consistent sleep schedule",
      body: `Bedtime variability is only ±${bedtimeStdDev.toFixed(0)} minutes — excellent circadian rhythm consistency. This supports stable melatonin production, deep sleep quality, and daytime alertness.`,
      metricRefs: ["sleep.bedtime_start"],
      evidence: { bedtime_std_dev_min: bedtimeStdDev },
    });
  }

  // Wake time consistency
  if (wakeTimes.length >= 5) {
    const avgWake = wakeTimes.reduce((s, v) => s + v, 0) / wakeTimes.length;
    const wakeStdDev = Math.sqrt(
      wakeTimes.reduce((s, v) => s + (v - avgWake) ** 2, 0) / wakeTimes.length
    );

    if (wakeStdDev > 60) {
      insights.push({
        date,
        category: "circadian",
        severity: "notice",
        title: "Inconsistent wake time",
        body: `Wake time varies by ±${wakeStdDev.toFixed(0)} minutes. A consistent wake time is often considered even more important than a consistent bedtime for circadian entrainment. Try to wake within 30 minutes of the same time every day, even on weekends.`,
        metricRefs: ["sleep.bedtime_end"],
        evidence: { wake_std_dev_min: wakeStdDev },
      });
    }
  }

  return insights;
}

export const circadianRules: InsightRule[] = [
  { category: "circadian", evaluate: evaluateCircadian },
];
