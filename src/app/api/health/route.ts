import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    success: true,
    data: { status: "ok", env: process.env.NEXT_PUBLIC_APP_ENV ?? "development", dataMode: "DEMO / SIMULATED", time: new Date().toISOString() },
    error: null,
  });
}
