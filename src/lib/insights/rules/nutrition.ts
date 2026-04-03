import type { Insight, InsightRule, InsightContext } from "../types";

function evaluateNutrition(date: string, ctx: InsightContext): Insight[] {
  const insights: Insight[] = [];
  const current = ctx.getCurrent("nutrition") as Record<string, number> | undefined;
  if (!current) return insights;

  const body = ctx.getCurrent("body") as { weight_kg?: number } | undefined;
  const activity = ctx.getCurrent("activity") as { total_calories?: number } | undefined;

  // Protein adequacy (Morton et al., 2018 meta-analysis: 1.6-2.2 g/kg for active individuals)
  if (current.protein_g && body?.weight_kg) {
    const proteinPerKg = current.protein_g / body.weight_kg;
    if (proteinPerKg < 1.2) {
      insights.push({
        date,
        category: "nutrition",
        severity: "warning",
        title: `Low protein: ${proteinPerKg.toFixed(1)} g/kg`,
        body: `You consumed ${current.protein_g.toFixed(0)}g protein (${proteinPerKg.toFixed(1)} g/kg). Research (Morton et al., BJSM 2018) shows 1.6-2.2 g/kg optimizes muscle protein synthesis in active individuals. Below 1.2 g/kg risks muscle loss, especially with training.`,
        metricRefs: ["nutrition.protein_g", "body.weight_kg"],
        evidence: { protein_g: current.protein_g, weight_kg: body.weight_kg, protein_per_kg: proteinPerKg },
      });
    } else if (proteinPerKg >= 1.6 && proteinPerKg <= 2.2) {
      insights.push({
        date,
        category: "nutrition",
        severity: "info",
        title: `Protein optimal: ${proteinPerKg.toFixed(1)} g/kg`,
        body: `${current.protein_g.toFixed(0)}g protein — within the evidence-based optimal range for muscle protein synthesis and recovery.`,
        metricRefs: ["nutrition.protein_g"],
        evidence: { protein_per_kg: proteinPerKg },
      });
    } else if (proteinPerKg >= 1.2 && proteinPerKg < 1.6) {
      insights.push({
        date,
        category: "nutrition",
        severity: "notice",
        title: `Protein adequate but below optimal: ${proteinPerKg.toFixed(1)} g/kg`,
        body: `${current.protein_g.toFixed(0)}g protein. For active individuals, 1.6-2.2 g/kg is optimal. You're at ${proteinPerKg.toFixed(1)} g/kg — consider adding a protein-rich snack.`,
        metricRefs: ["nutrition.protein_g"],
        evidence: { protein_per_kg: proteinPerKg },
      });
    }
  }

  // Caloric balance
  if (current.calories && activity?.total_calories) {
    const balance = current.calories - activity.total_calories;
    const balancePct = (balance / activity.total_calories) * 100;

    if (balance < -500) {
      insights.push({
        date,
        category: "nutrition",
        severity: "notice",
        title: `Large caloric deficit: ${balance} kcal`,
        body: `Intake ${current.calories} kcal vs. expenditure ${activity.total_calories} kcal. A deficit >500 kcal/day may impair recovery and performance. If intentional (cutting phase), ensure adequate protein to preserve muscle.`,
        metricRefs: ["nutrition.calories", "activity.total_calories"],
        evidence: { intake: current.calories, expenditure: activity.total_calories, balance },
      });
    } else if (balance > 500) {
      insights.push({
        date,
        category: "nutrition",
        severity: "notice",
        title: `Caloric surplus: +${balance} kcal`,
        body: `Intake exceeds expenditure by ${balance} kcal. If bulking, target +250-500 kcal surplus for lean gains. Larger surpluses primarily increase fat storage.`,
        metricRefs: ["nutrition.calories"],
        evidence: { intake: current.calories, expenditure: activity.total_calories, balance },
      });
    }
  }

  // Hydration (Institute of Medicine: ~3.7L total for men, ~2.7L for women)
  if (current.water_ml) {
    if (current.water_ml < 2000) {
      insights.push({
        date,
        category: "nutrition",
        severity: "warning",
        title: `Low water intake: ${(current.water_ml / 1000).toFixed(1)}L`,
        body: `Even mild dehydration (1-2% body weight) impairs cognitive function, mood, and exercise performance. Aim for at least 2.5-3L daily, more if active or in warm environments.`,
        metricRefs: ["nutrition.water_ml"],
        evidence: { water_ml: current.water_ml },
      });
    }
  }

  // Fiber (USDA: 25-30g/day)
  if (current.fiber_g !== undefined) {
    if (current.fiber_g < 25) {
      insights.push({
        date,
        category: "nutrition",
        severity: "notice",
        title: `Low fiber: ${current.fiber_g.toFixed(0)}g`,
        body: `Below the USDA recommendation of 25-30g/day. Dietary fiber supports gut health, blood sugar regulation, and satiety. Good sources: vegetables, legumes, whole grains, berries.`,
        metricRefs: ["nutrition.fiber_g"],
        evidence: { fiber_g: current.fiber_g },
      });
    }
  }

  // Micronutrient gaps (check 7-day average)
  const recent7 = ctx.getRecent("nutrition", 7) as Record<string, number>[];
  if (recent7.length >= 5) {
    const checkMicro = (key: string, name: string, minDaily: number, unit: string) => {
      const values = recent7.filter((r) => r[key]).map((r) => r[key]);
      if (values.length >= 3) {
        const avg = values.reduce((s, v) => s + v, 0) / values.length;
        if (avg < minDaily * 0.7) {
          insights.push({
            date,
            category: "nutrition",
            severity: "notice",
            title: `Low ${name} intake`,
            body: `7-day average: ${avg.toFixed(0)}${unit}/day (recommended: ${minDaily}${unit}). Consistently low ${name} can impact health over time.`,
            metricRefs: [`nutrition.${key}`],
            evidence: { avg_7d: avg, recommended: minDaily },
          });
        }
      }
    };

    checkMicro("vitamin_d_iu", "Vitamin D", 600, " IU");
    checkMicro("magnesium_mg", "Magnesium", 400, "mg");
    checkMicro("calcium_mg", "Calcium", 1000, "mg");
    checkMicro("potassium_mg", "Potassium", 2600, "mg");
  }

  return insights;
}

export const nutritionRules: InsightRule[] = [
  { category: "nutrition", evaluate: evaluateNutrition },
];
