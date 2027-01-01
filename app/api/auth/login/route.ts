import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, rateLimitResponse } from "@/lib/rateLimit";
import { getClientIp } from "@/lib/apiAuth";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 25, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.resetAfterSec);
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ detail: "Email and password are required." }, { status: 400 });
    }

    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: email.trim(), password }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.access_token) {
      return NextResponse.json(
        { detail: data?.error_description || data?.msg || "Invalid email or password." },
        { status: res.status || 401 }
      );
    }

    const u = data.user || {};
    const meta = u.user_metadata || {};
    const normalizedEmail = String(u.email || email).trim().toLowerCase();
    let resolvedRole = meta.role || "owner";
    let resolvedAllowedModules = Array.isArray(meta.allowed_modules) ? meta.allowed_modules : undefined;
    let resolvedCompanyId = meta.company_id || undefined;

    // Fallback/sync from company_members table if user was invited via /team
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    if ((!resolvedAllowedModules || resolvedRole === "owner") && SUPABASE_URL && serviceKey) {
      try {
        const memRes = await fetch(
          `${SUPABASE_URL}/rest/v1/company_members?email=eq.${encodeURIComponent(normalizedEmail)}&status=eq.active&limit=1`,
          {
            headers: {
              apikey: serviceKey,
              Authorization: `Bearer ${serviceKey}`,
            },
            cache: "no-store",
          }
        );
        if (memRes.ok) {
          const memRows = await memRes.json();
          if (Array.isArray(memRows) && memRows.length > 0) {
            const mr = memRows[0];
            if (mr.role && String(mr.role).toLowerCase() !== "owner") {
              resolvedRole = String(mr.role).toLowerCase();
            }
            if (Array.isArray(mr.allowed_modules) && mr.allowed_modules.length > 0) {
              resolvedAllowedModules = mr.allowed_modules;
            }
            if (!resolvedCompanyId && mr.company_id) {
              resolvedCompanyId = mr.company_id;
            }
          }
        }
      } catch {}
    }

    return NextResponse.json({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      session_id: `sb_${Date.now()}`,
      user: {
        id: u.id,
        email: u.email,
        name: meta.full_name || meta.name || (u.email ? u.email.split("@")[0] : "User"),
        phone: meta.phone || undefined,
        role: resolvedRole,
        account_type: meta.account_type || "company",
        company_name: meta.company_name || meta.workspace_name || "",
        plan: meta.plan || "One App Free",
        subscription_status: meta.subscription_status || "free",
        seats: meta.seats !== undefined ? Number(meta.seats) : undefined,
        industry_id: meta.industry_id || undefined,
        industry_name: meta.industry_name || undefined,
        company_id: resolvedCompanyId,
        allowed_modules: resolvedAllowedModules,
        invited_by: meta.invited_by || undefined,
        user_metadata: meta,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ detail: err?.message || "Authentication failed" }, { status: 500 });
  }
}
