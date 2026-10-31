import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, language = "en" } = body;

    // Returns synthesis parameters for client-side Web Speech synthesis or provider adapter
    return NextResponse.json({
      supported: true,
      text,
      language: language === "hi" ? "hi-IN" : "en-IN",
      provider: "web_speech_api_adaptive",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
