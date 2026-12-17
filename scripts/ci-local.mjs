import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function collectMjsFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectMjsFiles(full));
    else if (entry.name.endsWith('.mjs')) results.push(full);
  }
  return results;
}

function runNode(args, options = {}) {
  return execFileSync(process.execPath, args, {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
    ...options,
  });
}

function gateValidate() {
  return runNode(['scripts/cli.mjs', 'validate']).trim();
}

function gateSyntaxCheck() {
  const files = [
    ...collectMjsFiles(path.join(ROOT_DIR, 'scripts')),
    ...collectMjsFiles(path.join(ROOT_DIR, 'tests')),
  ];
  for (const file of files) {
    runNode(['--check', file]);
  }
  return `Syntax OK across ${files.length} ESM files`;
}

function gateAudit() {
  return runNode(['scripts/cli.mjs', 'audit']).trim();
}

function gateTestsWithCoverage() {
  const testFiles = fs
    .readdirSync(path.join(ROOT_DIR, 'tests'))
    .filter((name) => name.endsWith('.test.mjs'))
    .map((name) => path.join('tests', name));

  const output = runNode([
    '--test',
    '--experimental-test-coverage',
    '--test-coverage-lines=80',
    '--test-coverage-functions=80',
    ...testFiles,
  ]);
  const summaryLines = output.split(/\r?\n/).filter((line) => line.includes('all files') || line.includes('ℹ pass') || line.includes('ℹ fail'));
  return summaryLines.join(' | ').trim() || 'Tests + >=80% coverage passed';
}

function verifyLocalImports(projectDir) {
  const srcDir = path.join(projectDir, 'src');
  const queue = [srcDir];
  const importRe = /import\s+(?:type\s+)?(?:\{[^}]+\}|[A-Za-z0-9_$]+)\s+from\s+['"]([^'"]+)['"]/g;

  while (queue.length > 0) {
    const dir = queue.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { queue.push(full); continue; }
      if (!entry.name.endsWith('.ts') && !entry.name.endsWith('.tsx')) continue;
      const content = fs.readFileSync(full, 'utf8');
      let match = importRe.exec(content);
      while (match !== null) {
        const spec = match[1];
        if (spec.startsWith('./') || spec.startsWith('../') || spec.startsWith('@/')) {
          const base = spec.startsWith('@/') ? path.join(srcDir, spec.slice(2)) : path.resolve(path.dirname(full), spec);
          if (!fs.existsSync(`${base}.ts`) && !fs.existsSync(`${base}.tsx`) && !fs.existsSync(path.join(base, 'index.ts'))) {
            throw new Error(`Broken scaffold import "${spec}" in ${path.relative(projectDir, full)}`);
          }
        }
        match = importRe.exec(content);
      }
      importRe.lastIndex = 0;
    }
  }
}

function gateCliSmokeMatrix() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-ci-cli-'));
  try {
    runNode(['scripts/cli.mjs', 'list']);
    JSON.parse(runNode(['scripts/cli.mjs', 'detect', '.']));
    JSON.parse(runNode(['scripts/cli.mjs', 'init', '--dest', tmp, '--dry-run']));
    JSON.parse(runNode(['scripts/cli.mjs', 'install-global', '--dry-run']));
    for (const stack of ['nextjs', 'react', 'expo']) {
      const stackDir = path.join(tmp, stack);
      const baseRes = JSON.parse(runNode(['scripts/cli.mjs', 'scaffold', 'base', '--stack', stack, '--dest', stackDir]));
      if (!baseRes.written.length) throw new Error(`scaffold base produced 0 files for ${stack}`);
      runNode(['scripts/cli.mjs', 'scaffold', 'ui', '--stack', stack, '--dest', stackDir]);
      const featRes = JSON.parse(runNode(['scripts/cli.mjs', 'scaffold', 'feature', 'billing', '--stack', stack, '--dest', stackDir]));
      if (featRes.written.length !== 7) throw new Error(`scaffold feature billing did not write 7 files for ${stack}`);
      verifyLocalImports(stackDir);
    }
    return 'All CLI commands, 3-stack scaffolds & import integrity passed';
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function gateHookContracts() {
  const cases = [
    { file: 'scripts/hooks/session-context.mjs', stdin: 'not-json', check: (out) => JSON.stringify(out) === '{}' },
    { file: 'scripts/hooks/pre-command-guard.mjs', stdin: JSON.stringify({ toolCall: { args: { CommandLine: 'npm test' } } }), check: (out) => out.decision === 'allow' },
    { file: 'scripts/hooks/frontend-guard.mjs', stdin: JSON.stringify({ toolCall: { args: { Path: 'src/App.tsx', Content: 'export const App = () => <main />;' } } }), check: (out) => out.decision === 'allow' },
  ];

  const latencies = [];
  for (const item of cases) {
    const start = Date.now();
    const stdout = runNode([item.file], { input: item.stdin });
    const ms = Date.now() - start;
    const parsed = JSON.parse(stdout);
    if (!item.check(parsed)) throw new Error(`Hook contract check failed for ${item.file}`);
    if (ms > 1500) throw new Error(`Hook ${item.file} exceeded 1500ms budget (${ms}ms)`);
    latencies.push(`${path.basename(item.file)}:${ms}ms`);
  }
  return `Hooks JSON & latency OK (${latencies.join(', ')})`;
}

function main() {
  const gates = [
    ['1. Repository Validation', gateValidate],
    ['2. ESM Syntax Check', gateSyntaxCheck],
    ['3. Security & Anti-Slop Audit', gateAudit],
    ['4. Tests & >=80% Coverage', gateTestsWithCoverage],
    ['5. CLI & 3-Stack Smoke Matrix', gateCliSmokeMatrix],
    ['6. Hook Contracts & Latency', gateHookContracts],
  ];

  const startedAt = Date.now();
  let failed = false;

  console.log('=== Taaruu Self-Hosted / Local CI (6 Gates) ===\n');
  for (const [label, fn] of gates) {
    const gateStart = Date.now();
    try {
      const detail = fn();
      console.log(`[PASS] ${label} (${Date.now() - gateStart}ms)\n       ${detail}`);
    } catch (error) {
      failed = true;
      const msg = error?.stderr?.toString()?.trim() || error?.stdout?.toString()?.trim() || error.message;
      console.error(`[FAIL] ${label} (${Date.now() - gateStart}ms)\n${msg}`);
      break;
    }
  }

  console.log(`\nTotal duration: ${Date.now() - startedAt}ms`);
  if (failed) {
    process.exitCode = 1;
    return;
  }
  console.log('CI Status: ALL 6 GATES PASSED');
}

main();
