const { loadEnvConfig } = require('@next/env');
const path = require('node:path');
loadEnvConfig(path.resolve(__dirname, '..'), process.env.NODE_ENV !== 'production');
const nonempty = key => Boolean(process.env[key]?.trim());
let endpointValid = false;
try {
  const url = new URL(process.env.FIRECRAWL_API_URL || 'https://api.firecrawl.dev/v1/scrape');
  endpointValid = url.origin === 'https://api.firecrawl.dev' && !url.username && !url.password && /^\/v[12]\/scrape$/.test(url.pathname);
} catch {}
const signing = (process.env.SESSION_SECRET?.length || 0) >= 32;
const enabled = process.env.FIRECRAWL_ENABLED !== 'false';
const keyPresent = nonempty('FIRECRAWL_API_KEY');
const geminiPresent = nonempty('GEMINI_API_KEY');
console.log(JSON.stringify({
  citizenAccounts: 'Built-in; no external API key required',
  assistant: geminiPresent && process.env.GEMINI_ENABLED !== 'false' ? 'Deterministic catalogue engine + Gemini wording layer CONFIGURED' : 'Deterministic catalogue engine; Gemini wording layer not configured',
  staffSignIn: signing && nonempty('ADMIN_ACCESS_KEY') ? 'CONFIGURED' : 'MISSING_LOCAL_SECRET',
  cscSignIn: signing && nonempty('CSC_ACCESS_KEY') ? 'CONFIGURED' : 'MISSING_LOCAL_SECRET',
  sourceRefreshAuthorization: nonempty('SOURCE_REFRESH_SECRET') ? 'CONFIGURED; an external scheduler must still be installed' : 'MISSING_TOKEN',
  firecrawl: !enabled ? 'DISABLED' : !keyPresent ? 'BLOCKED: FIRECRAWL_API_KEY missing' : !endpointValid ? 'INVALID_ENDPOINT' : 'KEY_CONFIGURED; live capture not yet verified',
  firecrawlEndpointValid: endpointValid,
  secretValuesPrinted: false,
}, null, 2));
if (!signing || !nonempty('ADMIN_ACCESS_KEY') || !endpointValid) process.exitCode = 1;
