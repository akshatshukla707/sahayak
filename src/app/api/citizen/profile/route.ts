import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profileId");
    const role = searchParams.get("role") || "citizen";

    let profile = profileId ? store.getProfile(profileId) : store.getProfileByUserId("usr_demo_citizen");
    const user = store.getUser("usr_demo_citizen");

    if (!profile) {
      profile = store.getProfile("prof_demo_citizen");
    }

    return NextResponse.json({ user, profile, activeRole: role });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { profileId, factKey, value, valueType, provenance } = body;

    if (!profileId || !factKey || value === undefined) {
      return NextResponse.json({ error: "Missing required profile fact fields" }, { status: 400 });
    }

    const updatedFact = store.updateProfileFact(profileId, {
      key: factKey,
      value,
      valueType: valueType || "string",
      provenance: provenance || "citizen_entered",
      verificationStatus: "reviewed_by_citizen",
    });

    const updatedProfile = store.getProfile(profileId);
    return NextResponse.json({ success: true, fact: updatedFact, profile: updatedProfile });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
