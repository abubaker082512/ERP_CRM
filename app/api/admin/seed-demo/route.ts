import { NextRequest, NextResponse } from "next/server";
import { buildSuperAdminDemoBundle } from "@/lib/demoSeeder";
import { requireSuperAdmin } from "@/lib/apiAuth";
import {
  provisionTenantCluster,
  readClusterCollection,
  resolveSafeClusterId,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";

export const dynamic = "force-dynamic";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

const SUPER_ADMIN_EMAILS = new Set(["admin@beraxis.online", "admin2@erp-crm.com"]);

async function findSupabaseUserByEmail(email: string) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return null;
  for (let page = 1; page <= 10; page++) {
    try {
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
      const found = users.find((u: any) => String(u.email || "").toLowerCase() === email);
      if (found) return found;
      if (users.length < 100) break;
    } catch {
      break;
    }
  }
  return null;
}

export async function POST(request: NextRequest) {
  const auth = await requireSuperAdmin(request);
  if (auth.errorResponse) return auth.errorResponse;
  try {
    const body = await request.json().catch(() => ({}));
    const targetEmail = String(body.email || "admin@beraxis.online").trim().toLowerCase();

    if (!SUPER_ADMIN_EMAILS.has(targetEmail)) {
      return NextResponse.json(
        { error: "Demo seeder is restricted to Super Admin accounts." },
        { status: 403 }
      );
    }

    const userRecord = await findSupabaseUserByEmail(targetEmail);
    const ownerId = String(userRecord?.id || targetEmail).toLowerCase().trim();

    // Ensure Super Admin has Enterprise + active + phone so demo never hits plan/phone blocks
    if (userRecord?.id && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const meta = userRecord.user_metadata || {};
      await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${userRecord.id}`, {
        method: "PUT",
        headers: {
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_metadata: {
            ...meta,
            plan: "Enterprise",
            subscription_status: "active",
            seats: 999999,
            company_name: "Apex Strategy Partners",
            industry_id: "professional_services",
            phone: meta.phone || "+1 212-555-0199",
          },
        }),
      }).catch(() => {});
    }

    const bundle = buildSuperAdminDemoBundle(ownerId, targetEmail);

    // 1. Provision each demo branch cluster and populate every collection
    for (const branch of bundle.branches) {
      await provisionTenantCluster({
        clusterId: branch.id,
        ownerUid: ownerId,
        ownerEmail: targetEmail,
        companyName: branch.name,
        entityType: "company",
      });

      const cols = bundle.collectionsByBranch[branch.id] || {};
      for (const [collectionName, rows] of Object.entries(cols)) {
        await writeClusterCollection(branch.id, collectionName, rows, {
          ownerEmail: targetEmail,
          ownerUid: ownerId,
        });
      }
    }

    // 2. Write cloud workspace_state so BranchContext & client-hydrated pages load all 4 branches immediately
    const masterClusterId = resolveSafeClusterId(null, targetEmail);
    await provisionTenantCluster({
      clusterId: masterClusterId,
      ownerUid: ownerId,
      ownerEmail: targetEmail,
      companyName: bundle.branches[0].name,
      entityType: "company",
    });

    const existingState = await readClusterCollection<Record<string, string>>(
      masterClusterId,
      "workspace_state",
      {}
    );

    const nextState: Record<string, string> = {
      ...(existingState && typeof existingState === "object" ? existingState : {}),
    };

    const userKeys = Array.from(new Set([ownerId, targetEmail]));
    const demoIds = new Set(bundle.branches.map((b) => b.id));
    for (const uk of userKeys) {
      let existingBranches: any[] = [];
      try {
        const rawExisting = nextState[`beraxis_branches_${uk}`];
        if (rawExisting) {
          const parsed = JSON.parse(rawExisting);
          if (Array.isArray(parsed)) existingBranches = parsed;
        }
      } catch {}
      const preserved = existingBranches.filter((b) => b && b.id && !demoIds.has(b.id));
      const mergedBranches = [...bundle.branches, ...preserved];
      nextState[`beraxis_branches_${uk}`] = JSON.stringify(mergedBranches);
      nextState[`beraxis_active_branch_id_${uk}`] = bundle.branches[0].id;
    }
    nextState["beraxis_active_branch_id"] = bundle.branches[0].id;
    nextState["beraxis_demo_seeded_at"] = String(Date.now());

    for (const [branchId, entries] of Object.entries(bundle.workspaceStateByBranch)) {
      for (const [suffix, val] of Object.entries(entries)) {
        const serialized = JSON.stringify(val);
        nextState[`beraxis_branch_${branchId}_${suffix}`] = serialized;
        for (const uk of userKeys) {
          nextState[`beraxis_${uk}_${branchId}_${suffix}`] = serialized;
        }
      }
    }

    await writeClusterCollection(masterClusterId, "workspace_state", nextState, {
      ownerEmail: targetEmail,
      ownerUid: ownerId,
    });

    return NextResponse.json({
      success: true,
      email: targetEmail,
      ownerId,
      branchesSeeded: bundle.branches.map((b) => ({ id: b.id, name: b.name, industryId: b.industryId })),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to seed demo data." },
      { status: 500 }
    );
  }
}
