# HLTH: Apple Health Data Fetch Prompt

Use this prompt with Claude to parse your Apple Health data and submit it to the HLTH application.

---

## Instructions for Claude

I need you to help me collect my Apple Health data and format it for my HLTH health tracking app. The data can come from:
1. **Apple Health Export** (Settings > Health > Export All Health Data — produces an XML file)
2. **Screenshot/summary** of Apple Health data for a specific date
3. **Manual reading** from the Health app sections

### Step 1: Collect These Metrics for **[DATE]**

From **Activity**:
- Steps (count)
- Walking + Running Distance (convert to meters)
- Flights Climbed (count)
- Active Energy Burned (kcal)
- Resting Energy Burned (kcal)
- Stand Hours (count)
- Exercise Minutes (count)

From **Heart**:
- Resting Heart Rate (bpm)
- Heart Rate Variability / HRV SDNN (ms)
- VO2 Max / Cardio Fitness (mL/kg/min)
- Walking Average Heart Rate (bpm)

From **Sleep** (Apple Watch):
- Time in Bed (convert to seconds)
- Time Asleep (convert to seconds)
- Awake Time (convert to seconds)
- REM Sleep (convert to seconds)
- Core Sleep (convert to seconds)
- Deep Sleep (convert to seconds)

From **Body Measurements**:
- Weight (kg — convert from lbs if needed: lbs × 0.4536)
- BMI
- Body Fat Percentage (%)
- Lean Body Mass (kg)
- Waist Circumference (cm)

From **Nutrition** (if tracked via MyFitnessPal, Cronometer, etc.):
- Dietary Energy / Calories (kcal)
- Protein (g)
- Carbohydrates (g)
- Total Fat (g)
- Fiber (g)
- Sugar (g)
- Sodium (mg)
- Caffeine (mg)
- Water (mL)
- Vitamin D (IU)
- Vitamin C (mg)
- Iron (mg)
- Calcium (mg)
- Magnesium (mg)
- Potassium (mg)
- Omega-3 Fatty Acids (mg)
- Zinc (mg)

From **Respiratory**:
- Respiratory Rate (breaths/min)
- Blood Oxygen / SpO2 (%)

From **Vitals**:
- Blood Pressure — Systolic (mmHg)
- Blood Pressure — Diastolic (mmHg)
- Blood Glucose (mg/dL)
- Wrist Temperature (°C)

From **Mobility**:
- Walking Speed (km/h)
- Step Length (cm)
- Walking Asymmetry (%)
- Double Support Time (%)
- Walking Steadiness ("ok", "low", or "very_low")

From **Mindfulness**:
- Mindfulness Minutes
- State of Mind (description)

From **Workouts** (if any):
For each workout:
- Workout Type (e.g., "running", "cycling", "yoga", "strength_training", "swimming", "hiit")
- Start Time (ISO 8601)
- End Time (ISO 8601)
- Duration (seconds)
- Active Calories (kcal)
- Total Calories (kcal)
- Average Heart Rate (bpm)
- Max Heart Rate (bpm)
- Distance (meters, if applicable)

### Step 2: Format as JSON

```json
{
  "date": "YYYY-MM-DD",
  "sleep": {
    "ah_time_in_bed_seconds": 30000,
    "ah_time_asleep_seconds": 27000,
    "ah_awake_seconds": 3000,
    "ah_rem_seconds": 6300,
    "ah_core_seconds": 13500,
    "ah_deep_seconds": 7200
  },
  "heart": {
    "resting_hr": 54,
    "ah_avg_hrv_sdnn": 52,
    "vo2_max": 42.1,
    "walking_hr": 82,
    "blood_pressure_systolic": 118,
    "blood_pressure_diastolic": 72,
    "blood_glucose": 95
  },
  "activity": {
    "steps": 9200,
    "distance_meters": 7100,
    "flights_climbed": 12,
    "active_calories": 520,
    "total_calories": 2650,
    "resting_calories": 2130,
    "stand_hours": 10,
    "exercise_minutes": 45
  },
  "workouts": [
    {
      "workout_type": "strength_training",
      "start_time": "2026-04-03T17:00:00",
      "end_time": "2026-04-03T18:00:00",
      "duration_seconds": 3600,
      "active_calories": 320,
      "total_calories": 380,
      "avg_hr": 128,
      "max_hr": 155,
      "source": "apple_health"
    }
  ],
  "body": {
    "weight_kg": 75.2,
    "bmi": 23.5,
    "body_fat_pct": 15.3,
    "lean_body_mass_kg": 63.7,
    "body_temp_celsius": 36.8
  },
  "nutrition": {
    "calories": 2200,
    "protein_g": 150,
    "carbs_g": 220,
    "fat_g": 73,
    "fiber_g": 28,
    "sugar_g": 45,
    "sodium_mg": 2100,
    "caffeine_mg": 200,
    "water_ml": 2800,
    "vitamin_d_iu": 800,
    "vitamin_c_mg": 90,
    "iron_mg": 12,
    "calcium_mg": 950,
    "magnesium_mg": 350,
    "potassium_mg": 3200,
    "omega3_mg": 1500,
    "zinc_mg": 11
  },
  "respiratory": {
    "avg_respiratory_rate": 14.5,
    "avg_spo2": 97.8
  },
  "stress": {
    "mindfulness_minutes": 15,
    "state_of_mind": "calm"
  },
  "mobility": {
    "walking_speed_kmh": 5.4,
    "step_length_cm": 72,
    "walking_asymmetry_pct": 5.2,
    "double_support_pct": 28.1,
    "walking_steadiness": "ok"
  }
}
```

### Step 3: Submit to HLTH

POST the JSON to: `http://localhost:3000/api/ingest`

```bash
curl -X POST http://localhost:3000/api/ingest \
  -H "Content-Type: application/json" \
  -d '<paste JSON here>'
```

### Conversion Reference
- **lbs to kg**: multiply by 0.4536
- **miles to meters**: multiply by 1609.34
- **inches to cm**: multiply by 2.54
- **Fahrenheit to Celsius**: (F - 32) × 5/9
- **hours:minutes to seconds**: (hours × 3600) + (minutes × 60)

### Important Notes
- Fields prefixed with `ah_` are Apple Health-specific fields (e.g., `ah_time_in_bed_seconds`)
- You can submit Apple Health data separately from Oura data — the system merges them by date
- Only include fields where actual data exists — omit null/empty fields
- If data exists in both Oura and Apple Health (e.g., steps, resting HR), include both — the app stores the latest ingestion
- Workout `source` should be `"apple_health"` to distinguish from Oura workouts

## Parsing Apple Health Export XML

If working with an export.xml file, here are the key record types to look for:

```
HKQuantityTypeIdentifierStepCount
HKQuantityTypeIdentifierDistanceWalkingRunning
HKQuantityTypeIdentifierFlightsClimbed
HKQuantityTypeIdentifierActiveEnergyBurned
HKQuantityTypeIdentifierBasalEnergyBurned
HKQuantityTypeIdentifierAppleStandHour
HKQuantityTypeIdentifierAppleExerciseTime
HKQuantityTypeIdentifierHeartRate
HKQuantityTypeIdentifierRestingHeartRate
HKQuantityTypeIdentifierWalkingHeartRateAverage
HKQuantityTypeIdentifierHeartRateVariabilitySDNN
HKQuantityTypeIdentifierVO2Max
HKQuantityTypeIdentifierBodyMass
HKQuantityTypeIdentifierBodyMassIndex
HKQuantityTypeIdentifierBodyFatPercentage
HKQuantityTypeIdentifierLeanBodyMass
HKQuantityTypeIdentifierWaistCircumference
HKQuantityTypeIdentifierDietaryEnergyConsumed
HKQuantityTypeIdentifierDietaryProtein
HKQuantityTypeIdentifierDietaryCarbohydrates
HKQuantityTypeIdentifierDietaryFatTotal
HKQuantityTypeIdentifierDietaryFiber
HKQuantityTypeIdentifierDietarySugar
HKQuantityTypeIdentifierDietarySodium
HKQuantityTypeIdentifierDietaryCaffeine
HKQuantityTypeIdentifierDietaryWater
HKQuantityTypeIdentifierRespiratoryRate
HKQuantityTypeIdentifierOxygenSaturation
HKQuantityTypeIdentifierBloodPressureSystolic
HKQuantityTypeIdentifierBloodPressureDiastolic
HKQuantityTypeIdentifierBloodGlucose
HKQuantityTypeIdentifierAppleWalkingSteadiness
HKQuantityTypeIdentifierWalkingSpeed
HKQuantityTypeIdentifierWalkingStepLength
HKQuantityTypeIdentifierWalkingAsymmetryPercentage
HKQuantityTypeIdentifierWalkingDoubleSupportPercentage
HKCategoryTypeIdentifierSleepAnalysis
HKCategoryTypeIdentifierMindfulSession
```

Filter records by `startDate` matching the target date, aggregate daily totals, and format into the JSON schema above.
