import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { documentId, profileId, confirmedFacts } = body;

    if (!documentId || !profileId || !confirmedFacts) {
      return NextResponse.json({ error: "Missing documentId, profileId, or confirmedFacts" }, { status: 400 });
    }

    // Mark document as reviewed by citizen
    store.updateDocument(documentId, { reviewState: "reviewed_by_citizen" });

    // Update facts with document_extracted and citizen_reviewed provenance
    Object.entries(confirmedFacts).forEach(([key, val]) => {
      store.updateProfileFact(profileId, {
        key,
        value: val,
        provenance: "document_extracted",
        verificationStatus: "reviewed_by_citizen",
        sourceDocumentId: documentId,
      });
    });

    const updatedProfile = store.getProfile(profileId);
    return NextResponse.json({ success: true, profile: updatedProfile });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
