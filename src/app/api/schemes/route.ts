import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { RulesEngine } from "@/lib/rules_engine/engine";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const jurisdiction = searchParams.get("jurisdiction");
    const profileId = searchParams.get("profileId");
    const isGuest = !profileId || profileId === "guest";

    let schemes = store.getSchemes();

    if (category && category !== "all") {
      schemes = schemes.filter((s) => s.category === category);
    }

    if (jurisdiction && jurisdiction !== "all") {
      schemes = schemes.filter((s) => s.jurisdictionType === jurisdiction);
    }

    // Annotate each scheme with deterministic evaluation result and sources
    const annotated = schemes.map((scheme) => {
      const rule = store.getRuleVersion(scheme.activeRuleVersionId);
      const sources = store.getSchemeSources(scheme.id);

      // For guest users or when no profileId is provided, return schemes without assessment
      let assessment = null;
      if (!isGuest && rule) {
        const profile = store.getProfile(profileId!) || store.getProfile("prof_demo_citizen")!;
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

    return NextResponse.json({ schemes: annotated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
