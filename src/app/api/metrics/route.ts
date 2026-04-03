import { NextRequest, NextResponse } from "next/server";
import { getMetricsForDate, getMetricsForRange, getLatestDate, getAllDates } from "@/lib/db/queries";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const start = searchParams.get("start");
    const end = searchParams.get("end");
    const listDates = searchParams.get("dates");

    if (listDates === "true") {
      return NextResponse.json({ dates: getAllDates() });
    }

    if (date) {
      const metrics = getMetricsForDate(date);
      if (!metrics.daily) {
        return NextResponse.json({ error: "No data for this date" }, { status: 404 });
      }
      return NextResponse.json(metrics);
    }

    if (start && end) {
      return NextResponse.json(getMetricsForRange(start, end));
    }

    // Default: return latest date
    const latest = getLatestDate();
    if (!latest) {
      return NextResponse.json({ error: "No data yet" }, { status: 404 });
    }
    return NextResponse.json(getMetricsForDate(latest));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
