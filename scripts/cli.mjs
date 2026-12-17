#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectProjectStack } from './lib/detect.mjs';
import { diagnoseProject } from './lib/doctor.mjs';
import { auditRepository } from './lib/audit.mjs';
import { installGlobal, installProfile, uninstallGlobal } from './lib/install.mjs';
import { scaffoldBase, scaffoldDomain, scaffoldFeature, scaffoldUi } from './lib/scaffold.mjs';
import { validateRepository } from './lib/validate.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    } else {
      positionals.push(token);
    }
  }
  return { positionals, flags };
}

function printHelp() {
  console.log(`taaruu — Modular Agent, Skills & Scaffolding CLI

Usage:
  taaruu validate
  taaruu audit
  taaruu list
  taaruu detect [dir]
  taaruu doctor [dir] [--json]
  taaruu init [--profile <id>] [--target antigravity|claude|both] [--dest <dir>] [--dry-run]
  taaruu install-global [--profile <id>] [--target auto|antigravity|claude|both] [--dry-run]
  taaruu uninstall-global [--target antigravity|claude|both] [--dry-run]
  taaruu scaffold base [--stack react|nextjs|expo] [--dest <dir>] [--force] [--dry-run]
  taaruu scaffold ui [--stack react|nextjs|expo] [--dest <dir>] [--force] [--dry-run]
  taaruu scaffold feature <name> [--stack react|nextjs|expo] [--dest <dir>] [--force] [--dry-run]
  taaruu scaffold domain <name>
`);
}

function handleList() {
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'registry.json'), 'utf8'));
  console.log(`Taaruu v${registry.version}`);
  console.log(`Domains: ${registry.domains.join(', ')} (planned: ${(registry.plannedDomains ?? []).join(', ')})`);
  console.log('\nProfiles:');
  for (const p of registry.profiles) console.log(`  - ${p.id}`);
  console.log('\nAgents:');
  for (const a of registry.agents) console.log(`  - ${a.id} [${a.domain}]`);
  console.log('\nSkills:');
  for (const s of registry.skills) console.log(`  - ${s.id} [${s.domain}] (${s.stacks.join(', ')})`);
}

function handleValidate() {
  const result = validateRepository(ROOT_DIR);
  if (!result.ok) {
    console.error('Validation failed:\n' + result.errors.map((e) => `  - ${e}`).join('\n'));
    process.exitCode = 1;
    return;
  }
  const s = result.stats;
  console.log(`Validation passed: ${s.skills} skills, ${s.agents} agents, ${s.profiles} profiles, ${s.hooks} hooks, ${s.templates} templates (rules/AGENTS.md: ${s.rulesBytes} bytes).`);
}

function handleAudit() {
  const result = auditRepository(ROOT_DIR);
  if (!result.ok) {
    console.error('Audit failed:\n' + result.errors.map((e) => `  - ${e}`).join('\n'));
    process.exitCode = 1;
    return;
  }
  const s = result.stats;
  console.log(`Audit passed: ${s.scriptsChecked} scripts, ${s.templatesChecked} strict templates, ${s.filesScanned} files scanned (0 errors).`);
}

function handleDetect(targetDir) {
  const resolved = path.resolve(process.cwd(), targetDir ?? '.');
  const report = detectProjectStack(resolved);
  console.log(JSON.stringify({ dir: resolved, ...report }, null, 2));
}

function handleInit(flags) {
  const destDir = path.resolve(process.cwd(), String(flags.dest ?? '.'));
  const detected = detectProjectStack(destDir);
  const profileId = String(flags.profile ?? detected.recommendedProfile ?? 'frontend-all');
  const target = String(flags.target ?? 'both');
  const dryRun = Boolean(flags['dry-run']);

  const installed = installProfile({ rootDir: ROOT_DIR, profileId, target, destDir, dryRun });
  console.log(JSON.stringify({ installed, detected }, null, 2));
}

function handleInstallGlobal(flags) {
  const profileId = String(flags.profile ?? 'frontend-all');
  const target = String(flags.target ?? 'auto');
  const dryRun = Boolean(flags['dry-run']);
  const homeDir = os.homedir();

  const installed = installGlobal({ rootDir: ROOT_DIR, homeDir, profileId, target, dryRun });
  console.log(JSON.stringify(installed, null, 2));
}

function handleUninstallGlobal(flags) {
  const target = String(flags.target ?? 'both');
  const dryRun = Boolean(flags['dry-run']);
  const homeDir = os.homedir();

  const result = uninstallGlobal({ rootDir: ROOT_DIR, homeDir, target, dryRun });
  console.log(JSON.stringify(result, null, 2));
}

function handleDoctor(targetDir, flags) {
  const resolved = path.resolve(process.cwd(), targetDir ?? '.');
  const report = diagnoseProject(resolved);
  if (flags.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }
  console.log(`Taaruu Doctor — ${report.projectDir}`);
  console.log(`Score: ${report.score}/100 (Grade ${report.grade}) | Files scanned: ${report.filesScanned}`);
  console.log(`Frameworks: ${report.detected.frameworks.join(', ') || 'none'} | Styling: ${report.detected.styling.join(', ') || 'none'}`);
  if (report.findings.length === 0) {
    console.log('Findings: 0 issues detected.');
  } else {
    console.log(`\nFindings (${report.findings.length}):`);
    for (const f of report.findings) {
      const loc = f.file ? ` (${f.file})` : '';
      console.log(`  - [${f.severity}] ${f.message}${loc}`);
    }
  }
  if (report.recommendedCommands.length > 0) {
    console.log(`\nNext steps: ${report.recommendedCommands.join(' && ')}`);
  }
}

function handleScaffold(subcommand, nameArg, flags) {
  const destDir = path.resolve(process.cwd(), String(flags.dest ?? '.'));
  const detected = detectProjectStack(destDir);
  const defaultStack = detected.frameworks.includes('expo')
    ? 'expo'
    : detected.frameworks.includes('react')
      ? 'react'
      : 'nextjs';
  const stack = String(flags.stack ?? defaultStack);
  const force = Boolean(flags.force);
  const dryRun = Boolean(flags['dry-run']);

  if (subcommand === 'base') {
    console.log(JSON.stringify(scaffoldBase({ rootDir: ROOT_DIR, destDir, stack, force, dryRun }), null, 2));
    return;
  }
  if (subcommand === 'ui') {
    console.log(JSON.stringify(scaffoldUi({ rootDir: ROOT_DIR, destDir, stack, force, dryRun }), null, 2));
    return;
  }
  if (subcommand === 'feature') {
    if (!nameArg) throw new Error('Feature name is required: taaruu scaffold feature <name>');
    console.log(JSON.stringify(scaffoldFeature({ destDir, featureName: nameArg, stack, force, dryRun }), null, 2));
    return;
  }
  if (subcommand === 'domain') {
    if (!nameArg) throw new Error('Domain name is required: taaruu scaffold domain <name>');
    console.log(JSON.stringify(scaffoldDomain({ rootDir: ROOT_DIR, domainName: nameArg }), null, 2));
    return;
  }
  throw new Error(`Unknown scaffold subcommand "${subcommand}". Expected base, ui, feature, or domain.`);
}

function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const [command, sub, third] = positionals;

  if (!command || command === 'help' || flags.help) {
    printHelp();
    return;
  }
  if (command === 'validate') return handleValidate();
  if (command === 'audit') return handleAudit();
  if (command === 'list') return handleList();
  if (command === 'detect') return handleDetect(sub);
  if (command === 'doctor') return handleDoctor(sub, flags);
  if (command === 'init') return handleInit(flags);
  if (command === 'install-global') return handleInstallGlobal(flags);
  if (command === 'uninstall-global') return handleUninstallGlobal(flags);
  if (command === 'scaffold') return handleScaffold(sub, third, flags);

  throw new Error(`Unknown command "${command}". Run "taaruu help" for usage.`);
}

try {
  main();
} catch (error) {
  console.error(`taaruu error: ${error.message}`);
  process.exitCode = 1;
}
