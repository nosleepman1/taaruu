import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditRepository } from '../scripts/lib/audit.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function copyRepoToTemp() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-audit-'));
  fs.cpSync(ROOT_DIR, tmp, {
    recursive: true,
    filter: (src) => !src.includes(`${path.sep}.git`) && !src.includes(`${path.sep}node_modules`),
  });
  return tmp;
}

test('auditRepository passes with 0 errors on the real Taaruu repository', () => {
  const result = auditRepository(ROOT_DIR);
  assert.equal(result.ok, true, `Audit errors:\n${result.errors.join('\n')}`);
  assert.ok(result.stats.scriptsChecked >= 10);
  assert.equal(result.stats.templatesChecked, 14);
});

test('auditRepository catches any types, transition-all, emojis, external deps, oversized files, and conflict markers', () => {
  const tmp = copyRepoToTemp();
  try {
    // 1. Forbidden "any", emoji, and transition-all in templates/
    const badTemplate = path.join(tmp, 'templates', 'components', 'bad.tsx');
    fs.writeFileSync(
      badTemplate,
      `export function Bad({ value }: { value: any }) {\n  return <div className="transition-all">${'\u{1F680}'}{value}</div>;\n}\n`,
      'utf8',
    );

    // 2. External dependency + oversized file in scripts/
    const badScript = path.join(tmp, 'scripts', 'lib', 'bad.mjs');
    fs.writeFileSync(badScript, `import chalk from 'chalk';\n${'// line\n'.repeat(305)}`, 'utf8');

    // 3. Merge conflict marker in skills/
    const skillFile = path.join(tmp, 'skills', 'fe-react-patterns', 'SKILL.md');
    fs.appendFileSync(skillFile, '\n<<<<<<< HEAD\nbad\n>>>>>>> main\n', 'utf8');

    const result = auditRepository(tmp);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes('Forbidden TypeScript "any"')));
    assert.ok(result.errors.some((e) => e.includes('Forbidden "transition-all"')));
    assert.ok(result.errors.some((e) => e.includes('Forbidden raw UI emoji')));
    assert.ok(result.errors.some((e) => e.includes('external dependency import "chalk"')));
    assert.ok(result.errors.some((e) => e.includes('exceeds 300-line modularity cap')));
    assert.ok(result.errors.some((e) => e.includes('merge conflict markers')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
