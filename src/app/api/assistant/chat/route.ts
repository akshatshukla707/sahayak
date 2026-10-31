import { NextResponse } from 'next/server';
import { store } from '@/lib/db/store';
import { AssistantRAGEngine } from '@/lib/assistant/ragEngine';
import { CitizenProfile } from '@/lib/db/models';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const query = (body.query || body.message || '').trim();
    const language = body.language === 'hi' ? 'hi' : 'en';
    const profileId = body.profileId || 'prof_demo_citizen';
    const isGuest = body.isGuest === true || profileId === 'GUEST';

    if (!query) {
      return NextResponse.json({ error: 'Query string is required' }, { status: 400 });
    }

    let profile: CitizenProfile | undefined;
    if (!isGuest) {
      profile = store.getProfile(profileId) || store.getProfile('prof_demo_citizen');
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

    const answer = await AssistantRAGEngine.answerQuestion(query, profile, language);
    const replyText = language === 'hi' ? answer.contentHi : answer.contentEn;

    return NextResponse.json({
      ...answer,
      reply: replyText,
    });
  } catch (error: any) {
    console.error('Assistant chat error:', error);
    return NextResponse.json({ error: error?.message || 'Chat service error' }, { status: 500 });
  }
}
