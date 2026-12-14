import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { installProfile } from '../scripts/lib/install.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('installProfile supports dryRun without writing files', () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-dry-'));
  try {
    const res = installProfile({ rootDir: ROOT_DIR, profileId: 'frontend-nextjs', target: 'both', destDir: dest, dryRun: true });
    assert.ok(res.filesCount > 10);
    assert.equal(fs.existsSync(path.join(dest, '.agents')), false);
    assert.equal(fs.existsSync(path.join(dest, '.claude')), false);
  } finally {
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test('installProfile installs standalone Antigravity & Claude Code bundles and SessionStart hook works inside installed bundle', () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-inst-'));
  try {
    fs.writeFileSync(path.join(dest, 'package.json'), JSON.stringify({ dependencies: { next: '15.0.0', react: '19.0.0' } }), 'utf8');

    const res = installProfile({ rootDir: ROOT_DIR, profileId: 'frontend-nextjs', target: 'both', destDir: dest });
    assert.ok(res.filesCount > 10);

    const agyRoot = path.join(dest, '.agents', 'plugins', 'taaruu');
    assert.equal(fs.existsSync(path.join(agyRoot, 'plugin.json')), true);
    assert.equal(fs.existsSync(path.join(agyRoot, 'hooks.json')), true);
    assert.equal(fs.existsSync(path.join(agyRoot, 'rules', 'AGENTS.md')), true);
    assert.equal(fs.existsSync(path.join(agyRoot, 'skills', 'fe-nextjs-production', 'SKILL.md')), true);
    assert.equal(fs.existsSync(path.join(agyRoot, 'skills', 'fe-expo-offline-native', 'SKILL.md')), false);

    // Claude bundle
    assert.equal(fs.existsSync(path.join(dest, '.claude', '.claude-plugin', 'plugin.json')), true);
    assert.equal(fs.existsSync(path.join(dest, '.claude', 'CLAUDE.md')), true);

    // Execute standalone SessionStart hook directly from the installed Antigravity plugin folder
    const stdout = execFileSync(process.execPath, ['./scripts/hooks/session-context.mjs'], {
      cwd: agyRoot,
      input: JSON.stringify({ cwd: dest }),
      encoding: 'utf8',
    });
    const parsed = JSON.parse(stdout);
    assert.match(parsed.injectSteps[0].systemMessage.systemMessage, /nextjs/);
  } finally {
    fs.rmSync(dest, { recursive: true, force: true });
  }
});
