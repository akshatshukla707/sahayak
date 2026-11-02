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

    const ok = store.approveUpdateProposal(params.id, reviewerName);
    if (!ok) {
      return NextResponse.json({ error: "Failed to approve proposal or proposal already processed" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Proposed changes approved. New immutable rule version created and activated successfully.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
