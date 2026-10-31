import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profileId") || "prof_demo_citizen";

    const profile = store.getProfile(profileId);
    const documents = store.getDocuments(profileId);
    const applications = store.getApplications(profileId);

    const exportPayload = {
      exportedAt: new Date().toISOString(),
      platform: "SAHAYAK Citizen Discovery & Application Assistant",
      profile,
      documents: documents.map((d) => ({
        type: d.documentType,
        filename: d.originalFilename,
        uploadedAt: d.uploadedAt,
        extractedData: d.extractedData,
      })),
      applications,
    };

    return new NextResponse(JSON.stringify(exportPayload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": 'attachment; filename="sahayak_citizen_data.json"',
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
