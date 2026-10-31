import { NextResponse } from 'next/server';
import {
  batchIngestTargets,
  RECOMMENDED_INGESTION_TARGETS,
  FIRECRAWL_DOMAIN_ALLOWLIST,
  IngestionTarget,
} from '@/lib/ingestion/firecrawl';

function checkAllowed(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return FIRECRAWL_DOMAIN_ALLOWLIST.some(
      (allowed: string) => hostname === allowed || hostname.endsWith('.' + allowed)
    );
  } catch {
    return false;
  }
}

export async function GET() {
  return NextResponse.json({
    allowlist: FIRECRAWL_DOMAIN_ALLOWLIST,
    recommendedTargets: RECOMMENDED_INGESTION_TARGETS,
    status: process.env.FIRECRAWL_API_KEY ? 'API_KEY_CONFIGURED' : 'DEMO_MODE',
  });
}

export async function POST(req: Request) {
  const apiKey = process.env.FIRECRAWL_API_KEY;

  const body = await req.json().catch(() => ({}));
  const targets: IngestionTarget[] = Array.isArray(body?.targets)
    ? body.targets
    : RECOMMENDED_INGESTION_TARGETS;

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

  // DEMO MODE: simulate a successful crawl when no API key is configured
  if (!apiKey) {
    const simulatedProposals = targets.map((t, idx) => ({
      id: `sim-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      url: t.url,
      title: t.schemeHint || t.description || new URL(t.url).hostname,
      schemeHint: t.schemeHint || null,
      status: "PENDING_REVIEW" as const,
      scrapedAt: new Date().toISOString(),
      previewLength: Math.floor(Math.random() * 8000) + 2000,
    }));

    return NextResponse.json({
      success: true,
      demoMode: true,
      notice: "🔶 DEMO MODE — No FIRECRAWL_API_KEY set. Showing simulated ingestion results. Add FIRECRAWL_API_KEY to .env.local to enable live crawling from official government portals.",
      runAt: new Date().toISOString(),
      totalAttempted: targets.length,
      totalSucceeded: targets.length,
      totalFailed: 0,
      processedCount: targets.length,
      stagingProposalCount: simulatedProposals.length,
      message: "All simulated results are in staging queue pending admin approval. No data has been committed to the scheme database.",
      results: targets.map((t) => ({
        url: t.url,
        success: true,
        title: t.schemeHint || t.description || new URL(t.url).hostname,
        error: null,
        scrapedAt: new Date().toISOString(),
      })),
      stagingProposals: simulatedProposals,
    });
  }

  // LIVE MODE: Real Firecrawl API
  const { results, stagingProposals } = await batchIngestTargets(targets, apiKey);

  return NextResponse.json({
    success: true,
    demoMode: false,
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
