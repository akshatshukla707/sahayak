import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { requireCitizen } from '@/lib/auth/citizenSession';

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const access=requireCitizen(request);if(access.error)return access.error;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if(userId && userId!==access.user.id)return NextResponse.json({error:'Notifications not found.'},{status:404});
    if (!userId) return NextResponse.json({ notifications: [], unreadCount: 0, personalized: false });
    const notifications = store.getNotifications(access.user.id);
    const unreadCount = notifications.filter((n) => !n.read).length;

    return NextResponse.json({ notifications, unreadCount });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
