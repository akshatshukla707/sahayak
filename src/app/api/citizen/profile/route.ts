import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profileId");
    const role = searchParams.get("role") || "citizen";

    if (profileId) {
      const profile = store.getProfile(profileId);
      if (!profile) {
        return NextResponse.json({ error: "Profile not found" }, { status: 404 });
      }
      const user = store.getUser(profile.ownerUserId) || {
        id: profile.ownerUserId,
        name: profile.displayLabel,
        identifier: "citizen",
        role: "citizen" as const,
        createdAt: profile.createdAt,
      };
      return NextResponse.json({ user, profile, activeRole: role });
    }

    // Default: return demo citizen
    const profile = store.getProfile("prof_demo_citizen");
    const user = store.getUser("usr_demo_citizen");
    return NextResponse.json({ user, profile, activeRole: role });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      phone,
      state,
      district,
      occupation,
      gender,
      annualIncome,
      age,
      category,
      landHoldingAcres,
      residenceType,
    } = body;

    if (!name || !phone) {
      return NextResponse.json({ error: "Name and phone number are required" }, { status: 400 });
    }

    // Create or get user
    const user = store.getOrCreateUser(phone, name, "citizen");

    // Check if user already has an active profile
    const existingProfile = store.getProfileByUserId(user.id);
    if (existingProfile) {
      const factsToUpdate: Record<string, { value: any; valueType: string }> = {};
      if (state) factsToUpdate.state = { value: state, valueType: "string" };
      if (district) factsToUpdate.district = { value: district, valueType: "string" };
      if (occupation) factsToUpdate.occupation = { value: occupation, valueType: "string" };
      if (gender) factsToUpdate.gender = { value: gender, valueType: "string" };
      if (annualIncome !== undefined) factsToUpdate.annual_income = { value: Number(annualIncome), valueType: "number" };
      if (age !== undefined) factsToUpdate.age = { value: Number(age), valueType: "number" };
      if (category) factsToUpdate.category = { value: category, valueType: "string" };
      if (residenceType) factsToUpdate.residence_type = { value: residenceType, valueType: "string" };
      if (landHoldingAcres !== undefined && landHoldingAcres !== "") {
        factsToUpdate.land_holding_acres = { value: Number(landHoldingAcres), valueType: "number" };
        factsToUpdate.owns_cultivable_land = { value: true, valueType: "boolean" };
        factsToUpdate.is_farmer = { value: true, valueType: "boolean" };
      }

      for (const [key, data] of Object.entries(factsToUpdate)) {
        store.updateProfileFact(existingProfile.id, {
          key,
          value: data.value,
          valueType: data.valueType as any,
          provenance: "citizen_entered",
          verificationStatus: "reviewed_by_citizen",
        });
      }

      const updatedProfile = store.getProfile(existingProfile.id);
      return NextResponse.json({ success: true, user, profile: updatedProfile, isNew: false });
    }

    // Create new profile with facts
    const facts: Record<string, { value: any; valueType: "string" | "number" | "boolean" }> = {};
    if (state) facts.state = { value: state, valueType: "string" };
    if (district) facts.district = { value: district, valueType: "string" };
    if (occupation) facts.occupation = { value: occupation, valueType: "string" };
    if (gender) facts.gender = { value: gender, valueType: "string" };
    if (annualIncome !== undefined) facts.annual_income = { value: Number(annualIncome), valueType: "number" };
    if (age !== undefined) facts.age = { value: Number(age), valueType: "number" };
    if (category) facts.category = { value: category, valueType: "string" };
    if (residenceType) facts.residence_type = { value: residenceType, valueType: "string" };
    if (landHoldingAcres !== undefined && landHoldingAcres !== "") {
      facts.land_holding_acres = { value: Number(landHoldingAcres), valueType: "number" };
      facts.owns_cultivable_land = { value: true, valueType: "boolean" };
      facts.is_farmer = { value: true, valueType: "boolean" };
    }

    const newProfile = store.createProfile(user.id, name, facts);

    return NextResponse.json({ success: true, user, profile: newProfile, isNew: true }, { status: 201 });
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
