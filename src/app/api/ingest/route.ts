import { NextRequest, NextResponse } from "next/server";
import { HealthPayloadSchema } from "@/lib/schema/health-payload";
import { ingestPayload } from "@/lib/db/queries";
import { generateInsights } from "@/lib/insights/engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = HealthPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    ingestPayload(parsed.data);
    const insights = generateInsights(parsed.data.date);

    return NextResponse.json({
      success: true,
      date: parsed.data.date,
      insights_generated: insights.length,
      insights,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
