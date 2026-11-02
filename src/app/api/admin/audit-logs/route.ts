import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { requireDemoRole } from "@/lib/auth/serverAuthorization";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const denied = requireDemoRole(request, "admin");
    if (denied) return denied;
    const logs = store.getAuditEvents();
    return NextResponse.json({ auditLogs: logs });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
