import type Database from "better-sqlite3";
import { getDb } from "./connection";
import type { HealthPayload } from "../schema/health-payload";
import type { Insight } from "../insights/types";

function upsertTable(
  db: Database.Database,
  table: string,
  data: Record<string, unknown>,
  keyCol = "date"
) {
  const keys = Object.keys(data);
  const cols = keys.join(", ");
  const placeholders = keys.map(() => "?").join(", ");
  const updates = keys
    .filter((k) => k !== keyCol)
    .map((k) => `${k} = excluded.${k}`)
    .join(", ");

  const sql = `INSERT INTO ${table} (${cols}) VALUES (${placeholders})
    ON CONFLICT(${keyCol}) DO UPDATE SET ${updates}`;
  db.prepare(sql).run(...keys.map((k) => data[k] ?? null));
}

export function ingestPayload(payload: HealthPayload) {
  const db = getDb();
  const { date } = payload;

  const tx = db.transaction(() => {
    // Ensure daily_record exists
    db.prepare(
      `INSERT INTO daily_record (date) VALUES (?)
       ON CONFLICT(date) DO UPDATE SET updated_at = datetime('now')`
    ).run(date);

    if (payload.sleep) {
      upsertTable(db, "sleep", { date, ...payload.sleep });
    }
    if (payload.heart) {
      upsertTable(db, "heart", { date, ...payload.heart });
    }
    if (payload.activity) {
      upsertTable(db, "activity", { date, ...payload.activity });
    }
    if (payload.workouts?.length) {
      // Delete existing workouts for this date, then re-insert
      db.prepare("DELETE FROM workout WHERE date = ?").run(date);
      for (const w of payload.workouts) {
        const data = { date, ...w };
        const keys = Object.keys(data);
        const cols = keys.join(", ");
        const placeholders = keys.map(() => "?").join(", ");
        db.prepare(`INSERT INTO workout (${cols}) VALUES (${placeholders})`).run(
          ...keys.map((k) => data[k as keyof typeof data] ?? null)
        );
      }
    }
    if (payload.body) {
      upsertTable(db, "body", { date, ...payload.body });
    }
    if (payload.nutrition) {
      upsertTable(db, "nutrition", { date, ...payload.nutrition });
    }
    if (payload.respiratory) {
      upsertTable(db, "respiratory", { date, ...payload.respiratory });
    }
    if (payload.stress) {
      upsertTable(db, "stress", { date, ...payload.stress });
    }
    if (payload.oura_scores) {
      upsertTable(db, "oura_scores", { date, ...payload.oura_scores });
    }
    if (payload.mobility) {
      upsertTable(db, "mobility", { date, ...payload.mobility });
    }
  });

  tx();
}

export function getMetricsForDate(date: string) {
  const db = getDb();
  return {
    daily: db.prepare("SELECT * FROM daily_record WHERE date = ?").get(date),
    sleep: db.prepare("SELECT * FROM sleep WHERE date = ?").get(date),
    heart: db.prepare("SELECT * FROM heart WHERE date = ?").get(date),
    activity: db.prepare("SELECT * FROM activity WHERE date = ?").get(date),
    workouts: db.prepare("SELECT * FROM workout WHERE date = ?").all(date),
    body: db.prepare("SELECT * FROM body WHERE date = ?").get(date),
    nutrition: db.prepare("SELECT * FROM nutrition WHERE date = ?").get(date),
    respiratory: db.prepare("SELECT * FROM respiratory WHERE date = ?").get(date),
    stress: db.prepare("SELECT * FROM stress WHERE date = ?").get(date),
    oura_scores: db.prepare("SELECT * FROM oura_scores WHERE date = ?").get(date),
    mobility: db.prepare("SELECT * FROM mobility WHERE date = ?").get(date),
  };
}

export function getMetricsForRange(start: string, end: string) {
  const db = getDb();
  const range = [start, end];
  return {
    daily: db.prepare("SELECT * FROM daily_record WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    sleep: db.prepare("SELECT * FROM sleep WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    heart: db.prepare("SELECT * FROM heart WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    activity: db.prepare("SELECT * FROM activity WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    workouts: db.prepare("SELECT * FROM workout WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    body: db.prepare("SELECT * FROM body WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    nutrition: db.prepare("SELECT * FROM nutrition WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    respiratory: db.prepare("SELECT * FROM respiratory WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    stress: db.prepare("SELECT * FROM stress WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    oura_scores: db.prepare("SELECT * FROM oura_scores WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
    mobility: db.prepare("SELECT * FROM mobility WHERE date BETWEEN ? AND ? ORDER BY date").all(...range),
  };
}

export function getRecentData(table: string, days: number, beforeDate: string) {
  const db = getDb();
  return db
    .prepare(
      `SELECT * FROM ${table} WHERE date <= ? ORDER BY date DESC LIMIT ?`
    )
    .all(beforeDate, days);
}

export function saveInsights(insights: Insight[]) {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT INTO insight (date, category, severity, title, body, metric_refs, evidence)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const tx = db.transaction(() => {
    for (const i of insights) {
      stmt.run(
        i.date,
        i.category,
        i.severity,
        i.title,
        i.body,
        JSON.stringify(i.metricRefs),
        JSON.stringify(i.evidence)
      );
    }
  });
  tx();
}

export function getInsightsForDate(date: string) {
  const db = getDb();
  return db
    .prepare("SELECT * FROM insight WHERE date = ? ORDER BY severity DESC, generated_at DESC")
    .all(date);
}

export function getInsightsForRange(start: string, end: string) {
  const db = getDb();
  return db
    .prepare(
      "SELECT * FROM insight WHERE date BETWEEN ? AND ? ORDER BY date DESC, severity DESC"
    )
    .all(start, end);
}

export function getLatestDate(): string | null {
  const db = getDb();
  const row = db
    .prepare("SELECT date FROM daily_record ORDER BY date DESC LIMIT 1")
    .get() as { date: string } | undefined;
  return row?.date ?? null;
}

export function getAllDates(): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT date FROM daily_record ORDER BY date DESC")
    .all() as { date: string }[];
  return rows.map((r) => r.date);
}
