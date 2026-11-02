import { NextResponse } from 'next/server';
import { requireDemoRole } from '@/lib/auth/serverAuthorization';
import { INDIAN_STATES_AND_UTS, CENTRAL_GOVERNMENT_METADATA } from '@/lib/db/geoRegistry';
import { store } from '@/lib/db/store';

export async function GET(request: Request) {
  const denied = requireDemoRole(request, 'admin');
  if (denied) return denied;
  try {
    const catalogue = store.getSchemes();
    const verifiedCentral = catalogue.filter((scheme) => scheme.jurisdictionType === 'central').length;
    const verifiedMP = catalogue.filter((scheme) => scheme.jurisdictionCode === 'MP').length;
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
