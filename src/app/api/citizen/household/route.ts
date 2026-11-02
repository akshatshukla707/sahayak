import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { requireProfile } from '@/lib/auth/citizenSession';
import { validFacts } from '@/lib/auth/profileValidation';

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profileId");
    const access=requireProfile(request,profileId);if(access.error)return access.error;
    const profile = profileId ? store.getProfile(profileId) : undefined;
    if (!profile) return NextResponse.json({ household: null, members: [] }, { status: 401 });
    const hh = store.getHouseholdByUserId(profile.ownerUserId);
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
    const { fullName, relationship, facts, consentConfirmed, profileId } = body;
    const access=requireProfile(request,profileId);if(access.error)return access.error;
    if(typeof fullName!=='string'||fullName.trim().length<2||fullName.length>100||!['self','spouse','parent','child','dependent'].includes(relationship)||!validFacts(facts || {})||consentConfirmed!==true)return NextResponse.json({error:'Enter valid household details and confirm consent.'},{status:400});

    if (!fullName || !relationship || !profileId) {
      return NextResponse.json({ error: "Full name and relationship are required" }, { status: 400 });
    }

    if (!consentConfirmed) {
      return NextResponse.json(
        { error: "Explicit member consent is mandatory before adding a household member" },
        { status: 400 }
      );
    }

    const profile = store.getProfile(profileId);
    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    const newMember = store.addHouseholdMember(profile.ownerUserId, fullName, relationship, facts || {});
    return NextResponse.json({ success: true, member: newMember });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get("memberId");
    const profileId = searchParams.get("profileId");
    const access=requireProfile(request,profileId);if(access.error)return access.error;

    if (!memberId || !profileId) {
      return NextResponse.json({ error: "Missing memberId" }, { status: 400 });
    }

    const profile = store.getProfile(profileId);
    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    const removed = store.removeHouseholdMember(profile.ownerUserId, memberId);
    return NextResponse.json({ success: removed });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
