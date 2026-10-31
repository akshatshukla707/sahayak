import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { RulesEngine } from "@/lib/rules_engine/engine";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const params = await Promise.resolve(props.params);
    const scheme = store.getScheme(params.id);
    if (!scheme) {
      return NextResponse.json({ error: "Scheme not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profileId") || "prof_demo_citizen";
    const profile = store.getProfile(profileId) || store.getProfile("prof_demo_citizen")!;

    const ruleVersion = store.getRuleVersion(scheme.activeRuleVersionId);
    const sources = store.getSchemeSources(scheme.id);

    let assessment = null;
    if (ruleVersion) {
      assessment = RulesEngine.evaluateScheme({
        profile,
        ruleVersion,
        sourceUrl: scheme.officialInfoUrl,
      });
    }

    return NextResponse.json({
      scheme,
      ruleVersion,
      sources,
      assessment,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
