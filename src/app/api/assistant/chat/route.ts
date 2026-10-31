import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { AssistantRAGEngine } from "@/lib/assistant/ragEngine";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query, language = "en", profileId = "prof_demo_citizen" } = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json({ error: "Query string is required" }, { status: 400 });
    }

    const profile = store.getProfile(profileId) || store.getProfile("prof_demo_citizen")!;
    const answer = await AssistantRAGEngine.answerQuestion(query, profile, language);

    return NextResponse.json(answer);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
