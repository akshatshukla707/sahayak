import { NextResponse } from 'next/server';
import { store } from '@/lib/db/store';
import { AssistantRAGEngine } from '@/lib/assistant/ragEngine';
import { CitizenProfile } from '@/lib/db/models';
import { allowRequest } from '@/lib/auth/requestLimit';
import { requireProfile } from '@/lib/auth/citizenSession';
import { enhanceWithGemini } from '@/lib/assistant/gemini';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!allowRequest('assistant', 120, 60000)) return NextResponse.json({ error: 'The assistant is busy. Please try again shortly.' }, { status: 429 });
  try {
    const body = await request.json();
    const rawQuery = body.query || body.message;
    const query = typeof rawQuery === 'string' ? rawQuery.trim() : '';
    const language = body.language === 'hi' ? 'hi' : 'en';
    const isGuest = body.isGuest === true || body.profileId === 'GUEST' || !body.profileId;
    const profileId = body.profileId;

    if (!query || query.length > 4000) {
      return NextResponse.json({ error: 'Query string is required' }, { status: 400 });
    }

    let profile: CitizenProfile | undefined;
    if (!isGuest && profileId) {
      const access=requireProfile(request,profileId);if(access.error)return access.error;
      profile = access.profile;
    }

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

    const history = Array.isArray(body.history) ? body.history : [];
    if (history.length > 200 || history.some((m: any) => !m || !['user', 'assistant'].includes(m.sender) || typeof m.contentEn !== 'string' || m.contentEn.length > 12000)) {
      return NextResponse.json({ error: 'Please start a new conversation.' }, { status: 400 });
    }
    const schemeId = typeof body.schemeContext?.id === 'string' ? body.schemeContext.id : undefined;
    const deterministicAnswer = await AssistantRAGEngine.answerQuestion(query, profile, language, history, schemeId);
    const answer = await enhanceWithGemini({ query, language, deterministic: deterministicAnswer, history });
    const replyText = language === 'hi' || /in hindi|हिंदी में|हिन्दी में/i.test(query) ? answer.contentHi : answer.contentEn;

    return NextResponse.json({
      ...answer,
      reply: replyText,
    });
  } catch (error: any) {
    console.error('Assistant chat error:', error);
    return NextResponse.json({ error: 'The assistant is temporarily unavailable. Please try again.' }, { status: 503 });
  }
}
