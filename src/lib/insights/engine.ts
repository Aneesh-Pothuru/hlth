import { getRecentData, getMetricsForDate, saveInsights } from "../db/queries";
import { getDb } from "../db/connection";
import type { Insight, InsightContext } from "./types";
import { sleepRules } from "./rules/sleep";
import { hrvRules } from "./rules/hrv";
import { recoveryRules } from "./rules/recovery";
import { trainingLoadRules } from "./rules/training-load";
import { cardioRules } from "./rules/cardio";
import { bodyRules } from "./rules/body";
import { nutritionRules } from "./rules/nutrition";
import { circadianRules } from "./rules/circadian";
import { stressRules } from "./rules/stress";

const allRules = [
  ...sleepRules,
  ...hrvRules,
  ...recoveryRules,
  ...trainingLoadRules,
  ...cardioRules,
  ...bodyRules,
  ...nutritionRules,
  ...circadianRules,
  ...stressRules,
];

export function generateInsights(date: string): Insight[] {
  const ctx: InsightContext = {
    getRecent: (table: string, days: number) =>
      getRecentData(table, days, date) as Record<string, unknown>[],
    getCurrent: (table: string) => {
      const metrics = getMetricsForDate(date);
      return metrics[table as keyof typeof metrics] as
        | Record<string, unknown>
        | undefined;
    },
  };

  const insights: Insight[] = [];
  for (const rule of allRules) {
    try {
      const result = rule.evaluate(date, ctx);
      insights.push(...result);
    } catch {
      // Skip rule if it fails (missing data, etc.)
    }
  }

  // Clear old insights for this date before saving new ones
  const db = getDb();
  db.prepare("DELETE FROM insight WHERE date = ?").run(date);
  if (insights.length > 0) {
    saveInsights(insights);
  }

  return insights;
}
