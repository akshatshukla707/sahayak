# Citizen accounts

## Using the application

Open `/login` (the visible Sign in link). Choose **Create account**, enter a display name, email and a unique 12–128 character password, and consent to account storage. The account starts with no occupation, age, income, documents or other demonstration facts. Add optional information on `/profile`.

Email is an account identifier. It is not yet verified; no OTP or password-reset email is sent. Staff access remains a separate `/staff` flow configured with server secrets.

## Authentication and authorization

- Passwords are stored as salted scrypt hashes; raw passwords are never saved or returned.
- An opaque random 256-bit session token is sent in an HttpOnly, SameSite=Lax cookie, Secure on HTTPS. Only its SHA-256 hash is stored on the server. Sessions expire after eight hours and are revoked on sign-out.
- Signing in rotates the current session. Account deletion removes all of that account's sessions.
- Account identity comes from the server session, not browser role/profile IDs. Profile IDs only select resources owned by the authenticated citizen, including their consented household-member profiles.
- Mutating private endpoints require a matching Origin. The app uses same-origin browser requests; external clients must supply the correct Origin as well as a valid session cookie.
- Separate staff cookies do not grant access to citizen private data.
- Personal exports omit passwords, password hashes and session tokens.

## Persistence / migration

The existing JSON store gains `credentials` and `citizenSessions` maps on first load. Before migrating an existing file, the app retains `<DATA_STORE_PATH>.pre-citizen-auth.bak`. Seed citizen data remains stored for historical/demo purposes but cannot authenticate through email sign-in without a registered credential. Useful scheme records are retained.

Writes use a temporary file followed by rename; existing-file read failures stop instead of overwriting the database with seeds. The server uses one process-wide store instance. This is a **single-server deployment**, not a concurrent multi-instance database.

Run migrations/backups with the server stopped. To roll back, restore the pre-auth backup and the prior code together; doing this discards accounts created after the backup. Keep backups private and apply a retention policy separately from live-account deletion.

## Document storage boundary

The existing document feature stores metadata only. File bytes and OCR processing still need external storage/processing implementation. New document entries no longer receive fake identity, income or land facts. The interface labels metadata-only storage explicitly.

## Tests

After `npm run build`, run `node scripts/verify-citizen-auth.cjs` with Playwright available (or set `PLAYWRIGHT_MODULE` to an external installation path). The script uses a random, isolated temporary data store and port 3113. It tests actual API routes, authorization failures, persistence across restart, sign-out revocation, deletion, and the browser registration/sign-in journey. It never creates test accounts in the application's working data store.
