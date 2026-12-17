import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { validateRepository } from '../scripts/lib/validate.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function copyRepoToTemp() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-val-'));
  fs.cpSync(ROOT_DIR, tmp, {
    recursive: true,
    filter: (src) => !src.includes(`${path.sep}.git`) && !src.includes(`${path.sep}node_modules`),
  });
  return tmp;
}

test('validateRepository passes cleanly on the real Taaruu repository', () => {
  const result = validateRepository(ROOT_DIR);
  assert.equal(result.ok, true, `Validation errors:\n${result.errors.join('\n')}`);
  assert.equal(result.stats.skills, 12);
  assert.equal(result.stats.agents, 6);
  assert.equal(result.stats.profiles, 4);
  assert.equal(result.stats.templates, 16);
  assert.ok(result.stats.rulesBytes > 0 && result.stats.rulesBytes <= 24000);
});

test('validateRepository detects broken links, mismatched names, oversized rules, and unknown profile skills', () => {
  const tmp = copyRepoToTemp();
  try {
    // 1. Break a skill relative link & mismatch name
    const skillPath = path.join(tmp, 'skills', 'fe-react-patterns', 'SKILL.md');
    const origSkill = fs.readFileSync(skillPath, 'utf8');
    fs.writeFileSync(
      skillPath,
      origSkill.replace('name: fe-react-patterns', 'name: wrong-name') + '\nSee [missing](./references/nope.md)\n',
      'utf8',
    );

    // 2. Oversize rules/AGENTS.md
    fs.writeFileSync(path.join(tmp, 'rules', 'AGENTS.md'), 'x'.repeat(24050), 'utf8');

    // 3. Unknown skill inside a profile
    const profPath = path.join(tmp, 'profiles', 'frontend-react.json');
    const prof = JSON.parse(fs.readFileSync(profPath, 'utf8'));
    prof.skills.push('non-existent-skill');
    fs.writeFileSync(profPath, JSON.stringify(prof, null, 2), 'utf8');

    // 4. Invalid marketplace.json
    fs.writeFileSync(path.join(tmp, '.claude-plugin', 'marketplace.json'), '{"name":"","plugins":[]}', 'utf8');

    const result = validateRepository(tmp);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes('must match folder name')));
    assert.ok(result.errors.some((e) => e.includes('broken relative link')));
    assert.ok(result.errors.some((e) => e.includes('exceeds 24,000 byte limit')));
    assert.ok(result.errors.some((e) => e.includes('unknown skill "non-existent-skill"')));
    assert.ok(result.errors.some((e) => e.includes('marketplace.json')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
