import { NextResponse } from "next/server";
import { getVoyagerTelemetry } from "@/lib/horizons";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getVoyagerTelemetry();
    return NextResponse.json({ status: "ok", data }, {
      headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=600" },
    });
  } catch (error) {
    // No fabricated fallback numbers: surface unavailability honestly.
    console.error("Horizons query failed", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ status: "unavailable", data: null, message: "No se han podido obtener datos actualizados de NASA/JPL." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
