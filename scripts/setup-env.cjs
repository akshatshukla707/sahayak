// Creates local application secrets. Never invents third-party API credentials.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

function populateLocalSecrets(text) {
  const created = [];
  for (const key of ['SESSION_SECRET', 'ADMIN_ACCESS_KEY', 'CSC_ACCESS_KEY', 'SOURCE_REFRESH_SECRET']) {
    const pattern = new RegExp(`^${key}=(.*)$`, 'm');
    const match = text.match(pattern);
    const value = match?.[1].trim().replace(/^(?:""|'')$/, '');
    if (value) continue;
    const assignment = `${key}=${randomBytes(32).toString('hex')}`;
    text = match ? text.replace(pattern, () => assignment) : text.trimEnd() + '\n' + assignment + '\n';
    created.push(key);
  }
  return { text, created };
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const destination = path.join(root, '.env.local');
  const exists = fs.existsSync(destination);
  const original = fs.readFileSync(exists ? destination : path.join(root, '.env.example'), 'utf8');
  const result = populateLocalSecrets(original);
  if (!exists || result.text !== original) {
    const temporary = destination + '.tmp';
    fs.writeFileSync(temporary, result.text, { mode: 0o600 });
    fs.renameSync(temporary, destination);
  }
  console.log(exists ? 'Local environment checked; existing values preserved.' : 'Created .env.local from the project template.');
  console.log(result.created.length ? `Generated local secrets: ${result.created.join(', ')}.` : 'No secrets were changed.');
  console.log('Secret values are not printed. Use ADMIN_ACCESS_KEY from .env.local at /staff.');
  console.log('Add your real FIRECRAWL_API_KEY to .env.local to enable live source ingestion.');
  console.log('Restart the application after changing environment variables.');
}
module.exports = { populateLocalSecrets };
