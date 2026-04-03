import { NextResponse } from "next/server";
import { healthPayloadJsonSchema } from "@/lib/schema/health-payload";

export async function GET() {
  return NextResponse.json(healthPayloadJsonSchema);
}
