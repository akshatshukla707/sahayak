import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { DocumentType } from "@/lib/db/models";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profileId") || "prof_demo_citizen";
    const docs = store.getDocuments(profileId);
    return NextResponse.json({ documents: docs });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { profileId = "prof_demo_citizen", documentType, filename, sizeBytes = 250000, mimeType = "application/pdf" } = body;

    if (!documentType || !filename) {
      return NextResponse.json({ error: "Missing documentType or filename" }, { status: 400 });
    }

    // Mock OCR draft extraction based on document type
    let extractedData: Record<string, any> = {};
    if (documentType === "land_record") {
      extractedData = {
        landholderName: "Ram Sevak Patel",
        khasraNumber: "142/2",
        areaHectares: 1.01,
        areaAcres: 2.5,
        state: "Madhya Pradesh",
        district: "Sehore",
      };
    } else if (documentType === "bank_passbook") {
      extractedData = {
        accountHolderName: "Ram Sevak Patel",
        bankName: "State Bank of India",
        branch: "Ashta, Sehore",
        ifscCode: "SBIN0001234",
        accountNumberMasked: "XXXXXX7890",
        dbtEnabled: true,
      };
    } else if (documentType === "income_certificate") {
      extractedData = {
        applicantName: "Ram Sevak Patel",
        annualIncomeCertified: 95000,
        issuingAuthority: "Tehsildar Ashta",
        validityYear: "2026-2027",
      };
    } else if (documentType === "aadhaar_card") {
      extractedData = {
        name: "Ram Sevak Patel",
        gender: "Male",
        yearOfBirth: 1980,
        state: "Madhya Pradesh",
        district: "Sehore",
      };
    } else {
      extractedData = {
        documentName: filename,
        verifiedStatus: "draft_extracted",
      };
    }

    const doc = store.addDocument({
      profileId,
      documentType: documentType as DocumentType,
      originalFilename: filename,
      mimeType,
      sizeBytes,
      extractionState: "extracted",
      reviewState: "pending_review",
      storageKey: `vault/${profileId}/${filename}`,
      extractedData,
    });

    return NextResponse.json({
      success: true,
      document: doc,
      notice: "OCR extracted details must be reviewed and confirmed by the citizen before applying to profile.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const documentId = searchParams.get("id");

    if (!documentId) {
      return NextResponse.json({ error: "Missing document id" }, { status: 400 });
    }

    const ok = store.deleteDocument(documentId);
    return NextResponse.json({ success: ok });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
