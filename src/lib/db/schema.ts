import type Database from "better-sqlite3";

export function createTables(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS daily_record (
      date TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS sleep (
      date TEXT PRIMARY KEY REFERENCES daily_record(date),
      oura_sleep_score INTEGER,
      total_sleep_seconds INTEGER,
      deep_sleep_seconds INTEGER,
      light_sleep_seconds INTEGER,
      rem_sleep_seconds INTEGER,
      awake_seconds INTEGER,
      efficiency REAL,
      latency_seconds INTEGER,
      restlessness REAL,
      bedtime_start TEXT,
      bedtime_end TEXT,
      breathing_rate REAL,
      lowest_hr INTEGER,
      avg_hr REAL,
      avg_hrv_rmssd REAL,
      skin_temp_deviation REAL,
      ah_time_in_bed_seconds INTEGER,
      ah_time_asleep_seconds INTEGER,
      ah_awake_seconds INTEGER,
      ah_rem_seconds INTEGER,
      ah_core_seconds INTEGER,
      ah_deep_seconds INTEGER
    );

    CREATE TABLE IF NOT EXISTS heart (
      date TEXT PRIMARY KEY REFERENCES daily_record(date),
      resting_hr INTEGER,
      lowest_rhr INTEGER,
      avg_hrv_rmssd REAL,
      ah_avg_hrv_sdnn REAL,
      hrv_balance REAL,
      vo2_max REAL,
      walking_hr REAL,
      blood_pressure_systolic INTEGER,
      blood_pressure_diastolic INTEGER,
      blood_glucose REAL
    );

    CREATE TABLE IF NOT EXISTS activity (
      date TEXT PRIMARY KEY REFERENCES daily_record(date),
      oura_activity_score INTEGER,
      steps INTEGER,
      distance_meters REAL,
      flights_climbed INTEGER,
      active_calories INTEGER,
      total_calories INTEGER,
      resting_calories INTEGER,
      low_intensity_minutes INTEGER,
      medium_intensity_minutes INTEGER,
      high_intensity_minutes INTEGER,
      inactive_minutes INTEGER,
      met_minutes REAL,
      stand_hours INTEGER,
      exercise_minutes INTEGER
    );

    CREATE TABLE IF NOT EXISTS workout (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL REFERENCES daily_record(date),
      workout_type TEXT NOT NULL,
      start_time TEXT,
      end_time TEXT,
      duration_seconds INTEGER,
      active_calories INTEGER,
      total_calories INTEGER,
      avg_hr INTEGER,
      max_hr INTEGER,
      distance_meters REAL,
      intensity TEXT,
      source TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS body (
      date TEXT PRIMARY KEY REFERENCES daily_record(date),
      weight_kg REAL,
      bmi REAL,
      body_fat_pct REAL,
      lean_body_mass_kg REAL,
      waist_circumference_cm REAL,
      body_temp_celsius REAL
    );

    CREATE TABLE IF NOT EXISTS nutrition (
      date TEXT PRIMARY KEY REFERENCES daily_record(date),
      calories INTEGER,
      protein_g REAL,
      carbs_g REAL,
      fat_g REAL,
      fiber_g REAL,
      sugar_g REAL,
      sodium_mg REAL,
      caffeine_mg REAL,
      water_ml REAL,
      vitamin_d_iu REAL,
      vitamin_c_mg REAL,
      iron_mg REAL,
      calcium_mg REAL,
      magnesium_mg REAL,
      potassium_mg REAL,
      omega3_mg REAL,
      zinc_mg REAL
    );

    CREATE TABLE IF NOT EXISTS respiratory (
      date TEXT PRIMARY KEY REFERENCES daily_record(date),
      avg_respiratory_rate REAL,
      avg_spo2 REAL,
      spo2_variation REAL,
      breathing_regularity REAL
    );

    CREATE TABLE IF NOT EXISTS stress (
      date TEXT PRIMARY KEY REFERENCES daily_record(date),
      oura_stress_level REAL,
      stress_episodes INTEGER,
      resilience_level TEXT,
      mindfulness_minutes INTEGER,
      state_of_mind TEXT
    );

    CREATE TABLE IF NOT EXISTS oura_scores (
      date TEXT PRIMARY KEY REFERENCES daily_record(date),
      readiness_score INTEGER,
      readiness_temp_contrib INTEGER,
      readiness_hrv_contrib INTEGER,
      readiness_rhr_contrib INTEGER,
      readiness_recovery_contrib INTEGER,
      readiness_sleep_contrib INTEGER,
      readiness_activity_contrib INTEGER,
      sleep_score INTEGER,
      activity_score INTEGER
    );

    CREATE TABLE IF NOT EXISTS mobility (
      date TEXT PRIMARY KEY REFERENCES daily_record(date),
      walking_speed_kmh REAL,
      step_length_cm REAL,
      walking_asymmetry_pct REAL,
      double_support_pct REAL,
      walking_steadiness TEXT
    );

    CREATE TABLE IF NOT EXISTS insight (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      generated_at TEXT NOT NULL DEFAULT (datetime('now')),
      category TEXT NOT NULL,
      severity TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      metric_refs TEXT,
      evidence TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_insight_date ON insight(date);
    CREATE INDEX IF NOT EXISTS idx_insight_category ON insight(category);
    CREATE INDEX IF NOT EXISTS idx_workout_date ON workout(date);
  `);
}
