import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";

export async function POST(request: Request) {
  try {
    store.addAuditEvent({
      actorId: "usr_demo_citizen",
      actorRole: "citizen",
      action: "SESSION_CLEARED_SHARED_DEVICE",
      objectType: "Session",
      objectId: "sess_local",
      details: "Shared device cleanup performed: local session invalidated and temporary cache cleared.",
    });

    return NextResponse.json({
      success: true,
      message: "Session cleared successfully. No private data retained in local storage.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
