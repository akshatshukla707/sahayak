import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { ApplicationStage, StatusSource } from "@/lib/db/models";
import { requireProfile } from '@/lib/auth/citizenSession';

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const params = await Promise.resolve(props.params);
    const access=requireProfile(request);if(access.error)return access.error;
    const app = store.getApplication(params.id);
    if (!app) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }
    const ownerCheck=requireProfile(request,app.profileId);if(ownerCheck.error)return ownerCheck.error;

    const body = await request.json();
    const { stage, titleEn, titleHi, noteEn, noteHi, statusSource, recordedBy = "Citizen", profileId } = body;

    if (!profileId || app.profileId !== profileId) {
      return NextResponse.json({ error: "Application does not belong to this profile" }, { status: 403 });
    }

    if (!stage || !titleEn) {
      return NextResponse.json({ error: "Stage and title are required" }, { status: 400 });
    }

    const newEvent = {
      id: "ev_" + Date.now(),
      applicationId: app.id,
      stage: stage as ApplicationStage,
      titleEn,
      titleHi: titleHi || titleEn,
      noteEn: noteEn || "",
      noteHi: noteHi || "",
      statusSource: (statusSource || "citizen_reported") as StatusSource,
      eventAt: new Date().toISOString(),
      recordedBy,
    };

    app.timeline.push(newEvent);
    app.currentStage = stage as ApplicationStage;
    app.currentStatusSource = (statusSource || "citizen_reported") as StatusSource;
    app.lastUpdatedAt = new Date().toISOString();

    store.saveApplication(app);

    return NextResponse.json({ success: true, application: app, event: newEvent });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
