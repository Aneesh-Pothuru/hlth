export type Severity = "info" | "notice" | "warning" | "alert";
export type InsightCategory =
  | "sleep"
  | "hrv"
  | "recovery"
  | "training"
  | "cardio"
  | "body"
  | "nutrition"
  | "circadian"
  | "stress";

export interface Insight {
  date: string;
  category: InsightCategory;
  severity: Severity;
  title: string;
  body: string;
  metricRefs: string[];
  evidence: Record<string, unknown>;
}

export interface InsightRule {
  category: InsightCategory;
  evaluate(date: string, ctx: InsightContext): Insight[];
}

export interface InsightContext {
  getRecent: (table: string, days: number) => Record<string, unknown>[];
  getCurrent: (table: string) => Record<string, unknown> | undefined;
}
