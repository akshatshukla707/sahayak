import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const hh = store.getHouseholdByUserId("usr_demo_citizen");
    const membersWithProfiles = (hh?.members || []).map((m) => {
      const p = store.getProfile(m.profileId);
      return { ...m, profile: p };
    });

    return NextResponse.json({
      household: hh,
      members: membersWithProfiles,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, relationship, facts, consentConfirmed } = body;

    if (!fullName || !relationship) {
      return NextResponse.json({ error: "Full name and relationship are required" }, { status: 400 });
    }

    if (!consentConfirmed) {
      return NextResponse.json(
        { error: "Explicit member consent is mandatory before adding a household member" },
        { status: 400 }
      );
    }

    const newMember = store.addHouseholdMember("usr_demo_citizen", fullName, relationship, facts || {});
    return NextResponse.json({ success: true, member: newMember });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get("memberId");

    if (!memberId) {
      return NextResponse.json({ error: "Missing memberId" }, { status: 400 });
    }

    const removed = store.removeHouseholdMember("usr_demo_citizen", memberId);
    return NextResponse.json({ success: removed });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
