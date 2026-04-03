import { NextRequest, NextResponse } from "next/server";
import { getInsightsForDate, getInsightsForRange, getLatestDate } from "@/lib/db/queries";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    if (date) {
      return NextResponse.json({ insights: getInsightsForDate(date) });
    }

    if (start && end) {
      return NextResponse.json({ insights: getInsightsForRange(start, end) });
    }

    // Default: latest date
    const latest = getLatestDate();
    if (!latest) {
      return NextResponse.json({ insights: [] });
    }
    return NextResponse.json({ insights: getInsightsForDate(latest) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
