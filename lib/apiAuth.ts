import { NextRequest, NextResponse } from "next/server";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const SUPABASE_ANON_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  ""
).trim();

export const SUPER_ADMIN_EMAILS = new Set([
  "admin@beraxis.online",
  "admin2@erp-crm.com",
]);

export interface VerifiedAuthUser {
  id: string;
  email: string;
  role: string;
  user_metadata: Record<string, any>;
}

const g = globalThis as unknown as {
  __beraxisJwtCache?: Map<string, { user: VerifiedAuthUser; expiresAt: number }>;
};
if (!g.__beraxisJwtCache) {
  g.__beraxisJwtCache = new Map();
}
const jwtCache = g.__beraxisJwtCache;

export function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function verifyBearerToken(
  req: NextRequest
): Promise<VerifiedAuthUser | null> {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token || token.length < 20 || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return null;
  }

  const cached = jwtCache.get(token);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.user;
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const email = String(data?.email || "").trim().toLowerCase();
    if (!data?.id || !email) return null;

    const user: VerifiedAuthUser = {
      id: String(data.id),
      email,
      role: String(data?.user_metadata?.role || "owner").toLowerCase(),
      user_metadata: data.user_metadata || {},
    };

    if (jwtCache.size > 1000) {
      jwtCache.clear();
    }
    jwtCache.set(token, { user, expiresAt: Date.now() + 60_000 });
    return user;
  } catch {
    return null;
  }
}

export async function requireSuperAdmin(
  req: NextRequest
): Promise<{ user?: VerifiedAuthUser; errorResponse?: NextResponse }> {
  const user = await verifyBearerToken(req);
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Unauthorized: valid Bearer token required." },
        { status: 401 }
      ),
    };
  }
  if (!SUPER_ADMIN_EMAILS.has(user.email) && user.role !== "super_admin") {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden: Super Admin privileges required." },
        { status: 403 }
      ),
    };
  }
  return { user };
}
