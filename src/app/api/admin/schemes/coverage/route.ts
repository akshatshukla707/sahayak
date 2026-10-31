import { NextResponse } from 'next/server';
import { INDIAN_STATES_AND_UTS, CENTRAL_GOVERNMENT_METADATA } from '@/lib/db/geoRegistry';
import { generateCentralSchemes, generateMadhyaPradeshSchemes } from '@/lib/db/schemesData';

export async function GET() {
  try {
    const centralBundle = generateCentralSchemes();
    const mpBundle = generateMadhyaPradeshSchemes();
    const verifiedCentral = centralBundle.schemes.length;
    const verifiedMP = mpBundle.schemes.length;
    const totalVerifiedSchemes = verifiedCentral + verifiedMP;

    const stateBreakdown = INDIAN_STATES_AND_UTS.map((entry) => ({
      code: entry.code,
      name: entry.name,
      nameHi: entry.nameHi,
      type: entry.type,
      officialPortal: entry.officialPortal,
      nodalDepartment: entry.nodalDepartment,
      coverageStatus: entry.coverageStatus,
      verifiedCount: entry.code === 'MP' ? verifiedMP : entry.verifiedSchemesCount,
      activeCount: entry.activeSchemesCount,
      coveragePercentage: Math.round(
        ((entry.code === 'MP' ? verifiedMP : entry.verifiedSchemesCount) / entry.activeSchemesCount) * 100
      ),
    }));

    return NextResponse.json({
      success: true,
      summary: {
        totalJurisdictions: INDIAN_STATES_AND_UTS.length + 1,
        statesCount: 28,
        utsCount: 8,
        centralGovernmentSchemes: verifiedCentral,
        stateSchemes: verifiedMP,
        totalProductionVerified: totalVerifiedSchemes,
        statutoryAuditStatus: 'VERIFIED_GROUNDED_IN_ACTS',
      },
      central: {
        ...CENTRAL_GOVERNMENT_METADATA,
        verifiedCount: verifiedCentral,
      },
      jurisdictions: stateBreakdown,
    });
  } catch (error) {
    console.error('Failed to get schemes coverage:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
