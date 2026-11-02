import { store } from "../db/store";
import { RulesEngine } from "../rules_engine/engine";
import type { CitizenProfile, Scheme } from "../db/models";
import { converse } from "./conversation.cjs";

export interface AssistantMessage {
  id: string;
  sender: "user" | "assistant" | "system";
  contentEn: string;
  contentHi: string;
  timestamp: string;
  sources?: { title: string; url: string; lastChecked: string }[];
  suggestedActions?: { labelEn: string; labelHi: string; url: string }[];
  escalationRequired?: boolean;
  failed?: boolean;
}

export class AssistantRAGEngine {
  static async answerQuestion(query: string, profile: CitizenProfile, language: "en" | "hi" = "en", history: AssistantMessage[] = [], schemeId?: string): Promise<AssistantMessage> {
    // Conversation facts are transient. Never inherit the seeded farmer profile.
    const evaluate = (scheme: Scheme, explicitFacts: Record<string, string | number | boolean>) => {
      const facts: CitizenProfile["facts"] = {};
      for (const [key, value] of Object.entries(explicitFacts)) {
        facts[key] = { id: key, key, profileId: profile.id, value, valueType: typeof value as "string" | "number" | "boolean", provenance: "citizen_entered", verificationStatus: "unverified", collectedAt: new Date().toISOString(), lastConfirmedAt: new Date().toISOString(), purpose: "Current conversation only" };
      }
      const rule = store.getRuleVersion(scheme.activeRuleVersionId);
      if (!rule) return "rules_need_verification";
      return RulesEngine.evaluateScheme({ profile: { ...profile, facts }, ruleVersion: rule, sourceUrl: scheme.officialInfoUrl }).outcome;
    };
    const result = converse(query, history, store.getSchemes(), evaluate, schemeId);
    return {
      id: crypto.randomUUID(), sender: "assistant", contentEn: result.contentEn,
      contentHi: result.contentHi, timestamp: new Date().toISOString(), sources: result.sources,
    };
  }
}
