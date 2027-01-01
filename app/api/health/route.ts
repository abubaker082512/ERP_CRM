import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const SUPABASE_ANON_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  ""
).trim();

export async function GET() {
  const startedAt = Date.now();
  let supabaseStatus: "ok" | "degraded" | "unconfigured" = "unconfigured";

  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/health`, {
        headers: { apikey: SUPABASE_ANON_KEY },
        signal: AbortSignal.timeout(3000),
        cache: "no-store",
      });
      supabaseStatus = res.ok ? "ok" : "degraded";
    } catch {
      supabaseStatus = "degraded";
    }
  }

  const healthy = supabaseStatus !== "degraded";
  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "beraxis-erp-crm",
      supabase: supabaseStatus,
      latencyMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    },
    {
      status: healthy ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
