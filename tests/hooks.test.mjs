import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function runHook(relPath, stdinPayload) {
  const out = execFileSync(process.execPath, [path.join(ROOT_DIR, relPath)], {
    cwd: ROOT_DIR,
    input: typeof stdinPayload === 'string' ? stdinPayload : JSON.stringify(stdinPayload),
    encoding: 'utf8',
  });
  return JSON.parse(out);
}

test('session-context hook injects stack info for frontend repos and {} for non-frontend or bad stdin', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-hook-sess-'));
  try {
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { expo: '52.0.0', react: '18.3.1' } }), 'utf8');
    const hit = runHook('scripts/hooks/session-context.mjs', { cwd: dir });
    assert.match(hit.injectSteps[0].systemMessage.systemMessage, /expo/);

    const empty = runHook('scripts/hooks/session-context.mjs', { cwd: os.tmpdir() });
    assert.deepEqual(empty, {});

    const malformed = runHook('scripts/hooks/session-context.mjs', 'not-json');
    assert.deepEqual(malformed, {});
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('pre-command-guard hook blocks catastrophic commands, asks on risky resets, and allows safe commands', () => {
  const denied = runHook('scripts/hooks/pre-command-guard.mjs', {
    toolCall: { args: { CommandLine: 'git push --force origin main' } },
  });
  assert.equal(denied.decision, 'deny');

  const asked = runHook('scripts/hooks/pre-command-guard.mjs', {
    toolCall: { args: { CommandLine: 'git reset --hard HEAD~1' } },
  });
  assert.equal(asked.decision, 'ask');

  const allowed = runHook('scripts/hooks/pre-command-guard.mjs', {
    toolCall: { args: { CommandLine: 'npm test' } },
  });
  assert.equal(allowed.decision, 'allow');
});

test('frontend-guard hook blocks exposed secrets and localStorage tokens, asks on eval, and allows clean TSX', () => {
  const fakeStripeKey = 'sk_' + 'live_1234567890abcdef1234';
  const deniedSecret = runHook('scripts/hooks/frontend-guard.mjs', {
    toolCall: { args: { Content: `const apiKey = "${fakeStripeKey}";` } },
  });
  assert.equal(deniedSecret.decision, 'deny');

  const deniedPublicEnv = runHook('scripts/hooks/frontend-guard.mjs', {
    toolCall: { args: { Content: 'const s = process.env.NEXT_PUBLIC_JWT_SECRET;' } },
  });
  assert.equal(deniedPublicEnv.decision, 'deny');

  const deniedLocalStorage = runHook('scripts/hooks/frontend-guard.mjs', {
    toolCall: { args: { Replacement: 'localStorage.setItem("access_token", jwt);' } },
  });
  assert.equal(deniedLocalStorage.decision, 'deny');

  const askedDangerous = runHook('scripts/hooks/frontend-guard.mjs', {
    toolCall: { args: { Content: '<div dangerouslySetInnerHTML={{ __html: html }} />' } },
  });
  assert.equal(askedDangerous.decision, 'ask');

  const allowedClean = runHook('scripts/hooks/frontend-guard.mjs', {
    toolCall: { args: { Path: 'src/components/Badge.tsx', Content: 'export function Badge({ label }: { readonly label: string }) { return <span>{label}</span>; }' } },
  });
  assert.equal(allowedClean.decision, 'allow');

  const askEmoji = runHook('scripts/hooks/frontend-guard.mjs', {
    toolCall: { args: { Path: 'src/components/Hero.tsx', Content: 'export function Hero() { return <h1>' + '\u{1F680}' + ' Launch</h1>; }' } },
  });
  assert.equal(askEmoji.decision, 'ask');

  const askTransitionAll = runHook('scripts/hooks/frontend-guard.mjs', {
    toolCall: { args: { Path: 'src/components/Button.tsx', Content: '<button className="transition-all duration-200">Save</button>' } },
  });
  assert.equal(askTransitionAll.decision, 'ask');

  const askReactIcons = runHook('scripts/hooks/frontend-guard.mjs', {
    toolCall: { args: { Path: 'src/components/Nav.tsx', Content: "import { FaHome } from 'react-icons/fa';" } },
  });
  assert.equal(askReactIcons.decision, 'ask');

  const allowMarkdown = runHook('scripts/hooks/frontend-guard.mjs', {
    toolCall: { args: { Path: 'README.md', Content: 'Notes with ' + '\u{1F680}' + ' example' } },
  });
  assert.equal(allowMarkdown.decision, 'allow');
});
