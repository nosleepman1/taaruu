import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { diagnoseProject } from '../scripts/lib/doctor.mjs';
import { scaffoldBase, scaffoldFeature } from '../scripts/lib/scaffold.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('diagnoseProject scores a properly scaffolded strict Next.js project highly', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-doc-clean-'));
  try {
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { next: '15.2.0', react: '19.0.0' } }), 'utf8');
    fs.writeFileSync(
      path.join(dir, 'tsconfig.json'),
      JSON.stringify({ compilerOptions: { strict: true, noUncheckedIndexedAccess: true } }),
      'utf8',
    );
    scaffoldBase({ rootDir: ROOT_DIR, destDir: dir, stack: 'nextjs' });
    scaffoldFeature({ destDir: dir, featureName: 'invoices', stack: 'nextjs' });

    const report = diagnoseProject(dir);
    assert.equal(report.score, 100);
    assert.equal(report.grade, 'A');
    assert.equal(report.findings.length, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('diagnoseProject detects security, strict TS, anti-slop, and oversized file issues and lowers score', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-doc-bad-'));
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ dependencies: { expo: '52.0.0', react: '18.3.1', 'react-icons': '5.0.0' } }),
      'utf8',
    );
    fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: false } }), 'utf8');
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    const badStorageLine = `  ${'local'}Storage.setItem("access_${'token'}", "abc");`;
    fs.writeFileSync(
      path.join(dir, 'src', 'LeakyScreen.tsx'),
      [
        "import { FaUser } from 'react-icons/fa';",
        'export function LeakyScreen(props: any) {',
        badStorageLine,
        `  return <div className="transition-all">${'\u{1F680}'}{props.name}</div>;`,
        '}',
        ...Array.from({ length: 255 }, (_, i) => `// line ${i}`),
      ].join('\n'),
      'utf8',
    );

    const report = diagnoseProject(dir);
    assert.ok(report.score < 50, `Expected low score, got ${report.score}`);
    assert.ok(report.findings.some((f) => f.id === 'browser-token-storage' && f.severity === 'CRITICAL'));
    assert.ok(report.findings.some((f) => f.id === 'typescript-any'));
    assert.ok(report.findings.some((f) => f.id === 'raw-ui-emoji'));
    assert.ok(report.findings.some((f) => f.id === 'transition-all'));
    assert.ok(report.findings.some((f) => f.id === 'react-icons'));
    assert.ok(report.findings.some((f) => f.id === 'oversized-file'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
