import { NextResponse } from "next/server";
import { staffRole } from "./staffSession";

// Compatibility name retained; authorization now uses a signed, HttpOnly session.
export function requireDemoRole(request: Request, role: "admin" | "csc_operator") {
  const origin = request.headers.get("origin");
  if (request.method !== "GET" && origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (staffRole(request.headers.get("cookie")) !== role) return NextResponse.json({ error: "An authorized staff session is required." }, { status: 403 });
  return null;
}
