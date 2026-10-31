import { NextRequest, NextResponse } from "next/server";
import { sahayakStore } from "@/lib/db/store";
import { SchemeUpdateProposal } from "@/lib/db/models";

export const dynamic = "force-dynamic";

const SIMULATED_SOURCE_CHANGES = [
  {
    schemeId: "scheme_central_pm_kisan",
    sourceUrl: "https://pmkisan.gov.in/Documents/OperationalGuidelines_Nov2026.pdf",
    sourceTitle: "Department of Agriculture Press Release Ref 14/2026",
    changeType: "document_added" as const,
    summaryEn: "Mandatory Aadhaar-NPCI DBT bank account seeding and digital land registry verification status update.",
    summaryHi: "बैंक खाते में आधार-एनपीसीआई (NPCI) डीबीटी सीडिंग और लैंड सीडिंग स्थिति का अनिवार्य सत्यापन।",
    oldRule: { landSeedingMandatory: false, npciActive: false },
    newRule: { landSeedingMandatory: true, npciActive: true },
  },
  {
    schemeId: "scheme_mp_ladli_behna",
    sourceUrl: "https://cmladlibehna.mp.gov.in/Circular_Nov2026.pdf",
    sourceTitle: "MP Women and Child Development Department Circular",
    changeType: "age_criterion_change" as const,
    summaryEn: "Proposed relaxation of self-declaration threshold and addition of single women above 50.",
    summaryHi: "स्व-घोषणा सीमा में छूट और 50 वर्ष से अधिक आयु की अविवाहित महिलाओं को शामिल करने का प्रस्ताव।",
    oldRule: { eligibleMaritalStatus: ["married", "widowed", "divorced", "separated"] },
    newRule: { eligibleMaritalStatus: ["married", "widowed", "divorced", "separated", "unmarried_above_50"] },
  },
  {
    schemeId: "scheme_central_pm_jay",
    sourceUrl: "https://pmjay.gov.in/Nov2026_BeneficiaryGuidelines.pdf",
    sourceTitle: "National Health Authority Operational Memo Ref 88/2026",
    changeType: "income_limit_update" as const,
    summaryEn: "Ayushman Bharat coverage ceiling extension to all senior citizens aged 70+ irrespective of family income criteria.",
    summaryHi: "70 वर्ष या उससे अधिक आयु के सभी वरिष्ठ नागरिकों को पारिवारिक आय सीमा से परे ₹5 लाख तक का निःशुल्क कैशलेस कवर।",
    oldRule: { seniorCitizenFreeCover: false, incomeCeiling: 250000 },
    newRule: { seniorCitizenFreeCover: true, incomeCeiling: "exempt_for_70_plus" },
  },
];

export async function POST(req: NextRequest) {
  try {
    const store = sahayakStore;
    const existingProposals = store.getUpdateProposals();
    const createdProposals: any[] = [];

    for (const change of SIMULATED_SOURCE_CHANGES) {
      const already = existingProposals.find((p) => p.sourceUrl === change.sourceUrl);
      if (already) {
        createdProposals.push({ ...already, alreadyExists: true });
        continue;
      }

      const proposal: SchemeUpdateProposal = {
        id: `prop_scan_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        schemeId: change.schemeId,
        sourceUrl: change.sourceUrl,
        detectedAt: new Date().toISOString(),
        sourceTitle: change.sourceTitle,
        changeType: change.changeType,
        summaryEn: change.summaryEn,
        summaryHi: change.summaryHi,
        oldRuleSnapshotJson: change.oldRule,
        proposedRuleSnapshotJson: change.newRule,
        status: "pending_review",
      };

      store.createUpdateProposal(proposal);
      store.addAuditEvent({
        actorId: "sys_source_watchdog",
        actorRole: "system",
        action: "SOURCE_CHANGE_DETECTED",
        objectType: "SchemeSource",
        objectId: change.schemeId,
        details: `Official source watchdog detected update for ${change.sourceTitle}: ${change.summaryEn}`,
      });

      createdProposals.push(proposal);
    }

    return NextResponse.json({
      success: true,
      scanned: SIMULATED_SOURCE_CHANGES.length,
      newProposals: createdProposals.filter((p) => !p.alreadyExists).length,
      proposals: createdProposals,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
