import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { detectProjectStack } from '../scripts/lib/detect.mjs';

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

test('detectProjectStack identifies Next.js + Tailwind + shadcn and flags setup gaps', () => {
  const dir = makeTempDir('taaruu-next-');
  try {
    writeJson(path.join(dir, 'package.json'), {
      dependencies: { next: '15.2.0', react: '19.0.0', '@tanstack/react-query': '5.0.0' },
      devDependencies: { tailwindcss: '4.0.0' },
    });
    writeJson(path.join(dir, 'components.json'), { style: 'new-york' });
    writeJson(path.join(dir, 'tsconfig.json'), { compilerOptions: { strict: false } });

    const report = detectProjectStack(dir);
    assert.equal(report.isFrontend, true);
    assert.ok(report.frameworks.includes('nextjs'));
    assert.ok(report.styling.includes('tailwind'));
    assert.ok(report.styling.includes('shadcn'));
    assert.equal(report.recommendedProfile, 'frontend-nextjs');
    assert.ok(report.recommendedSkills.includes('fe-nextjs-production'));
    assert.ok(report.recommendedSkills.includes('fe-motion-interactions'));
    assert.ok(report.recommendedSkills.includes('fe-onboarding-forms-auth'));
    assert.ok(report.diagnostics.some((d) => d.includes('"strict": true')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('detectProjectStack identifies Expo + NativeWind', () => {
  const dir = makeTempDir('taaruu-expo-');
  try {
    writeJson(path.join(dir, 'package.json'), {
      dependencies: { expo: '52.0.0', react: '18.3.1', nativewind: '4.1.0', 'react-native-mmkv': '3.0.0' },
    });
    const report = detectProjectStack(dir);
    assert.equal(report.recommendedProfile, 'frontend-expo');
    assert.ok(report.recommendedSkills.includes('fe-expo-offline-native'));
    assert.ok(report.styling.includes('nativewind'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('detectProjectStack detects monorepo with Next.js + Expo as frontend-all', () => {
  const dir = makeTempDir('taaruu-mono-');
  try {
    writeJson(path.join(dir, 'package.json'), { private: true });
    writeJson(path.join(dir, 'apps', 'web', 'package.json'), { dependencies: { next: '15.0.0', react: '19.0.0' } });
    writeJson(path.join(dir, 'apps', 'mobile', 'package.json'), { dependencies: { expo: '52.0.0', react: '18.3.1' } });
    const report = detectProjectStack(dir);
    assert.equal(report.recommendedProfile, 'frontend-all');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('detectProjectStack parses JSONC tsconfig with comments and trailing commas, and flags react-icons', () => {
  const dir = makeTempDir('taaruu-jsonc-');
  try {
    writeJson(path.join(dir, 'package.json'), {
      dependencies: { react: '19.0.0', vite: '6.0.0', 'react-icons': '5.0.0' },
    });
    fs.writeFileSync(
      path.join(dir, 'tsconfig.json'),
      `{
        // TypeScript compiler config with URL string https://example.com
        /* block comment */
        "compilerOptions": {
          "strict": true,
          "noUncheckedIndexedAccess": false,
        },
      }`,
      'utf8',
    );

    const report = detectProjectStack(dir);
    assert.equal(report.recommendedProfile, 'frontend-react');
    assert.ok(report.libraries.includes('react-icons'));
    assert.ok(!report.diagnostics.some((d) => d.includes('"strict": true')));
    assert.ok(report.diagnostics.some((d) => d.includes('noUncheckedIndexedAccess')));
    assert.ok(report.diagnostics.some((d) => d.includes('Replace react-icons')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('detectProjectStack returns isFrontend: false for non-frontend directory', () => {
  const dir = makeTempDir('taaruu-empty-');
  try {
    const report = detectProjectStack(dir);
    assert.equal(report.isFrontend, false);
    assert.equal(report.recommendedProfile, null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
