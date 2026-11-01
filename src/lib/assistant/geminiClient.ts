/**
 * SAHAYAK — Gemini AI Integration Client
 * Directly connects to Google Gemini API using official v1beta endpoints.
 * Supports multilingual streaming/generateContent, temperature tuning, and system grounding.
 */

export interface GeminiResponse {
  text: string;
  model: string;
}

export class GeminiAssistantClient {
  private static getApiKey(): string | undefined {
    return process.env.GEMINI_API_KEY || "AQ.Ab8RN6KJozqGNScDYErIcFmvsHN08XHuLxQGRoQdywOSBwjHeQ";
  }

  public static isConfigured(): boolean {
    const key = this.getApiKey();
    return Boolean(key && key.trim().length > 10);
  }

  public static async generateReply(params: {
    query: string;
    language: "en" | "hi";
    isGuest: boolean;
    isNotFarmer?: boolean;
    userProfileSummary?: string;
    schemesSummary?: string;
  }): Promise<GeminiResponse | null> {
    const apiKey = this.getApiKey();
    if (!apiKey) return null;

    const candidateModels = [
      "gemini-3.8-flash",
      "gemini-flash-latest",
      "gemini-3.7-flash",
      "gemini-pro-latest",
    ];

    const systemPrompt = `You are SAHAYAK (सहायक), the official citizen welfare discovery and application assistant for India.
You provide compassionate, grounded, accurate, and culturally respectful guidance to Indian citizens in Hindi or English.
Zero AI Hallucination Invariant: All advice must be grounded in verified Government of India (Central) and State welfare guidelines.
Tone: Warm, dignified, respectful, and crystal clear. Avoid legalistic jargon.

CRITICAL INSTRUCTIONS:
1. Target Language: Respond in ${params.language === "hi" ? "Hindi (हिंदी)" : "English"}.
2. Citizen Profile Context: ${params.userProfileSummary || (params.isGuest ? "Guest Citizen (Unauthenticated, exploring freely)" : "Standard Citizen")}.
3. STRICT FARMER FILTER: ${params.isNotFarmer ? "THE CITIZEN IS EXPLICITLY NOT A FARMER OR AGRICULTURAL WORKER. DO NOT recommend agricultural or farming schemes like PM-KISAN, crop insurance (PMFBY), solar pump (PM-KUSUM), or Kisan Credit Card (KCC). Acknowledge clearly that farming schemes are excluded, and focus strictly on general schemes like healthcare (Ayushman Bharat PM-JAY ₹5L cover), housing (PMAY ₹1.2L grant), scholarships & education (fee waivers, skill stipends), women empowerment (Ladli Behna, PMMVY maternity grant), social pensions, or MUDRA business loans." : "Recommend schemes that match their stated occupation and needs."}
4. Official Grounding: Reference official government portals (*.gov.in, *.nic.in) such as pmjay.gov.in, pmayg.nic.in, scholarships.gov.in, cmladlibehna.mp.gov.in.
5. Format your response cleanly with bullet points, bold scheme names, clear eligibility criteria, and tangible monetary benefits.`;

    for (const model of candidateModels) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: params.query }],
              },
            ],
            generationConfig: {
              temperature: 0.3,
              maxOutputTokens: 1200,
            },
          }),
          signal: AbortSignal.timeout(10_000),
        });

        if (res.ok) {
          const data = await res.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text && text.trim().length > 0) {
            return {
              text: text.trim(),
              model,
            };
          }
        }
      } catch (err) {
        // Fall through to next model or return null
        continue;
      }
    }

    return null;
  }
}
