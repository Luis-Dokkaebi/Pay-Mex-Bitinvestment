import { NextResponse } from "next/server";
import { INTEGRATIONS } from "@/data/integrations";

export const dynamic = "force-dynamic";

/** Server-side integration registry. Never exposes secrets; only declares connection state. */
export function GET() {
  return NextResponse.json({
    success: true,
    data: {
      authGate: Boolean(process.env.APP_BASIC_AUTH_USER && process.env.APP_BASIC_AUTH_PASSWORD),
      integrations: INTEGRATIONS.map(({ id, name, status }) => ({ id, name, status })),
      realExecutionEnabled: false,
    },
    error: null,
  });
}
