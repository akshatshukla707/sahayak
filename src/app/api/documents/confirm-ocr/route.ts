import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { requireProfile } from '@/lib/auth/citizenSession';
import { validFacts } from '@/lib/auth/profileValidation';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { documentId, profileId, confirmedFacts } = body;
    const access=requireProfile(request,profileId);if(access.error)return access.error;
    if(!validFacts(confirmedFacts))return NextResponse.json({error:'Invalid profile values.'},{status:400});

    if (!documentId || !profileId || !confirmedFacts) {
      return NextResponse.json({ error: "Missing documentId, profileId, or confirmedFacts" }, { status: 400 });
    }

    const ownedDocument = store.getDocuments(profileId).find((document) => document.id === documentId);
    if (!ownedDocument) {
      return NextResponse.json({ error: "Document not found for this profile" }, { status: 404 });
    }

    // Mark document as reviewed by citizen
    store.updateDocument(documentId, { reviewState: "reviewed_by_citizen" });

    // Update facts with document_extracted and citizen_reviewed provenance
    Object.entries(confirmedFacts).forEach(([key, val]) => {
      store.updateProfileFact(profileId, {
        key,
        value: val,
        provenance: ownedDocument.extractionState === 'extracted' ? "document_extracted" : "citizen_entered",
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
