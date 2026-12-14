import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { scaffoldBase, scaffoldDomain, scaffoldFeature } from '../scripts/lib/scaffold.mjs';
import { validateRepository } from '../scripts/lib/validate.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('scaffoldBase writes Next.js & Expo overlays non-destructively', () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-scaf-base-'));
  try {
    const first = scaffoldBase({ rootDir: ROOT_DIR, destDir: dest, stack: 'nextjs' });
    assert.equal(first.written.length, 6);
    assert.equal(fs.existsSync(path.join(dest, 'src', 'shared', 'lib', 'safe-action.ts')), true);

    // Second run without --force skips existing files
    const second = scaffoldBase({ rootDir: ROOT_DIR, destDir: dest, stack: 'nextjs' });
    assert.equal(second.written.length, 0);
    assert.equal(second.skipped.length, 6);

    const expoDir = path.join(dest, 'expo-app');
    const expoRes = scaffoldBase({ rootDir: ROOT_DIR, destDir: expoDir, stack: 'expo' });
    assert.equal(expoRes.written.length, 5);
    const httpClient = fs.readFileSync(path.join(expoDir, 'src', 'shared', 'api', 'http-client.ts'), 'utf8');
    assert.match(httpClient, /expo-secure-store/);
  } finally {
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test('scaffoldFeature generates a complete modular feature slice', () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-scaf-feat-'));
  try {
    const res = scaffoldFeature({ destDir: dest, featureName: 'invoices', stack: 'nextjs' });
    assert.equal(res.written.length, 7);
    assert.equal(fs.existsSync(path.join(dest, 'src', 'features', 'invoices', 'schemas', 'invoices.schema.ts')), true);
    assert.equal(fs.existsSync(path.join(dest, 'src', 'features', 'invoices', 'index.ts')), true);
  } finally {
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test('scaffoldDomain scaffolds a new backend domain that passes validateRepository', () => {
  const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-scaf-dom-'));
  try {
    fs.cpSync(ROOT_DIR, tmpRepo, {
      recursive: true,
      filter: (src) => !src.includes(`${path.sep}.git`) && !src.includes(`${path.sep}node_modules`),
    });

    const created = scaffoldDomain({ rootDir: tmpRepo, domainName: 'backend' });
    assert.equal(created.skillId, 'backend-architecture');
    const validation = validateRepository(tmpRepo);
    assert.equal(validation.ok, true, `Validation failed after scaffoldDomain:\n${validation.errors.join('\n')}`);
  } finally {
    fs.rmSync(tmpRepo, { recursive: true, force: true });
  }
});
