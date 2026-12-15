import { NextResponse } from "next/server";
import {
  DEFAULT_ROLE_PERMISSIONS,
} from "@/lib/teamStorage";
import {
  TeamMember,
  TeamInvitation,
  FreelancerContractor,
  OfficeSite,
} from "@/lib/teamTypes";
import {
  canViewRecord,
  getDefaultDataScopeForRole,
  wouldCreateCycle,
} from "@/lib/hierarchyUtils";
import { resolveViewerAccess, maskSensitiveFields } from "@/lib/rbacGuard";
import { BERAXIS_SENDER_EMAIL, isGmailConfigured, sendBeraxisEmail } from "@/lib/gmailMailer";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  getClusterManifest,
  provisionTenantCluster,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";

export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const sbHeaders = {
  apikey: SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
  "Content-Type": "application/json",
};

function mapDbRowToMember(row: any): TeamMember {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role || "Specialist",
    department: row.department || "Operations",
    companyIds: Array.isArray(row.company_ids) && row.company_ids.length > 0 ? row.company_ids : [row.company_id],
    reportsToId: row.reports_to_id || null,
    dataScope: row.data_scope || getDefaultDataScopeForRole(row.role),
    allowedModules: Array.isArray(row.allowed_modules) ? row.allowed_modules : ["pos"],
    type: row.type === "freelance" ? "freelance" : "full_time",
    status: row.status || "active",
    twoFactorEnabled: Boolean(row.two_factor_enabled),
    avatarBg: row.avatar_bg || "bg-indigo-600",
    lastActive: "Active",
    joinedAt: (row.joined_at || new Date().toISOString()).split("T")[0],
    title: row.title || "",
  };
}

async function fetchMembersFromDb(companyId: string): Promise<TeamMember[] | null> {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return null;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/company_members?company_id=eq.${encodeURIComponent(companyId)}&order=joined_at.asc`,
      { headers: sbHeaders, cache: "no-store" }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows)) return null;
    return rows.map(mapDbRowToMember);
  } catch {
    return null;
  }
}

async function upsertMembersToDb(companyId: string, list: TeamMember[]): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return false;
  try {
    const payload = list.map((m) => ({
      id: m.id,
      company_id: companyId,
      name: m.name,
      email: m.email.toLowerCase().trim(),
      role: m.role,
      department: m.department,
      title: m.title || "",
      reports_to_id: m.reportsToId || null,
      data_scope: m.dataScope || getDefaultDataScopeForRole(m.role),
      allowed_modules: m.allowedModules || ["pos"],
      company_ids: m.companyIds || [companyId],
      type: m.type || "full_time",
      status: m.status || "active",
      two_factor_enabled: Boolean(m.twoFactorEnabled),
      avatar_bg: m.avatarBg || "bg-indigo-600",
    }));

    // Chunk into 500-row batches so 1,000 - 10,000+ unlimited user imports never hit HTTP body limits
    const CHUNK_SIZE = 500;
    const chunks: typeof payload[] = [];
    for (let i = 0; i < payload.length; i += CHUNK_SIZE) {
      chunks.push(payload.slice(i, i + CHUNK_SIZE));
    }
    const results = await Promise.all(
      chunks.map((chunk) =>
        fetch(`${SUPABASE_URL}/rest/v1/company_members`, {
          method: "POST",
          headers: { ...sbHeaders, Prefer: "resolution=merge-duplicates" },
          body: JSON.stringify(chunk),
        }).catch(() => ({ ok: false }))
      )
    );
    return results.every((r) => r.ok);
  } catch {
    return false;
  }
}

const DUMMY_SEED_EMAILS = new Set([
  "abubaker@galaxy.com",
  "elena.rostova@galaxy.com",
  "alex.vance@galaxy.com",
  "sarah.j@galaxy.com",
]);

function buildRealOwnerMember(companyId: string, ownerName?: string, ownerEmail?: string): TeamMember {
  return {
    id: "USR-001",
    name: ownerName?.trim() || "Workspace Owner",
    email: (ownerEmail || "owner@company.com").trim().toLowerCase(),
    role: "Owner",
    department: "Executive",
    companyIds: [companyId],
    reportsToId: null,
    allowedModules: ["*"],
    type: "full_time",
    status: "active",
    lastActive: "Just now",
    joinedAt: new Date().toISOString().split("T")[0],
    twoFactorEnabled: true,
    avatarBg: "bg-purple-600",
    title: "Account Owner",
  };
}

async function loadCompanyMembers(clusterId: string, ownerName?: string, ownerEmail?: string): Promise<TeamMember[]> {
  // 1. Primary: Isolated Cluster Collection
  const clusterMembers = await readClusterCollection<TeamMember[] | null>(clusterId, "team_members", null);
  if (Array.isArray(clusterMembers) && clusterMembers.length > 0) {
    const cleaned =
      ownerEmail && !DUMMY_SEED_EMAILS.has(ownerEmail.toLowerCase())
        ? clusterMembers.filter((m) => !DUMMY_SEED_EMAILS.has(m.email.toLowerCase()))
        : clusterMembers;
    if (cleaned.length > 0) return cleaned;
  }

  // 2. Migrate from legacy SQL table if present for this specific companyId
  const dbMembers = await fetchMembersFromDb(clusterId);
  if (dbMembers !== null && dbMembers.length > 0) {
    const cleaned =
      ownerEmail && !DUMMY_SEED_EMAILS.has(ownerEmail.toLowerCase())
        ? dbMembers.filter((m) => !DUMMY_SEED_EMAILS.has(m.email.toLowerCase()))
        : dbMembers;
    const finalDb = cleaned.length > 0 ? cleaned : ownerEmail ? [buildRealOwnerMember(clusterId, ownerName, ownerEmail)] : [];
    if (finalDb.length > 0) {
      await writeClusterCollection(clusterId, "team_members", finalDb, { ownerEmail });
    }
    return finalDb;
  }

  // 3. Clean fresh cluster — ONLY the real workspace owner (zero cross-tenant dummy users)
  if (ownerEmail) {
    const seeded = [buildRealOwnerMember(clusterId, ownerName, ownerEmail)];
    await writeClusterCollection(clusterId, "team_members", seeded, { ownerEmail });
    return seeded;
  }

  return [];
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const ownerName = searchParams.get("owner_name") || undefined;
  const ownerEmail = searchParams.get("owner_email") || searchParams.get("email") || undefined;
  const clusterId = resolveSafeClusterId(
    searchParams.get("cluster_id") || searchParams.get("company_id"),
    ownerEmail
  );

  const access = await verifyClusterAccess(clusterId, ownerEmail);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
  }

  const search = (searchParams.get("search") || "").trim().toLowerCase();
  const department = (searchParams.get("department") || "").trim().toLowerCase();
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(10000, Math.max(1, Number(searchParams.get("limit") || 50)));

  const all = await loadCompanyMembers(clusterId, ownerName, ownerEmail);
  const invitations = await readClusterCollection<TeamInvitation[]>(clusterId, "team_invitations", []);
  const contractors = await readClusterCollection<FreelancerContractor[]>(clusterId, "team_contractors", []);
  const offices = await readClusterCollection<OfficeSite[]>(clusterId, "team_offices", []);

  const viewerEmail = searchParams.get("viewer_email") || ownerEmail;
  const viewerRoleHint = searchParams.get("viewer_role") || undefined;
  const { ctx } = await resolveViewerAccess(clusterId, viewerEmail, viewerRoleHint);
  if (ctx.isDeactivated) {
    return NextResponse.json({ success: false, error: "DEACTIVATED_ACCOUNT: Access revoked." }, { status: 403 });
  }

  // Enforce 7-level hierarchy privacy: non-company/multi_company viewers only see staff in their allowed hierarchy scope
  const hierarchyScoped =
    ctx.scope === "company" || ctx.scope === "multi_company"
      ? all
      : all.filter(
          (m) =>
            canViewRecord(ctx.member, m.email, all, {
              officeId: m.officeId,
              officeName: m.officeName,
              department: m.department,
              teamName: m.teamName,
            }) || m.id === ctx.member?.reportsToId
        );

  const maskedAll = hierarchyScoped.map((m) => maskSensitiveFields(m, ctx, { recordOwnerEmail: m.email }));

  const filtered = maskedAll.filter((m) => {
    if (department && department !== "all" && m.department.toLowerCase() !== department) {
      return false;
    }
    if (search) {
      return (
        m.name.toLowerCase().includes(search) ||
        m.email.toLowerCase().includes(search) ||
        m.role.toLowerCase().includes(search) ||
        m.department.toLowerCase().includes(search) ||
        (m.officeName || "").toLowerCase().includes(search) ||
        (m.teamName || "").toLowerCase().includes(search)
      );
    }
    return true;
  });

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);
  const activeMembers = maskedAll.filter((m) => m.status !== "deactivated");

  return NextResponse.json({
    success: true,
    companyId: clusterId,
    clusterId,
    members: paginated,
    allMembers: maskedAll,
    offices,
    viewerScope: ctx.scope,
    totalCount: filtered.length,
    activeCount: activeMembers.length,
    page,
    limit,
    invitations,
    contractors,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const ownerEmail = String(body.ownerEmail || body.owner_email || body.requesterEmail || "").trim().toLowerCase() || undefined;
    const clusterId = resolveSafeClusterId(
      body.clusterId || body.cluster_id || body.companyId || body.company_id,
      ownerEmail
    );

    const manifest = await getClusterManifest(clusterId);
    if (manifest?.isolationMode === "solo_individual") {
      return NextResponse.json(
        {
          success: false,
          error:
            "SOLO_CLUSTER_ISOLATED: Solo Individual databases enforce zero interlinked external users. Switch or upgrade to a Company Workspace to invite team members.",
        },
        { status: 403 }
      );
    }

    const access = await verifyClusterAccess(clusterId, ownerEmail);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
    }

    if (body.action === "save_offices") {
      const existingOffices = await readClusterCollection<OfficeSite[]>(clusterId, "team_offices", []);
      if (Array.isArray(body.offices)) {
        await writeClusterCollection(clusterId, "team_offices", body.offices, { ownerEmail });
        return NextResponse.json({ success: true, offices: body.offices });
      }
      if (body.office && body.office.name) {
        const created: OfficeSite = {
          id: body.office.id || `OFF-${String(existingOffices.length + 1).padStart(2, "0")}`,
          name: String(body.office.name).trim(),
          code: String(body.office.code || `SITE${existingOffices.length + 1}`).toUpperCase(),
          cityOrFloor: String(body.office.cityOrFloor || "Main Floor").trim(),
          timezone: String(body.office.timezone || "Asia/Karachi"),
          companyId: clusterId,
          managerEmail: body.office.managerEmail || undefined,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        const nextOffices = [...existingOffices, created];
        await writeClusterCollection(clusterId, "team_offices", nextOffices, { ownerEmail });
        return NextResponse.json({ success: true, office: created, offices: nextOffices });
      }
    }

    const currentList = await loadCompanyMembers(clusterId, undefined, ownerEmail);

    // Bulk import mode (50+ users at once)
    if (Array.isArray(body.bulk)) {
      const incoming: any[] = body.bulk;
      const working = [...currentList];
      const byEmail = new Map(working.map((m) => [m.email.toLowerCase().trim(), m]));

      const createdOrUpdated: TeamMember[] = [];
      let nextNum = working.length + 1;

      for (const row of incoming) {
        const email = String(row.email || "").trim().toLowerCase();
        if (!email || !email.includes("@")) continue;
        const existing = byEmail.get(email);
        const role = String(row.role || "Specialist").trim();
        const perms =
          Array.isArray(row.allowedModules) && row.allowedModules.length > 0
            ? row.allowedModules
            : DEFAULT_ROLE_PERMISSIONS[role] || ["pos", "sales"];

        const todayStr = new Date().toISOString().split("T")[0];
        const defaultProbation = new Date(Date.now() + 90 * 86400000).toISOString().split("T")[0];
        const memberNum = nextNum++;
        const member: TeamMember = existing
          ? {
              ...existing,
              name: row.name || existing.name,
              role,
              department: row.department || existing.department,
              officeId: row.officeId || existing.officeId,
              officeName: row.officeName || existing.officeName,
              teamName: row.teamName || existing.teamName,
              biometricId: row.biometricId || existing.biometricId,
              shiftName: row.shiftName || existing.shiftName,
              assignedCampaignIds: Array.isArray(row.assignedCampaignIds) ? row.assignedCampaignIds : existing.assignedCampaignIds,
              dataScope: row.dataScope || getDefaultDataScopeForRole(role),
              allowedModules: perms,
              managerEmail: row.managerEmail?.toLowerCase()?.trim(),
              status: "active",
            }
          : {
              id: row.id || `USR-${String(memberNum).padStart(3, "0")}`,
              empCode: row.empCode || `EMP-${String(memberNum).padStart(4, "0")}`,
              name: row.name || email.split("@")[0].replace(/[._]/g, " "),
              email,
              role,
              department: row.department || "Operations",
              officeId: row.officeId,
              officeName: row.officeName || "HQ Main Floor",
              teamName: row.teamName || "Core Team",
              biometricId: row.biometricId || `ZK-${1000 + memberNum}`,
              shiftName: row.shiftName || "Standard Shift",
              assignedCampaignIds: Array.isArray(row.assignedCampaignIds) ? row.assignedCampaignIds : [],
              probationEndsAt: row.probationEndsAt || defaultProbation,
              probationStatus: row.probationStatus || "probation",
              companyIds: [clusterId],
              reportsToId: row.reportsToId || null,
              managerEmail: row.managerEmail?.toLowerCase()?.trim(),
              dataScope: row.dataScope || getDefaultDataScopeForRole(role),
              allowedModules: perms,
              type: "full_time",
              status: "active",
              twoFactorEnabled: false,
              avatarBg: "bg-indigo-600",
              lastActive: "Just now",
              joinedAt: todayStr,
              effectiveHistory: [
                {
                  effectiveFrom: todayStr,
                  role,
                  officeName: row.officeName || "HQ Main Floor",
                  department: row.department || "Operations",
                  teamName: row.teamName || "Core Team",
                  changedBy: ownerEmail || "Admin",
                  remarks: "Initial bulk onboarding",
                },
              ],
            };

        byEmail.set(email, member);
        createdOrUpdated.push(member);
      }

      for (const m of byEmail.values()) {
        if (m.managerEmail) {
          const mgr = byEmail.get(m.managerEmail.toLowerCase().trim());
          if (mgr && mgr.id !== m.id) {
            m.reportsToId = mgr.id;
          }
        }
      }

      const merged = Array.from(byEmail.values());
      await writeClusterCollection(clusterId, "team_members", merged, { ownerEmail });
      await upsertMembersToDb(clusterId, merged);

      const activeEmails = merged.filter((m) => m.status !== "deactivated").map((m) => m.email.toLowerCase());
      if (manifest?.ownerEmail || ownerEmail) {
        await provisionTenantCluster({
          clusterId,
          ownerEmail: manifest?.ownerEmail || ownerEmail!,
          entityType: "company",
          additionalAllowedEmails: activeEmails,
        });
      }

      return NextResponse.json({
        success: true,
        clusterId,
        importedCount: createdOrUpdated.length,
        activeMembersCount: merged.filter((m) => m.status !== "deactivated").length,
        members: merged,
      });
    }

    // Single member add/invite
    const { email, name, phone, role, department, companyIds, reportsToId, allowedModules, dataScope } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json({ success: false, error: "Valid email address is required" }, { status: 400 });
    }

    const existing = currentList.find((m) => m.email.toLowerCase() === email.toLowerCase());
    if (existing && existing.status !== "deactivated") {
      return NextResponse.json(
        { success: false, error: "A member with this email is already active in the organization" },
        { status: 400 }
      );
    }

    const assignedRole = role || "Specialist";
    const perms =
      allowedModules && allowedModules.length > 0
        ? allowedModules
        : DEFAULT_ROLE_PERMISSIONS[assignedRole] || ["pos"];

    const todayIso = new Date().toISOString().split("T")[0];
    const nextIdx = currentList.length + 1;
    const newMember: TeamMember = {
      id: `USR-${nextIdx.toString().padStart(3, "0")}`,
      empCode: body.empCode || `EMP-${nextIdx.toString().padStart(4, "0")}`,
      name: name || email.split("@")[0].replace(/[._]/g, " "),
      email: email.trim().toLowerCase(),
      phone: phone ? String(phone).trim() : undefined,
      role: assignedRole,
      department: department || "Operations & Field",
      officeId: body.officeId,
      officeName: body.officeName || "HQ Main Office",
      teamName: body.teamName || "General Team",
      biometricId: body.biometricId || `ZK-${1000 + nextIdx}`,
      shiftName: body.shiftName || "Standard Shift",
      assignedCampaignIds: Array.isArray(body.assignedCampaignIds) ? body.assignedCampaignIds : [],
      probationEndsAt: body.probationEndsAt || new Date(Date.now() + 90 * 86400000).toISOString().split("T")[0],
      probationStatus: body.probationStatus || "probation",
      companyIds: companyIds && companyIds.length > 0 ? companyIds : [clusterId],
      reportsToId: reportsToId || null,
      dataScope: dataScope || getDefaultDataScopeForRole(assignedRole),
      allowedModules: perms,
      type: "full_time",
      status: "active",
      twoFactorEnabled: false,
      avatarBg: "bg-indigo-600",
      lastActive: "Just now",
      joinedAt: todayIso,
      effectiveHistory: [
        {
          effectiveFrom: todayIso,
          role: assignedRole,
          officeName: body.officeName || "HQ Main Office",
          department: department || "Operations & Field",
          teamName: body.teamName || "General Team",
          changedBy: ownerEmail || "Admin",
          remarks: "Initial onboarding",
        },
      ],
    };

    const nextList =
      existing && existing.status === "deactivated"
        ? currentList.map((m) => (m.email.toLowerCase() === email.toLowerCase() ? newMember : m))
        : [newMember, ...currentList];

    await writeClusterCollection(clusterId, "team_members", nextList, { ownerEmail });
    await upsertMembersToDb(clusterId, [newMember]);

    // Authorize this invited member inside ONLY this company's isolated cluster manifest
    if (manifest?.ownerEmail || ownerEmail) {
      await provisionTenantCluster({
        clusterId,
        ownerEmail: manifest?.ownerEmail || ownerEmail!,
        companyName: body.companyName || body.company_name || manifest?.companyName,
        entityType: "company",
        additionalAllowedEmails: [newMember.email],
      });
    }

    // Create/provision a real Supabase Auth login account so the invited member can sign in immediately
    const requestedPassword = typeof body.password === "string" && body.password.trim().length >= 6
      ? body.password.trim()
      : "Beraxis@1234";
    let authCreated = false;
    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY && body.createAuthUser !== false) {
      try {
        const authRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
          method: "POST",
          headers: sbHeaders,
          body: JSON.stringify({
            email: newMember.email,
            password: requestedPassword,
            email_confirm: true,
            user_metadata: {
              full_name: newMember.name,
              name: newMember.name,
              phone: newMember.phone || undefined,
              role: assignedRole.toLowerCase(),
              company_id: clusterId,
              company_name: body.companyName || body.company_name || manifest?.companyName || "Workspace",
              industry_id: body.industryId || body.industry_id || undefined,
              allowed_modules: perms,
              plan: "Enterprise",
              subscription_status: "active",
              invited_by: ownerEmail || manifest?.ownerEmail || undefined,
            },
          }),
        });
        if (authRes.ok) {
          authCreated = true;
        }
      } catch {}
    }

    let inviteEmailSent = false;
    if (body.sendInviteEmail !== false && isGmailConfigured()) {
      const companyName = String(body.companyName || body.company_name || "your company workspace").trim();
      const joinUrl = `https://www.beraxis.online/signup?invite_id=${encodeURIComponent(newMember.id)}&company_id=${encodeURIComponent(clusterId)}&email=${encodeURIComponent(newMember.email)}&role=${encodeURIComponent(newMember.role)}&company_name=${encodeURIComponent(companyName)}`;
      const mailRes = await sendBeraxisEmail({
        to: newMember.email,
        subject: `You're invited to join ${companyName} on BERAXIS (${newMember.role})`,
        html: `
          <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#070B19;color:#F8FAFC;padding:28px;border-radius:16px;max-width:580px;margin:0 auto;border:1px solid #1E293B;">
            <div style="font-size:17px;font-weight:800;color:#A855F7;margin-bottom:12px;">BERAXIS WORKSPACE INVITE</div>
            <h2 style="margin:0 0 10px;color:#FFFFFF;">Join ${companyName}</h2>
            <p style="font-size:14px;color:#CBD5E1;line-height:1.6;">
              Hi ${newMember.name}, you have been assigned a <strong>${newMember.role}</strong> seat in <strong>${companyName}</strong> (${newMember.department}).
              Your license is already covered by your company owner — no payment required.
            </p>
            <div style="margin:20px 0;">
              <a href="${joinUrl}" style="display:inline-block;padding:12px 24px;background:#8B5CF6;color:#FFFFFF;font-weight:800;border-radius:12px;text-decoration:none;font-size:14px;">Accept Invite &amp; Join Team →</a>
            </div>
            <p style="font-size:11px;color:#64748B;">Sent via ${BERAXIS_SENDER_EMAIL} • If you already have an account with ${newMember.email}, simply log in at beraxis.online/login.</p>
          </div>
        `,
        text: `Hi ${newMember.name}, you've been invited to join ${companyName} on BERAXIS as ${newMember.role} (seat covered by owner). Join here: ${joinUrl}`,
      });
      inviteEmailSent = mailRes.sent;
    }

    return NextResponse.json({
      success: true,
      clusterId,
      inviteEmailSent,
      message: `Member ${newMember.name} (${newMember.email}) added & assigned${inviteEmailSent ? " — invite email sent!" : "!"}`,
      member: newMember,
      activeMembersCount: nextList.filter((m) => m.status !== "deactivated").length,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const ownerEmail = String(body.ownerEmail || body.owner_email || "").trim().toLowerCase() || undefined;
    const clusterId = resolveSafeClusterId(
      body.clusterId || body.cluster_id || body.companyId || body.company_id,
      ownerEmail
    );

    const access = await verifyClusterAccess(clusterId, ownerEmail);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
    }

    const { id, role, department, companyIds, reportsToId, allowedModules, dataScope, status, memberSnapshot } = body;

    let currentList = await loadCompanyMembers(clusterId, undefined, ownerEmail);
    let index = currentList.findIndex((m) => m.id === id);
    if (index === -1) {
      if (memberSnapshot && memberSnapshot.email) {
        const upserted: TeamMember = {
          ...memberSnapshot,
          id: memberSnapshot.id || id,
          companyIds: memberSnapshot.companyIds || [clusterId],
          reportsToId: reportsToId !== undefined ? reportsToId : memberSnapshot.reportsToId ?? null,
        };
        currentList = [upserted, ...currentList];
        index = 0;
      } else {
        return NextResponse.json({ success: false, error: "Member not found" }, { status: 404 });
      }
    }

    if (reportsToId !== undefined && wouldCreateCycle(id, reportsToId, currentList)) {
      return NextResponse.json(
        { success: false, error: "Invalid manager assignment: would create a circular reporting loop." },
        { status: 400 }
      );
    }

    const current = currentList[index];
    const nextRole = role !== undefined ? role : current.role;
    const nextDept = department !== undefined ? department : current.department;
    const nextOffice = body.officeName !== undefined ? body.officeName : current.officeName;
    const nextTeam = body.teamName !== undefined ? body.teamName : current.teamName;
    const assignmentChanged =
      nextRole !== current.role ||
      nextDept !== current.department ||
      nextOffice !== current.officeName ||
      nextTeam !== current.teamName;

    const historyList = Array.isArray(current.effectiveHistory) ? [...current.effectiveHistory] : [];
    if (assignmentChanged) {
      historyList.unshift({
        effectiveFrom: body.effectiveFrom || new Date().toISOString().split("T")[0],
        role: nextRole,
        officeName: nextOffice,
        department: nextDept,
        teamName: nextTeam,
        changedBy: ownerEmail || "Admin",
        remarks: body.remarks || "Effective assignment update",
      });
    }

    const updated: TeamMember = {
      ...current,
      role: nextRole,
      department: nextDept,
      officeId: body.officeId !== undefined ? body.officeId : current.officeId,
      officeName: nextOffice,
      teamName: nextTeam,
      biometricId: body.biometricId !== undefined ? body.biometricId : current.biometricId,
      shiftName: body.shiftName !== undefined ? body.shiftName : current.shiftName,
      assignedCampaignIds: Array.isArray(body.assignedCampaignIds) ? body.assignedCampaignIds : current.assignedCampaignIds,
      probationStatus: body.probationStatus !== undefined ? body.probationStatus : current.probationStatus,
      companyIds: companyIds !== undefined ? companyIds : current.companyIds,
      reportsToId: reportsToId !== undefined ? reportsToId : current.reportsToId,
      dataScope: dataScope !== undefined ? dataScope : current.dataScope,
      allowedModules: allowedModules !== undefined ? allowedModules : current.allowedModules,
      status: status !== undefined ? status : current.status,
      deactivatedAt: status === "deactivated" ? new Date().toISOString() : current.deactivatedAt,
      effectiveHistory: historyList,
    };

    const nextList = [...currentList];
    nextList[index] = updated;
    await writeClusterCollection(clusterId, "team_members", nextList, { ownerEmail });
    await upsertMembersToDb(clusterId, [updated]);

    return NextResponse.json({
      success: true,
      clusterId,
      message: "Member reporting hierarchy & permissions updated",
      member: updated,
      activeMembersCount: nextList.filter((m) => m.status !== "deactivated").length,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
