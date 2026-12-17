import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI_PATH = path.join(ROOT_DIR, 'scripts', 'cli.mjs');

function runCli(args) {
  return execFileSync(process.execPath, [CLI_PATH, ...args], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
  });
}

test('CLI commands execute cleanly end-to-end across help, list, validate, audit, detect, init, and scaffold', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'taaruu-cli-e2e-'));
  try {
    assert.match(runCli(['help']), /taaruu audit/);
    assert.match(runCli(['list']), /Taaruu v1\.0\.0/);
    assert.match(runCli(['validate']), /Validation passed:/);
    assert.match(runCli(['audit']), /Audit passed:/);

    const detected = JSON.parse(runCli(['detect', '.']));
    assert.equal(detected.isFrontend, false);

    const dryInit = JSON.parse(runCli(['init', '--dest', tmp, '--dry-run']));
    assert.equal(dryInit.installed.dryRun, true);

    const dryGlobal = JSON.parse(runCli(['install-global', '--dry-run']));
    assert.equal(dryGlobal.dryRun, true);

    const dryUninstall = JSON.parse(runCli(['uninstall-global', '--dry-run']));
    assert.equal(dryUninstall.dryRun, true);

    const docReport = JSON.parse(runCli(['doctor', '.', '--json']));
    assert.equal(typeof docReport.score, 'number');
    assert.match(runCli(['doctor', '.']), /Taaruu Doctor/);

    const baseRes = JSON.parse(runCli(['scaffold', 'base', '--stack', 'nextjs', '--dest', tmp]));
    assert.equal(baseRes.written.length, 7);

    const uiRes = JSON.parse(runCli(['scaffold', 'ui', '--stack', 'nextjs', '--dest', tmp]));
    assert.equal(uiRes.written.length, 5);

    const featRes = JSON.parse(runCli(['scaffold', 'feature', 'orders', '--stack', 'nextjs', '--dest', tmp]));
    assert.equal(featRes.written.length, 7);

    const unknown = spawnSync(process.execPath, [CLI_PATH, 'non-existent-cmd'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    assert.equal(unknown.status, 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
