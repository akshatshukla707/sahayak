import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { requireCitizen } from '@/lib/auth/citizenSession';

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const access=requireCitizen(request);if(access.error)return access.error;
    const params = await Promise.resolve(props.params);
    const body = await request.json().catch(() => ({}));
    if (!body.userId) return NextResponse.json({ error: "User identity required" }, { status: 401 });
    if(body.userId!==access.user.id)return NextResponse.json({error:'Notification not found.'},{status:404});
    const marked = store.markNotificationRead(params.id, access.user.id);
    if (!marked) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    return NextResponse.json({ success: true, id: params.id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
