import { NextResponse } from 'next/server';
import { store } from '@/lib/db/store';
import { AssistantRAGEngine } from '@/lib/assistant/ragEngine';
import { CitizenProfile } from '@/lib/db/models';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const query = (body.message || body.query || '').trim();
    const language = body.language === 'hi' ? 'hi' : 'en';
    const profileId = body.profileId || 'prof_demo_citizen';
    const isGuest = body.isGuest === true || profileId === 'GUEST';
    const schemeContext = body.schemeContext;

    if (!query) {
      return NextResponse.json(
        { error: 'Query or message string is required', reply: 'Please provide a question.' },
        { status: 400 }
      );
    }

    // Prepare profile for context
    let profile: CitizenProfile | undefined;
    if (!isGuest) {
      profile = store.getProfile(profileId) || store.getProfile('prof_demo_citizen');
    }

    // Default guest profile if unauthenticated
    if (!profile) {
      profile = {
        id: 'prof_guest_temp',
        ownerUserId: 'usr_guest',
        displayLabel: 'Guest Citizen',
        preferredLanguage: language,
        themePreference: 'system',
        isHouseholdHead: true,
        facts: {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    // If scheme-specific context is provided, handle scheme questions directly
    if (schemeContext && schemeContext.id) {
      const scheme = store.getScheme(schemeContext.id);
      const isHi = language === 'hi';
      const qLower = query.toLowerCase();

      if (scheme) {
        // Document questions
        if (
          qLower.includes('document') ||
          qLower.includes('कागज़') ||
          qLower.includes('दस्तावेज़') ||
          qLower.includes('certificate') ||
          qLower.includes('required')
        ) {
          const docs = scheme.requiredDocuments || [];
          const docsList = docs.map((d: string) => `• ${d.replace(/_/g, ' ').toUpperCase()}`).join('\n');
          const reply = isHi
            ? `**${scheme.nameHi} के लिए आवश्यक दस्तावेज़:**\n\n${docsList || '• आधार कार्ड\n• बैंक पासबुक (डीबीटी सक्रिय)\n• निवास प्रमाण पत्र\n• आय प्रमाण पत्र'}\n\nसभी दस्तावेज़ आवेदन से पहले अपने SAHAYAK दस्तावेज़ वॉल्ट में सुरक्षित रख सकते हैं।`
            : `**Required Documents for ${scheme.nameEn}:**\n\n${docsList || '• Aadhaar Card\n• Bank Passbook (DBT enabled)\n• Domicile Certificate\n• Income Certificate'}\n\nYou can keep these organized in your SAHAYAK Document Vault before applying.`;

          return NextResponse.json({
            success: true,
            reply,
            contentEn: reply,
            contentHi: reply,
            sources: [{ title: scheme.nameEn + ' Guidelines', url: scheme.officialInfoUrl, lastChecked: '2026-10-30' }],
          });
        }

        // Khasra / Survey Number questions
        if (qLower.includes('khasra') || qLower.includes('खसरा') || qLower.includes('survey')) {
          const reply = isHi
            ? `**खसरा / सर्वेक्षण संख्या क्या है?**\n\nखसरा नंबर राजस्व विभाग द्वारा ग्रामीण भूमि पार्सल को दिया जाने वाला विशिष्ट नंबर है। यह आपके भू-अभिलेख या जमाबंदी में अंकित होता है। मध्य प्रदेश में आप \`mpbhulekh.gov.in\` पर जाकर अपना खसरा नंबर देख सकते हैं।`
            : `**What is a Khasra / Survey Number?**\n\nA Khasra number is a unique survey number assigned to a rural land parcel by the Revenue Department. It is recorded in your land ownership record (Bhu-Abhilekh/Jamabandi). For MP, you can verify it at \`mpbhulekh.gov.in\`.`;
          return NextResponse.json({
            success: true,
            reply,
            contentEn: reply,
            contentHi: reply,
            sources: [{ title: 'Revenue Land Records Portal', url: 'https://mpbhulekh.gov.in', lastChecked: '2026-10-30' }],
          });
        }

        // Submission & Where to apply
        if (qLower.includes('where') || qLower.includes('submit') || qLower.includes('apply') || qLower.includes('कहाँ') || qLower.includes('आवेदन')) {
          const reply = isHi
            ? `**आवेदन कहाँ जमा करें?**\n\n${scheme.nameHi} के लिए आधिकारिक आवेदन **${scheme.officialApplicationUrl || scheme.officialInfoUrl}** पर ऑनलाइन जमा किया जा सकता है। आप अपने नजदीकी सीएससी (CSC) कियोस्क या ग्राम पंचायत कार्यालय में भी संपर्क कर सकते हैं।`
            : `**Where to Submit Application?**\n\nApplications for ${scheme.nameEn} are submitted on the official portal: **${scheme.officialApplicationUrl || scheme.officialInfoUrl}**. You may also visit your nearest CSC kiosk or Gram Panchayat office.`;
          return NextResponse.json({
            success: true,
            reply,
            contentEn: reply,
            contentHi: reply,
            sources: [{ title: 'Official Application Portal', url: scheme.officialApplicationUrl || scheme.officialInfoUrl, lastChecked: '2026-10-30' }],
          });
        }
      }
    }

    // Call the built-in deterministic RAG knowledge engine
    const answer = await AssistantRAGEngine.answerQuestion(query, profile, language);

    // Format response to support both data.reply and data.contentEn/Hi
    const replyText = language === 'hi' ? answer.contentHi : answer.contentEn;

    return NextResponse.json({
      success: true,
      reply: replyText,
      contentEn: answer.contentEn,
      contentHi: answer.contentHi,
      timestamp: answer.timestamp,
      sources: answer.sources || [],
      suggestedActions: answer.suggestedActions || [],
      escalationRequired: answer.escalationRequired,
    });
  } catch (error: any) {
    console.error('Assistant API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Internal Assistant error',
        reply: 'I encountered an error retrieving that answer. Please try asking again.',
      },
      { status: 500 }
    );
  }
}
