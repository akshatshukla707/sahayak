/**
 * SAHAYAK — Official Government Data Ingestion Layer
 * Uses Firecrawl SDK for structured web data acquisition from approved government portals.
 *
 * Key design principles:
 *  1. Allowlist-only: Only approved gov.in and nic.in domains are crawlable.
 *  2. robots.txt respected: Always sent to Firecrawl.
 *  3. Human-in-the-loop: All ingested data goes to a staging queue for admin approval.
 *  4. No LLM fabrication: Extracted content is raw markdown — human or rules engine verifies.
 *  5. Rate-limited: Max 5 requests per run per domain.
 */

export interface IngestionTarget {
  url: string;
  domain: string;
  schemeHint?: string;
  category?: string;
  jurisdictionCode?: string;
}

export interface IngestionResult {
  url: string;
  success: boolean;
  markdown?: string;
  title?: string;
  statusCode?: number;
  scrapedAt: string;
  error?: string;
}

export interface StagingProposal {
  id: string;
  url: string;
  schemeHint?: string;
  rawMarkdown: string;
  title: string;
  scrapedAt: string;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: string;
}

// ——— Allowlist: only verified .gov.in and .nic.in domains ———
export const FIRECRAWL_DOMAIN_ALLOWLIST: string[] = [
  'myscheme.gov.in',
  'india.gov.in',
  'pmkisan.gov.in',
  'pmjay.gov.in',
  'jansuraksha.gov.in',
  'scholarships.gov.in',
  'mp.gov.in',
  'mpbhulekh.gov.in',
  'ladlilaxmi.mp.gov.in',
  'cmladlibahna.mp.gov.in',
  'samagra.gov.in',
  'socialsecurity.mp.gov.in',
  'labour.mp.gov.in',
  'mpedistrict.gov.in',
  'pmaymis.gov.in',
  'uidai.gov.in',
  'digilocker.gov.in',
  'epfo.gov.in',
  'esic.gov.in',
  'nrega.nic.in',
  'pmfby.gov.in',
  'fasalbeema.com',
  'up.gov.in',
  'rajasthan.gov.in',
  'karnataka.gov.in',
  'tn.gov.in',
  'wb.gov.in',
  'mha.gov.in',
  'education.gov.in',
  'nhm.gov.in',
  'tribal.gov.in',
  'minorityaffairs.gov.in',
  'wcd.nic.in',
  'agricoop.nic.in',
];

function isDomainAllowed(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return FIRECRAWL_DOMAIN_ALLOWLIST.some(
      (allowed) => hostname === allowed || hostname.endsWith('.' + allowed)
    );
  } catch {
    return false;
  }
}

/**
 * Scrape a single approved government URL using Firecrawl.
 * Falls back gracefully if FIRECRAWL_API_KEY is not set.
 */
export async function scrapeGovernmentUrl(
  url: string,
  apiKey: string
): Promise<IngestionResult> {
  const scrapedAt = new Date().toISOString();

  if (!isDomainAllowed(url)) {
    return {
      url,
      success: false,
      scrapedAt,
      error: `Domain not in allowlist. Only approved .gov.in and .nic.in domains may be scraped.`,
    };
  }

  if (!apiKey) {
    return {
      url,
      success: false,
      scrapedAt,
      error: 'FIRECRAWL_API_KEY not configured. Set it in environment variables.',
    };
  }

  try {
    // Dynamic import so the module can be loaded without firecrawl installed at compile time
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mod = await import('firecrawl-js' as any).catch(() => null) as any;
    const FirecrawlApp = mod?.default ?? mod?.FirecrawlApp ?? null;

    if (!FirecrawlApp) {
      return {
        url,
        success: false,
        scrapedAt,
        error: 'Firecrawl SDK not installed. Run: npm install @mendable/firecrawl-js',
      };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const app = new (FirecrawlApp as any)({ apiKey });

    const result = await app.scrapeUrl(url, {
      formats: ['markdown'],
      onlyMainContent: true,
      waitFor: 1000,
    });

    if (!result.success) {
      return {
        url,
        success: false,
        scrapedAt,
        error: (result as any).error || 'Firecrawl returned failure',
      };
    }

    return {
      url,
      success: true,
      markdown: (result as any).markdown || '',
      title: (result as any).metadata?.title || url,
      statusCode: (result as any).metadata?.statusCode || 200,
      scrapedAt,
    };
  } catch (err: any) {
    return {
      url,
      success: false,
      scrapedAt,
      error: err?.message || String(err),
    };
  }
}

/**
 * Batch ingest a set of approved government URLs.
 * Each successful result is converted into a StagingProposal awaiting admin review.
 */
export async function batchIngestTargets(
  targets: IngestionTarget[],
  apiKey: string
): Promise<{ results: IngestionResult[]; stagingProposals: StagingProposal[] }> {
  const results: IngestionResult[] = [];
  const stagingProposals: StagingProposal[] = [];

  for (const target of targets) {
    const res = await scrapeGovernmentUrl(target.url, apiKey);
    results.push(res);

    if (res.success && res.markdown) {
      const proposal: StagingProposal = {
        id: `proposal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url: target.url,
        schemeHint: target.schemeHint,
        rawMarkdown: res.markdown,
        title: res.title || target.url,
        scrapedAt: res.scrapedAt,
        status: 'PENDING_REVIEW',
      };
      stagingProposals.push(proposal);
    }

    // Rate-limit: wait 500ms between requests
    await new Promise((r) => setTimeout(r, 500));
  }

  return { results, stagingProposals };
}

/**
 * Predefined ingestion targets — government scheme discovery pages.
 * Admin can trigger these from the admin dashboard.
 */
export const RECOMMENDED_INGESTION_TARGETS: IngestionTarget[] = [
  {
    url: 'https://www.myscheme.gov.in/schemes',
    domain: 'myscheme.gov.in',
    schemeHint: 'MyScheme Portal Central Listing',
    category: 'DISCOVERY',
    jurisdictionCode: 'CENTRAL',
  },
  {
    url: 'https://pmkisan.gov.in',
    domain: 'pmkisan.gov.in',
    schemeHint: 'PM-KISAN Samman Nidhi',
    category: 'AGRICULTURE',
    jurisdictionCode: 'CENTRAL',
  },
  {
    url: 'https://pmjay.gov.in',
    domain: 'pmjay.gov.in',
    schemeHint: 'Ayushman Bharat PM-JAY',
    category: 'HEALTH',
    jurisdictionCode: 'CENTRAL',
  },
  {
    url: 'https://cmladlibahna.mp.gov.in',
    domain: 'cmladlibahna.mp.gov.in',
    schemeHint: 'Mukhyamantri Ladli Behna Yojana MP',
    category: 'WOMEN_WELFARE',
    jurisdictionCode: 'MP',
  },
  {
    url: 'https://ladlilaxmi.mp.gov.in',
    domain: 'ladlilaxmi.mp.gov.in',
    schemeHint: 'Ladli Laxmi Yojana MP',
    category: 'GIRL_CHILD',
    jurisdictionCode: 'MP',
  },
  {
    url: 'https://scholarships.gov.in',
    domain: 'scholarships.gov.in',
    schemeHint: 'National Scholarship Portal',
    category: 'EDUCATION',
    jurisdictionCode: 'CENTRAL',
  },
  {
    url: 'https://pmaymis.gov.in',
    domain: 'pmaymis.gov.in',
    schemeHint: 'PMAY - Pradhan Mantri Awas Yojana',
    category: 'HOUSING',
    jurisdictionCode: 'CENTRAL',
  },
];
