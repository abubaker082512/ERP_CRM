import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.trim();
  if (!cleaned) return false;
  const digits = cleaned.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 16 && /^\+?[\d\s\-()]+$/.test(cleaned);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }
    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid phone number (at least 7 digits)." },
        { status: 400 }
      );
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ success: true, email, phone });
    }

    // Look up the Supabase Auth user by email
    let targetUser: any = null;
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
      targetUser = users.find((u: any) => String(u.email || "").toLowerCase() === email);
      if (targetUser || users.length < 100) break;
    }

    if (!targetUser?.id) {
      return NextResponse.json({ error: "User account not found." }, { status: 404 });
    }

    const mergedMeta = {
      ...(targetUser.user_metadata || {}),
      phone,
    };

    const updateRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${targetUser.id}`, {
      method: "PUT",
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ user_metadata: mergedMeta }),
    });

    if (!updateRes.ok) {
      const errData = await updateRes.json().catch(() => ({}));
      return NextResponse.json(
        { error: errData?.msg || errData?.message || "Failed to update phone number." },
        { status: updateRes.status }
      );
    }

    return NextResponse.json({
      success: true,
      email,
      phone,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to update profile." },
      { status: 500 }
    );
  }
}
