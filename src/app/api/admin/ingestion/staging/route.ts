import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { requireDemoRole } from "@/lib/auth/serverAuthorization";

export async function GET(request: Request) {
  const denied = requireDemoRole(request, "admin");
  if (denied) return denied;

  return NextResponse.json({
    proposals: store.getIngestionStaging(),
    count: store.getIngestionStaging().length,
  });
}
