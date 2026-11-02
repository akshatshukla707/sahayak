import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { requireProfile, CITIZEN_COOKIE } from '@/lib/auth/citizenSession';

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profileId");
    const access=requireProfile(request,profileId);if(access.error)return access.error;
    if (!profileId) return NextResponse.json({ error: "Sign in before deleting personal data" }, { status: 401 });

    if(access.profile.isHouseholdHead) {
      store.deleteCitizenAccount(access.user.id);
      const response=NextResponse.json({success:true,message:'Account and personal data deleted.'});
      response.cookies.delete(CITIZEN_COOKIE);return response;
    }
    const deleted = store.deleteProfileData(profileId);
    if (!deleted) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    return NextResponse.json({ success: true, message: "Personal profile data deleted." });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Deletion failed" }, { status: 500 });
  }
}
