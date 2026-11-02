import { NextResponse } from "next/server";
import { store } from "@/lib/db/store";
import { RulesEngine } from "@/lib/rules_engine/engine";
import { AdaptiveQuestionnaireEngine } from "@/lib/questionnaire/adaptiveSelector";
import { requireProfile } from '@/lib/auth/citizenSession';

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { profileId, schemeId, isGuest } = body;
    const access=requireProfile(request,profileId);if(access.error)return access.error;

    // ——— GUEST INVARIANT: never return personalised eligibility for guests ———
    if (isGuest === true || profileId === "GUEST") {
      return NextResponse.json(
        {
          status: "AUTHENTICATION_REQUIRED",
          message:
            "Sign in to check your personalised eligibility. Guest users cannot receive eligibility verdicts.",
          messageHi:
            "व्यक्तिगत पात्रता जांचने के लिए साइन इन करें। अतिथि उपयोगकर्ताओं को पात्रता निर्धारण नहीं मिलता।",
        },
        { status: 401 }
      );
    }

    if (!profileId) {
      return NextResponse.json(
        {
          status: "AUTHENTICATION_REQUIRED",
          message: "Sign in to check your personalised eligibility.",
          messageHi: "व्यक्तिगत पात्रता जांचने के लिए साइन इन करें।",
        },
        { status: 401 }
      );
    }

    const profile = store.getProfile(profileId);
    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const schemes = schemeId ? [store.getScheme(schemeId)!].filter(Boolean) : store.getSchemes();
    const activeRules = schemes
      .map((s) => store.getRuleVersion(s.activeRuleVersionId))
      .filter((r): r is NonNullable<typeof r> => r !== undefined);

    const assessments = schemes.map((scheme) => {
      const rule = store.getRuleVersion(scheme.activeRuleVersionId);
      if (!rule) {
        return {
          schemeId: scheme.id,
          schemeNameEn: scheme.nameEn,
          schemeNameHi: scheme.nameHi,
          outcome: "rules_need_verification",
          conditionResults: [],
          missingFactKeys: [],
        };
      }
      const evalRes = RulesEngine.evaluateScheme({
        profile,
        ruleVersion: rule,
        sourceUrl: scheme.officialInfoUrl,
      });

      return {
        ...evalRes,
        schemeNameEn: scheme.nameEn,
        schemeNameHi: scheme.nameHi,
        schemeCategory: scheme.category,
      };
    });

    // Generate adaptive next questions based on unresolved facts
    const nextQuestions = AdaptiveQuestionnaireEngine.getNextQuestions(profile, activeRules, 3);

    return NextResponse.json({
      profileId: profile.id,
      assessments,
      nextQuestions,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
