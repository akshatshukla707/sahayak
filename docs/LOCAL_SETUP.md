# Local setup

From the project folder:

```powershell
npm.cmd install
npm.cmd run env:setup
npm.cmd run env:check
npm.cmd run dev
```

Open `http://localhost:3000`. Citizen registration/sign-in is at `/login`.

`env:setup` creates `.env.local` and generates cryptographically random **application-owned** secrets for staff sessions, administrator/operator access and scheduler authorization. Existing nonempty values are retained. It does not generate a third-party API key. The environment file is ignored by Git; secret values are not printed by the setup/check commands.

For administrator access, open `.env.local` locally, copy its `ADMIN_ACCESS_KEY`, and use it at `/staff`. Never put a server secret in a `NEXT_PUBLIC_` variable.

## Firecrawl

Obtain a key from your Firecrawl account and set it locally:

```env
FIRECRAWL_API_KEY=<your actual Firecrawl key>
FIRECRAWL_ENABLED=true
FIRECRAWL_API_URL=https://api.firecrawl.dev/v1/scrape
```

Restart the application, sign in at `/staff`, and refresh one registered official source in the source workspace. A configured key alone is not proof of a successful capture: the source must permit crawling, the provider account must have access/credits, and the returned content must pass validation. Successful source captures go into the review queue; no eligibility rules are automatically activated.

`SOURCE_REFRESH_SECRET` authorizes the scheduled refresh endpoint but does not itself install a scheduler. Configure your scheduler to call the documented endpoint if periodic refresh is needed.

## Model-provider verification errors

The assistant uses the deterministic catalogue and rule engine as its authority. When configured, Gemini improves natural-language guidance on the server side without changing scheme eligibility, benefits, exclusions, or official links.

Set the optional Gemini connection locally:

```env
GEMINI_API_KEY=<your actual Google Gemini API key>
GEMINI_ENABLED=true
GEMINI_MODEL=gemini-2.5-flash
GEMINI_API_URL=https://generativelanguage.googleapis.com/v1beta/models
```

An `omnirush.ai ... verification_required` message belongs to an external model-provider request, not SAHAYAK. Check that provider's account verification/settings or contact its support for the exact requirement. If Gemini is unavailable, SAHAYAK safely returns the deterministic answer.

## Checks

```powershell
npm.cmd test
npx.cmd tsc --noEmit
npm.cmd run build
npm.cmd run verify
```

Browser/API regression scripts are `scripts/verify-browser.cjs` and `scripts/verify-citizen-auth.cjs`. They require Playwright and Chrome. The citizen-account script uses a temporary data store. Live Firecrawl success must be checked separately with a real credential; missing credentials are reported as blocked, not passed.
