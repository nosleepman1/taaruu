import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MARKER = '# taaruu-managed-pre-push';

const HOOK_CONTENT = `#!/bin/sh
${MARKER}
echo "[taaruu] Running local 6-gate CI before push..."
npm run ci
`;

function main() {
  const force = process.argv.includes('--force');
  const gitHooksDir = path.join(ROOT_DIR, '.git', 'hooks');
  if (!fs.existsSync(gitHooksDir)) {
    throw new Error('Missing .git/hooks directory. Initialize git first.');
  }

  const hookPath = path.join(gitHooksDir, 'pre-push');
  if (fs.existsSync(hookPath) && !force) {
    const existing = fs.readFileSync(hookPath, 'utf8');
    if (!existing.includes(MARKER)) {
      throw new Error('Custom .git/hooks/pre-push already exists. Re-run with --force to replace.');
    }
  }

  fs.writeFileSync(hookPath, HOOK_CONTENT, 'utf8');
  try {
    fs.chmodSync(hookPath, 0o755);
  } catch {
    // chmod may be a no-op on some Windows filesystems
  }

  console.log(`Installed local pre-push CI hook at ${hookPath}`);
}

try {
  main();
} catch (error) {
  console.error(`Hook setup failed: ${error.message}`);
  process.exitCode = 1;
}
