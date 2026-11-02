import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { requireDemoRole } from "@/lib/auth/serverAuthorization";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const denied = requireDemoRole(request, "admin");
    if (denied) return denied;
    const params = await Promise.resolve(props.params);
    const body = await request.json().catch(() => ({}));
    const reviewerName = body.reviewerName || "System Administrator";
    const reason = body.reason || "Changes do not conform to official gazette standards.";

    const ok = store.rejectUpdateProposal(params.id, reviewerName, reason);
    if (!ok) {
      return NextResponse.json({ error: "Failed to reject proposal" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Proposed update rejected with audit logging.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
