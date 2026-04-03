# HLTH: Oura Ring Data Fetch Prompt

Use this prompt with Claude Co-Work or Claude to fetch your Oura Ring data and submit it to the HLTH application.

---

## Instructions for Claude

I need you to help me collect my Oura Ring data and format it for my HLTH health tracking app. Please do the following:

### Step 1: Navigate to Oura Web Dashboard
Go to the Oura web dashboard (cloud.ouraring.com) and collect all available data for **[DATE]** (replace with target date, e.g., 2026-04-03).

### Step 2: Collect These Metrics

From the **Sleep** section:
- Sleep Score (0-100)
- Total sleep time (convert to seconds)
- Deep sleep duration (seconds)
- Light sleep duration (seconds)
- REM sleep duration (seconds)
- Awake time (seconds)
- Sleep efficiency (%)
- Sleep latency / time to fall asleep (seconds)
- Restlessness score
- Bedtime start (ISO 8601 datetime, e.g., "2026-04-02T23:15:00")
- Bedtime end / wake time (ISO 8601 datetime)
- Average breathing rate (breaths/min)
- Lowest heart rate during sleep (bpm)
- Average heart rate during sleep (bpm)
- Average HRV RMSSD during sleep (ms)
- Skin temperature deviation from baseline (°C, e.g., -0.3 or +0.5)

From the **Readiness** section:
- Readiness Score (0-100)
- Temperature contributor score
- HRV Balance contributor score
- Resting Heart Rate contributor score
- Recovery Index contributor score
- Previous Night Sleep contributor score
- Activity Balance contributor score

From the **Activity** section:
- Activity Score (0-100)
- Total steps
- Equivalent walking distance (convert to meters)
- Total calories burned (kcal)
- Active calories burned (kcal)
- Low intensity activity time (minutes)
- Medium intensity activity time (minutes)
- High intensity activity time (minutes)
- Inactive time (minutes)
- MET minutes

From the **Heart Rate** section:
- Resting heart rate (bpm)
- Lowest resting heart rate (bpm)

From the **Body Temperature** section:
- Skin temperature deviation (°C)

From the **Blood Oxygen (SpO2)** section:
- Average SpO2 (%)
- SpO2 variation

From the **Stress** section:
- Daytime stress level
- Number of stress episodes
- Resilience level ("low", "moderate", "good", or "excellent")

From **Workouts** (if any):
For each workout, collect:
- Workout type (e.g., "running", "cycling", "strength_training")
- Start time (ISO 8601)
- End time (ISO 8601)
- Duration (seconds)
- Active calories
- Average heart rate (bpm)
- Max heart rate (bpm)
- Distance (meters, if applicable)
- Intensity ("low", "medium", or "high")

### Step 3: Format as JSON

Format all collected data into this exact JSON structure. Only include fields where you found data (omit fields with no data):

```json
{
  "date": "YYYY-MM-DD",
  "sleep": {
    "oura_sleep_score": 85,
    "total_sleep_seconds": 28800,
    "deep_sleep_seconds": 5400,
    "light_sleep_seconds": 14400,
    "rem_sleep_seconds": 7200,
    "awake_seconds": 1800,
    "efficiency": 92.5,
    "latency_seconds": 600,
    "restlessness": 0.3,
    "bedtime_start": "2026-04-02T23:15:00",
    "bedtime_end": "2026-04-03T07:15:00",
    "breathing_rate": 15.2,
    "lowest_hr": 48,
    "avg_hr": 55.3,
    "avg_hrv_rmssd": 45.2,
    "skin_temp_deviation": -0.15
  },
  "heart": {
    "resting_hr": 52,
    "lowest_rhr": 48
  },
  "activity": {
    "oura_activity_score": 78,
    "steps": 8500,
    "distance_meters": 6200,
    "active_calories": 450,
    "total_calories": 2400,
    "low_intensity_minutes": 180,
    "medium_intensity_minutes": 45,
    "high_intensity_minutes": 20,
    "inactive_minutes": 480,
    "met_minutes": 1200
  },
  "workouts": [
    {
      "workout_type": "running",
      "start_time": "2026-04-03T06:30:00",
      "end_time": "2026-04-03T07:00:00",
      "duration_seconds": 1800,
      "active_calories": 280,
      "avg_hr": 145,
      "max_hr": 168,
      "distance_meters": 5200,
      "intensity": "high",
      "source": "oura"
    }
  ],
  "respiratory": {
    "avg_spo2": 97.5,
    "spo2_variation": 1.2,
    "breathing_regularity": 95
  },
  "stress": {
    "oura_stress_level": 35,
    "stress_episodes": 2,
    "resilience_level": "good"
  },
  "oura_scores": {
    "readiness_score": 82,
    "readiness_temp_contrib": 88,
    "readiness_hrv_contrib": 75,
    "readiness_rhr_contrib": 90,
    "readiness_recovery_contrib": 85,
    "readiness_sleep_contrib": 80,
    "readiness_activity_contrib": 78,
    "sleep_score": 85,
    "activity_score": 78
  }
}
```

### Step 4: Submit to HLTH

POST the JSON to: `http://localhost:3000/api/ingest`

```bash
curl -X POST http://localhost:3000/api/ingest \
  -H "Content-Type: application/json" \
  -d '<paste JSON here>'
```

### Important Notes
- All time durations should be in **seconds**
- All distances should be in **meters**
- Dates should be **ISO 8601** format
- Temperatures in **Celsius**
- Only include fields where actual data exists — omit null/empty fields
- The `date` field is the date the data pertains to (typically today or yesterday)
- You can submit Oura data and Apple Health data separately — the system merges them
