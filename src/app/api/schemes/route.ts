import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { RulesEngine } from "@/lib/rules_engine/engine";
import { requireProfile } from '@/lib/auth/citizenSession';

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const jurisdiction = searchParams.get("jurisdiction");
    const profileId = searchParams.get("profileId");
    const publicOnly = searchParams.get("publicOnly") === "true" || !profileId;

    let schemes = store.getSchemes();

    if (category && category !== "all") {
      schemes = schemes.filter((s) => s.category === category);
    }

    if (jurisdiction && jurisdiction !== "all") {
      schemes = schemes.filter((s) => s.jurisdictionType === jurisdiction);
    }

    const access = publicOnly ? undefined : requireProfile(request,profileId);
    if(access?.error)return access.error;
    const profile = access?.profile;

    // Annotate each scheme with deterministic evaluation result and sources
    const annotated = schemes.map((scheme) => {
      const rule = store.getRuleVersion(scheme.activeRuleVersionId);
      const sources = store.getSchemeSources(scheme.id);

      let assessment = null;
      if (rule && profile) {
        assessment = RulesEngine.evaluateScheme({
          profile,
          ruleVersion: rule,
          sourceUrl: scheme.officialInfoUrl,
        });
      }

      return {
        ...scheme,
        ruleVersion: rule,
        sources,
        assessment,
      };
    });

    return NextResponse.json({ schemes: annotated, personalized: Boolean(profile) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
