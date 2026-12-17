import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { installGlobal, installProfile, uninstallGlobal } from '../scripts/lib/install.mjs';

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

test('installGlobal safely installs Antigravity plugin and Claude skills/agents/rule without overwriting existing ECC files', () => {
  const fakeHome = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-home-'));
  const targetRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-repo-'));
  try {
    const claudeDir = path.join(fakeHome, '.claude');
    fs.mkdirSync(claudeDir, { recursive: true });
    fs.writeFileSync(path.join(claudeDir, 'AGENTS.md'), '# Existing ECC Rules\n', 'utf8');
    fs.writeFileSync(path.join(claudeDir, 'settings.json'), '{"theme":"dark"}\n', 'utf8');
    fs.writeFileSync(path.join(targetRepo, 'package.json'), JSON.stringify({ dependencies: { expo: '52.0.0', react: '18.3.1' } }), 'utf8');

    const res = installGlobal({ rootDir: ROOT_DIR, homeDir: fakeHome, profileId: 'frontend-all', target: 'both' });
    assert.ok(res.filesCount > 20);

    // Existing Claude config untouched
    assert.equal(fs.readFileSync(path.join(claudeDir, 'AGENTS.md'), 'utf8'), '# Existing ECC Rules\n');
    assert.equal(fs.readFileSync(path.join(claudeDir, 'settings.json'), 'utf8'), '{"theme":"dark"}\n');

    // Taaruu Claude artifacts installed
    assert.equal(fs.existsSync(path.join(claudeDir, 'rules', 'taaruu.md')), true);
    assert.equal(fs.existsSync(path.join(claudeDir, 'skills', 'fe-design-system', 'SKILL.md')), true);
    assert.equal(fs.existsSync(path.join(claudeDir, 'agents', 'taaruu-ux-critic.md')), true);

    // Antigravity global plugin installed & standalone hook works
    const agyPluginRoot = path.join(fakeHome, '.gemini', 'config', 'plugins', 'taaruu');
    assert.equal(fs.existsSync(path.join(agyPluginRoot, 'plugin.json')), true);
    assert.equal(fs.existsSync(path.join(agyPluginRoot, 'hooks.json')), true);
    const stdout = execFileSync(process.execPath, ['./scripts/hooks/session-context.mjs'], {
      cwd: agyPluginRoot,
      input: JSON.stringify({ cwd: targetRepo }),
      encoding: 'utf8',
    });
    const parsed = JSON.parse(stdout);
    assert.match(parsed.injectSteps[0].systemMessage.systemMessage, /expo/);

    // uninstallGlobal removes only Taaruu artifacts and leaves ECC files intact
    const dryRm = uninstallGlobal({ rootDir: ROOT_DIR, homeDir: fakeHome, target: 'both', dryRun: true });
    assert.ok(dryRm.removedCount > 10);
    assert.equal(fs.existsSync(agyPluginRoot), true);

    const realRm = uninstallGlobal({ rootDir: ROOT_DIR, homeDir: fakeHome, target: 'both' });
    assert.ok(realRm.removedCount > 10);
    assert.equal(fs.existsSync(agyPluginRoot), false);
    assert.equal(fs.existsSync(path.join(claudeDir, 'rules', 'taaruu.md')), false);
    assert.equal(fs.existsSync(path.join(claudeDir, 'agents', 'taaruu-ux-critic.md')), false);
    assert.equal(fs.readFileSync(path.join(claudeDir, 'AGENTS.md'), 'utf8'), '# Existing ECC Rules\n');
    assert.equal(fs.readFileSync(path.join(claudeDir, 'settings.json'), 'utf8'), '{"theme":"dark"}\n');
  } finally {
    fs.rmSync(fakeHome, { recursive: true, force: true });
    fs.rmSync(targetRepo, { recursive: true, force: true });
  }
});
