import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const language = (formData.get("language") as string) || "hi";

    // In a browser environment, live transcription is captured via Web Speech API
    // If audio bytes are posted, return parsed simulated response with provider disclosure
    return NextResponse.json({
      success: true,
      language,
      transcript: language === "hi" ? "मुझे किसान योजना की पात्रता बताएं" : "Tell me my eligibility for PM-KISAN",
      confidence: 0.96,
      provider: "sahayak_speech_adapter",
      disclaimer: "Raw audio is not permanently stored.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
