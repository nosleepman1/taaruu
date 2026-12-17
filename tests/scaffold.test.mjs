import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { scaffoldBase, scaffoldDomain, scaffoldFeature, scaffoldUi } from '../scripts/lib/scaffold.mjs';
import { validateRepository } from '../scripts/lib/validate.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function collectTsFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectTsFiles(full));
    else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) results.push(full);
  }
  return results;
}

function resolveTsTarget(projectDir, fromFile, spec) {
  const basePath = spec.startsWith('@/')
    ? path.join(projectDir, 'src', spec.slice(2))
    : path.resolve(path.dirname(fromFile), spec);

  for (const candidate of [`${basePath}.ts`, `${basePath}.tsx`, path.join(basePath, 'index.ts')]) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function assertLocalImportsResolve(projectDir) {
  const files = collectTsFiles(path.join(projectDir, 'src'));
  const importRe = /import\s+(?:type\s+)?(?:\{([^}]+)\}|([A-Za-z0-9_$]+))\s+from\s+['"]([^'"]+)['"]/g;

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    let match = importRe.exec(content);
    while (match !== null) {
      const spec = match[3];
      if (spec.startsWith('./') || spec.startsWith('../') || spec.startsWith('@/')) {
        const target = resolveTsTarget(projectDir, file, spec);
        assert.ok(target, `Broken scaffold import "${spec}" in ${path.relative(projectDir, file)}`);

        if (match[1]) {
          const targetContent = fs.readFileSync(target, 'utf8');
          const symbols = match[1].split(',').map((s) => s.replace(/^\s*type\s+/, '').split(/\s+as\s+/)[0].trim()).filter(Boolean);
          for (const sym of symbols) {
            const exportRe = new RegExp(`export\\s+(?:async\\s+)?(?:function|const|let|type|interface|class)\\s+${sym}\\b|export\\s*\\{[^}]*\\b${sym}\\b`);
            assert.ok(exportRe.test(targetContent), `Missing export "${sym}" in ${path.relative(projectDir, target)} (imported from ${path.relative(projectDir, file)})`);
          }
        }
      }
      match = importRe.exec(content);
    }
  }
}

test('scaffoldBase writes Next.js, React Vite, and Expo overlays non-destructively', () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-scaf-base-'));
  try {
    const first = scaffoldBase({ rootDir: ROOT_DIR, destDir: dest, stack: 'nextjs' });
    assert.equal(first.written.length, 7);
    assert.equal(fs.existsSync(path.join(dest, 'src', 'shared', 'lib', 'safe-action.ts')), true);
    assert.equal(fs.existsSync(path.join(dest, 'src', 'shared', 'lib', 'cn.ts')), true);

    const second = scaffoldBase({ rootDir: ROOT_DIR, destDir: dest, stack: 'nextjs' });
    assert.equal(second.written.length, 0);
    assert.equal(second.skipped.length, 7);

    const reactDir = path.join(dest, 'react-app');
    const reactRes = scaffoldBase({ rootDir: ROOT_DIR, destDir: reactDir, stack: 'react' });
    assert.equal(reactRes.written.length, 6);
    const viteEnv = fs.readFileSync(path.join(reactDir, 'src', 'shared', 'lib', 'env.ts'), 'utf8');
    assert.match(viteEnv, /import\.meta/);

    const expoDir = path.join(dest, 'expo-app');
    const expoRes = scaffoldBase({ rootDir: ROOT_DIR, destDir: expoDir, stack: 'expo' });
    assert.equal(expoRes.written.length, 6);
    const httpClient = fs.readFileSync(path.join(expoDir, 'src', 'shared', 'api', 'http-client.ts'), 'utf8');
    assert.match(httpClient, /expo-secure-store/);
    assert.match(httpClient, /export async function httpRequest/);
  } finally {
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test('scaffoldUi installs Taaruu UI primitives non-destructively', () => {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-scaf-ui-'));
  try {
    const first = scaffoldUi({ rootDir: ROOT_DIR, destDir: dest, stack: 'nextjs' });
    assert.equal(first.written.length, 6);
    assert.equal(fs.existsSync(path.join(dest, 'src', 'shared', 'ui', 'tactile-button.tsx')), true);
    assert.equal(fs.existsSync(path.join(dest, 'src', 'shared', 'ui', 'multi-step-form.tsx')), true);
    assert.equal(fs.existsSync(path.join(dest, 'src', 'shared', 'ui', 'social-auth-buttons.tsx')), true);

    const second = scaffoldUi({ rootDir: ROOT_DIR, destDir: dest, stack: 'nextjs' });
    assert.equal(second.written.length, 0);
    assert.equal(second.skipped.length, 6);
  } finally {
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test('scaffoldBase + scaffoldUi + scaffoldFeature resolve all local imports and implement 5-state views across all 3 stacks', () => {
  const rootTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-scaf-int-'));
  try {
    for (const stack of ['nextjs', 'react', 'expo']) {
      const stackDir = path.join(rootTmp, stack);
      scaffoldBase({ rootDir: ROOT_DIR, destDir: stackDir, stack });
      scaffoldUi({ rootDir: ROOT_DIR, destDir: stackDir, stack });
      const feat = scaffoldFeature({ destDir: stackDir, featureName: 'invoices', stack });
      assert.equal(feat.written.length, 7);

      assertLocalImportsResolve(stackDir);

      const view = fs.readFileSync(path.join(stackDir, 'src', 'features', 'invoices', 'views', 'InvoicesView.tsx'), 'utf8');
      assert.match(view, /refetch/);
      assert.match(view, /setSearchQuery\(''\)/);
      assert.doesNotMatch(view, /Loading\.\.\./);
      assert.doesNotMatch(view, /transition-all/);
    }
  } finally {
    fs.rmSync(rootTmp, { recursive: true, force: true });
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
