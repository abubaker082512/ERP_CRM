import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";

export const dynamic = "force-dynamic";

export interface ClientPortalLink {
  id: string;
  token: string;
  clientName: string;
  clientEmail?: string;
  companyName: string;
  createdAt: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = (searchParams.get("token") || "").trim();

  if (token) {
    const pointer = await readClusterCollection<{ clusterId?: string; clientName?: string; companyName?: string } | null>(
      `client_route_${token}`,
      "pointer",
      null
    );
    if (!pointer || !pointer.clusterId) {
      return NextResponse.json({ success: false, error: "Invalid or expired client portal token" }, { status: 404 });
    }
    const [invoices, tasks] = await Promise.all([
      readClusterCollection<any[]>(pointer.clusterId, "accounting_invoices", []),
      readClusterCollection<any[]>(pointer.clusterId, "project_tasks", []),
    ]);
    const clientLower = String(pointer.clientName || "").toLowerCase();
    const clientInvoices = invoices.filter(
      (i) => !clientLower || String(i.customer || i.customer_name || "").toLowerCase().includes(clientLower)
    );
    return NextResponse.json(
      {
        success: true,
        mode: "public_client",
        clientName: pointer.clientName,
        companyName: pointer.companyName || "BERAXIS Workspace",
        invoices: clientInvoices,
        projects: tasks.slice(0, 15),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;
  if (!rawCompanyId && !email) {
    return NextResponse.json({ success: true, links: [] });
  }

  const clusterId = resolveSafeClusterId(rawCompanyId, email);
  const access = await verifyClusterAccess(clusterId, email);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Forbidden" }, { status: 403 });
  }

  const links = await readClusterCollection<ClientPortalLink[]>(clusterId, "client_portal_links", []);
  return NextResponse.json({ success: true, clusterId, links }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body.action || "create_link";

    if (action === "confirm_payment_ref") {
      const token = String(body.token || "").trim();
      const pointer = await readClusterCollection<{ clusterId?: string } | null>(
        `client_route_${token}`,
        "pointer",
        null
      );
      if (!pointer?.clusterId) {
        return NextResponse.json({ success: false, error: "Invalid client token" }, { status: 404 });
      }
      const invoices = await readClusterCollection<any[]>(pointer.clusterId, "accounting_invoices", []);
      const next = invoices.map((inv) =>
        inv.id === body.invoiceId
          ? { ...inv, paymentReference: String(body.reference || "Client Confirmed"), status: "Paid" }
          : inv
      );
      await writeClusterCollection(pointer.clusterId, "accounting_invoices", next);
      return NextResponse.json({ success: true, invoices: next });
    }

    const email = String(body.owner_email || body.email || "").trim().toLowerCase() || undefined;
    const clusterId = resolveSafeClusterId(body.company_id || body.cluster_id, email);
    const access = await verifyClusterAccess(clusterId, email);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Forbidden" }, { status: 403 });
    }

    const links = await readClusterCollection<ClientPortalLink[]>(clusterId, "client_portal_links", []);
    const token = `cpt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const entry: ClientPortalLink = {
      id: `CP-${Date.now().toString().slice(-5)}`,
      token,
      clientName: String(body.clientName || "Client Account").trim(),
      clientEmail: String(body.clientEmail || "").trim(),
      companyName: String(body.companyName || "BERAXIS Workspace").trim(),
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...links];
    await Promise.all([
      writeClusterCollection(clusterId, "client_portal_links", next, { ownerEmail: email }),
      writeClusterCollection(
        `client_route_${token}`,
        "pointer",
        { clusterId, clientName: entry.clientName, companyName: entry.companyName },
        { ownerEmail: email }
      ),
    ]);

    return NextResponse.json({ success: true, link: entry, links: next });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Client portal error" }, { status: 400 });
  }
}
