import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { ApplicationRecord, ApplicationStage, StatusSource } from "@/lib/db/models";
import { requireProfile } from '@/lib/auth/citizenSession';

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profileId");
    const access=requireProfile(request,profileId);if(access.error)return access.error;
    if (!profileId) return NextResponse.json({ applications: [], personalized: false });
    const apps = store.getApplications(profileId);
    return NextResponse.json({ applications: apps });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      profileId,
      schemeId,
      referenceNumber,
      mappedFieldValues = {},
      manualFieldValues = {},
      statusSource = "citizen_reported",
    } = body;
    const access=requireProfile(request,profileId);if(access.error)return access.error;

    if (!profileId) {
      return NextResponse.json({ error: "Sign in before creating an application record" }, { status: 401 });
    }
    if (!store.getProfile(profileId)) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const scheme = store.getScheme(schemeId);
    if (!scheme) {
      return NextResponse.json({ error: "Invalid schemeId" }, { status: 400 });
    }

    const newAppId = "app_" + scheme.stableSchemeKey.toLowerCase() + "_" + Date.now();
    const ref = referenceNumber || `${scheme.stableSchemeKey.slice(0, 3).toUpperCase()}-***${Math.floor(100 + Math.random() * 900)}`;

    const newApp: ApplicationRecord = {
      id: newAppId,
      profileId,
      schemeId: scheme.id,
      schemeNameEn: scheme.nameEn,
      schemeNameHi: scheme.nameHi,
      ruleVersionId: scheme.activeRuleVersionId,
      referenceNumber: ref,
      currentStage: "submitted",
      currentStatusSource: statusSource as StatusSource,
      appliedAt: new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString(),
      officialStatusUrl: scheme.officialApplicationUrl,
      mappedFieldValues,
      manualFieldValues,
      timeline: [
        {
          id: "ev_" + Date.now() + "_1",
          applicationId: newAppId,
          stage: "profile_completed",
          titleEn: "Citizen Profile Prepared",
          titleHi: "नागरिक प्रोफ़ाइल तैयार की गई",
          noteEn: "Verified personal, demographic and socio-economic facts.",
          noteHi: "व्यक्तिगत एवं सामाजिक-आर्थिक विवरण की पुष्टि की गई।",
          statusSource: "citizen_reported",
          eventAt: new Date(Date.now() - 3600000).toISOString(),
          recordedBy: "Citizen",
        },
        {
          id: "ev_" + Date.now() + "_2",
          applicationId: newAppId,
          stage: "citizen_verified",
          titleEn: "Field Mapping Reviewed & Confirmed",
          titleHi: "फ़ील्ड मैपिंग की समीक्षा एवं स्व-घोषणा",
          noteEn: "Citizen reviewed all fields and approved self-declaration.",
          noteHi: "नागरिक ने सभी फ़ील्ड्स की जांच की और स्व-घोषणा स्वीकृत की।",
          statusSource: "citizen_reported",
          eventAt: new Date(Date.now() - 1800000).toISOString(),
          recordedBy: "Citizen",
        },
        {
          id: "ev_" + Date.now() + "_3",
          applicationId: newAppId,
          stage: "submitted",
          titleEn: "Application Submitted to Portal",
          titleHi: "पोर्टल पर आवेदन जमा किया गया",
          noteEn: `Application reference ${ref} generated.`,
          noteHi: `आवेदन संदर्भ संख्या ${ref} दर्ज की गई।`,
          statusSource: statusSource as StatusSource,
          eventAt: new Date().toISOString(),
          recordedBy: "Citizen",
          sourceReferenceUrl: scheme.officialApplicationUrl,
        },
      ],
    };

    store.saveApplication(newApp);

    return NextResponse.json({ success: true, application: newApp });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
