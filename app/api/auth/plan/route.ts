import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

function mapPlanToTier(plan?: string, status?: string): "free" | "leadspool" | "standard" | "premium" {
  const p = (plan || "").toLowerCase();
  const s = (status || "").toLowerCase();

  if (p.includes("custom") || p.includes("enterprise") || p.includes("admin full")) {
    return "premium";
  }
  if (p.includes("leads pool") || p.includes("leadspool") || s === "leadspool") {
    return "leadspool";
  }
  if (p.includes("one app free") || p === "free") {
    return "free";
  }
  if (p.includes("standard") || p.includes("pro") || s === "active" || s === "pro" || s === "standard") {
    return "standard";
  }
  return "free";
}

export async function GET(request: NextRequest) {
  try {
    const email = (new URL(request.url).searchParams.get("email") || "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ resolved_tier: "free" });
    }

    for (let page = 1; page <= 10; page++) {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?page=${page}&per_page=100`, {
        headers: {
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        },
        cache: "no-store",
      });
      if (!res.ok) break;
      const data = await res.json();
      const users = Array.isArray(data?.users) ? data.users : [];
      const found = users.find((u: any) => (u.email || "").toLowerCase() === email);
      if (found) {
        const meta = found.user_metadata || {};
        let resolvedTier = mapPlanToTier(meta.plan, meta.subscription_status);
        let inheritedFromCompany: string | null = null;

        let resolvedRole = meta.role || "owner";
        let resolvedAllowedModules = Array.isArray(meta.allowed_modules) ? meta.allowed_modules : undefined;

        // If user is on Free tier OR lacks explicit allowed_modules, check company_members for active team seat + RBAC
        if (resolvedTier === "free" || !resolvedAllowedModules) {
          try {
            const memRes = await fetch(
              `${SUPABASE_URL}/rest/v1/company_members?email=eq.${encodeURIComponent(email)}&status=eq.active&limit=1`,
              {
                headers: {
                  apikey: SUPABASE_SERVICE_ROLE_KEY,
                  Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
                },
                cache: "no-store",
              }
            );
            if (memRes.ok) {
              const memRows = await memRes.json();
              if (Array.isArray(memRows) && memRows.length > 0) {
                const mr = memRows[0];
                if (resolvedTier === "free") {
                  resolvedTier = "premium";
                  inheritedFromCompany = mr.company_id || null;
                }
                if (mr.role && String(mr.role).toLowerCase() !== "owner") {
                  resolvedRole = String(mr.role).toLowerCase();
                }
                if (!resolvedAllowedModules && Array.isArray(mr.allowed_modules) && mr.allowed_modules.length > 0) {
                  resolvedAllowedModules = mr.allowed_modules;
                }
              }
            }
          } catch {}
        }

        return NextResponse.json(
          {
            email,
            user_id: found.id,
            phone: meta.phone || undefined,
            role: resolvedRole,
            allowed_modules: resolvedAllowedModules,
            plan: inheritedFromCompany ? "Corporate Team Seat (Owner Paid)" : (meta.plan || "One App Free"),
            subscription_status: meta.subscription_status || "free",
            resolved_tier: resolvedTier,
            inherited_from_company: inheritedFromCompany,
            seats: meta.seats !== undefined ? Number(meta.seats) : undefined,
            industry_id: meta.industry_id || undefined,
            industry_name: meta.industry_name || undefined,
            company_name: meta.company_name || meta.workspace_name || undefined,
          },
          { headers: { "Cache-Control": "no-store" } }
        );
      }
      if (users.length < 100) break;
    }

    return NextResponse.json({ email, resolved_tier: "free" });
  } catch {
    return NextResponse.json({ resolved_tier: "free" });
  }
}
