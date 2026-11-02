import { NextResponse } from 'next/server';
import {
  batchIngestTargets,
  RECOMMENDED_INGESTION_TARGETS,
  FIRECRAWL_DOMAIN_ALLOWLIST,
  IngestionTarget,
  isDomainAllowed,
} from '@/lib/ingestion/firecrawl';
import { requireDemoRole } from '@/lib/auth/serverAuthorization';
import { store } from '@/lib/db/store';
import { registerSource, recordIngestion } from '@/lib/ingestion/knowledgeStore';

function checkAllowed(url: string): boolean {
  return isDomainAllowed(url);
}

export async function GET(request: Request) {
  const denied = requireDemoRole(request, 'admin');
  if (denied) return denied;
  return NextResponse.json({
    allowlist: FIRECRAWL_DOMAIN_ALLOWLIST,
    recommendedTargets: RECOMMENDED_INGESTION_TARGETS,
    status:
      process.env.FIRECRAWL_ENABLED !== 'false' && process.env.FIRECRAWL_API_KEY
        ? 'API_KEY_CONFIGURED'
        : process.env.FIRECRAWL_ENABLED !== 'false'
          ? 'API_KEY_MISSING'
          : 'DISABLED',
  });
}

export async function POST(req: Request) {
  const denied = requireDemoRole(req, 'admin');
  if (denied) return denied;
  if (process.env.FIRECRAWL_ENABLED === 'false') {
    return NextResponse.json(
      { success: false, error: 'Firecrawl ingestion is disabled. Set FIRECRAWL_ENABLED=true to enable it.' },
      { status: 503 }
    );
  }
  const apiKey = process.env.FIRECRAWL_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        success: false,
        error: 'FIRECRAWL_API_KEY environment variable is not set. Add it to .env.local.',
        simulatedRun: true,
        allowlist: FIRECRAWL_DOMAIN_ALLOWLIST,
      },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const targets: IngestionTarget[] = Array.isArray(body?.targets)
    ? body.targets
    : RECOMMENDED_INGESTION_TARGETS;
  if (targets.length > 5 || targets.some(t => !t || typeof t.url !== 'string' || t.url.length > 2048)) return NextResponse.json({error:'Supply up to five valid source URLs.'},{status:400});

  const blockedTargets = targets.filter((t) => !checkAllowed(t.url));
  if (blockedTargets.length > 0) {
    return NextResponse.json(
      {
        success: false,
        error: 'One or more targets are not in the approved domain allowlist.',
        blockedUrls: blockedTargets.map((t) => t.url),
        allowlist: FIRECRAWL_DOMAIN_ALLOWLIST,
      },
      { status: 403 }
    );
  }

  targets.forEach(t => registerSource(t.url,t.schemeHint || new URL(t.url).hostname));
  const { results, stagingProposals } = await batchIngestTargets(targets, apiKey);
  results.forEach(recordIngestion);
  stagingProposals.forEach((proposal) => store.saveIngestionStaging(proposal));

  return NextResponse.json({
    success: true,
    runAt: new Date().toISOString(),
    totalAttempted: targets.length,
    totalSucceeded: results.filter((r) => r.success).length,
    totalFailed: results.filter((r) => !r.success).length,
    stagingProposalCount: stagingProposals.length,
    message:
      'All successful results are in staging queue pending admin approval. No data has been committed to the scheme database.',
    results: results.map((r) => ({
      url: r.url,
      success: r.success,
      title: r.title,
      error: r.error,
      scrapedAt: r.scrapedAt,
    })),
    stagingProposals: stagingProposals.map((p) => ({
      id: p.id,
      url: p.url,
      title: p.title,
      schemeHint: p.schemeHint,
      scrapedAt: p.scrapedAt,
      status: p.status,
      previewLength: p.rawMarkdown.length,
    })),
  });
}
