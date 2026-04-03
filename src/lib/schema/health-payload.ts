import { z } from "zod";

export const SleepSchema = z.object({
  oura_sleep_score: z.number().int().min(0).max(100).optional(),
  total_sleep_seconds: z.number().int().optional(),
  deep_sleep_seconds: z.number().int().optional(),
  light_sleep_seconds: z.number().int().optional(),
  rem_sleep_seconds: z.number().int().optional(),
  awake_seconds: z.number().int().optional(),
  efficiency: z.number().min(0).max(100).optional(),
  latency_seconds: z.number().int().optional(),
  restlessness: z.number().optional(),
  bedtime_start: z.string().optional(),
  bedtime_end: z.string().optional(),
  breathing_rate: z.number().optional(),
  lowest_hr: z.number().int().optional(),
  avg_hr: z.number().optional(),
  avg_hrv_rmssd: z.number().optional(),
  skin_temp_deviation: z.number().optional(),
  ah_time_in_bed_seconds: z.number().int().optional(),
  ah_time_asleep_seconds: z.number().int().optional(),
  ah_awake_seconds: z.number().int().optional(),
  ah_rem_seconds: z.number().int().optional(),
  ah_core_seconds: z.number().int().optional(),
  ah_deep_seconds: z.number().int().optional(),
});

export const HeartSchema = z.object({
  resting_hr: z.number().int().optional(),
  lowest_rhr: z.number().int().optional(),
  avg_hrv_rmssd: z.number().optional(),
  ah_avg_hrv_sdnn: z.number().optional(),
  hrv_balance: z.number().optional(),
  vo2_max: z.number().optional(),
  walking_hr: z.number().optional(),
  blood_pressure_systolic: z.number().int().optional(),
  blood_pressure_diastolic: z.number().int().optional(),
  blood_glucose: z.number().optional(),
});

export const ActivitySchema = z.object({
  oura_activity_score: z.number().int().min(0).max(100).optional(),
  steps: z.number().int().optional(),
  distance_meters: z.number().optional(),
  flights_climbed: z.number().int().optional(),
  active_calories: z.number().int().optional(),
  total_calories: z.number().int().optional(),
  resting_calories: z.number().int().optional(),
  low_intensity_minutes: z.number().int().optional(),
  medium_intensity_minutes: z.number().int().optional(),
  high_intensity_minutes: z.number().int().optional(),
  inactive_minutes: z.number().int().optional(),
  met_minutes: z.number().optional(),
  stand_hours: z.number().int().optional(),
  exercise_minutes: z.number().int().optional(),
});

export const WorkoutSchema = z.object({
  workout_type: z.string(),
  start_time: z.string().optional(),
  end_time: z.string().optional(),
  duration_seconds: z.number().int().optional(),
  active_calories: z.number().int().optional(),
  total_calories: z.number().int().optional(),
  avg_hr: z.number().int().optional(),
  max_hr: z.number().int().optional(),
  distance_meters: z.number().optional(),
  intensity: z.enum(["low", "medium", "high"]).optional(),
  source: z.enum(["oura", "apple_health"]).optional(),
  notes: z.string().optional(),
});

export const BodySchema = z.object({
  weight_kg: z.number().optional(),
  bmi: z.number().optional(),
  body_fat_pct: z.number().optional(),
  lean_body_mass_kg: z.number().optional(),
  waist_circumference_cm: z.number().optional(),
  body_temp_celsius: z.number().optional(),
});

export const NutritionSchema = z.object({
  calories: z.number().int().optional(),
  protein_g: z.number().optional(),
  carbs_g: z.number().optional(),
  fat_g: z.number().optional(),
  fiber_g: z.number().optional(),
  sugar_g: z.number().optional(),
  sodium_mg: z.number().optional(),
  caffeine_mg: z.number().optional(),
  water_ml: z.number().optional(),
  vitamin_d_iu: z.number().optional(),
  vitamin_c_mg: z.number().optional(),
  iron_mg: z.number().optional(),
  calcium_mg: z.number().optional(),
  magnesium_mg: z.number().optional(),
  potassium_mg: z.number().optional(),
  omega3_mg: z.number().optional(),
  zinc_mg: z.number().optional(),
});

export const RespiratorySchema = z.object({
  avg_respiratory_rate: z.number().optional(),
  avg_spo2: z.number().optional(),
  spo2_variation: z.number().optional(),
  breathing_regularity: z.number().optional(),
});

export const StressSchema = z.object({
  oura_stress_level: z.number().optional(),
  stress_episodes: z.number().int().optional(),
  resilience_level: z.enum(["low", "moderate", "good", "excellent"]).optional(),
  mindfulness_minutes: z.number().int().optional(),
  state_of_mind: z.string().optional(),
});

export const OuraScoresSchema = z.object({
  readiness_score: z.number().int().optional(),
  readiness_temp_contrib: z.number().int().optional(),
  readiness_hrv_contrib: z.number().int().optional(),
  readiness_rhr_contrib: z.number().int().optional(),
  readiness_recovery_contrib: z.number().int().optional(),
  readiness_sleep_contrib: z.number().int().optional(),
  readiness_activity_contrib: z.number().int().optional(),
  sleep_score: z.number().int().optional(),
  activity_score: z.number().int().optional(),
});

export const MobilitySchema = z.object({
  walking_speed_kmh: z.number().optional(),
  step_length_cm: z.number().optional(),
  walking_asymmetry_pct: z.number().optional(),
  double_support_pct: z.number().optional(),
  walking_steadiness: z.enum(["ok", "low", "very_low"]).optional(),
});

export const HealthPayloadSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sleep: SleepSchema.optional(),
  heart: HeartSchema.optional(),
  activity: ActivitySchema.optional(),
  workouts: z.array(WorkoutSchema).optional(),
  body: BodySchema.optional(),
  nutrition: NutritionSchema.optional(),
  respiratory: RespiratorySchema.optional(),
  stress: StressSchema.optional(),
  oura_scores: OuraScoresSchema.optional(),
  mobility: MobilitySchema.optional(),
});

export type HealthPayload = z.infer<typeof HealthPayloadSchema>;

export const healthPayloadJsonSchema = z.toJSONSchema(HealthPayloadSchema, {
  target: "draft-2020-12",
});
