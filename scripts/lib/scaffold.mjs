import fs from 'node:fs';
import path from 'node:path';
import { buildFeatureFiles } from './scaffold-feature-files.mjs';

function validateSlug(name, label) {
  if (!/^[a-z][a-z0-9-]{1,38}$/.test(name)) {
    throw new Error(`Invalid ${label} "${name}". Use lowercase kebab-case (e.g. "invoices", "backend").`);
  }
}

function validateStack(stack) {
  if (!['react', 'nextjs', 'expo'].includes(stack)) {
    throw new Error(`Unsupported stack "${stack}". Use react, nextjs, or expo.`);
  }
}

function writeFileGuarded(destPath, content, { force = false, dryRun = false }, written, skipped) {
  if (fs.existsSync(destPath) && !force) {
    skipped.push(destPath);
    return;
  }
  written.push(destPath);
  if (!dryRun) {
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, content, 'utf8');
  }
}

function toPascalCase(slug) {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function copyTemplateMappings({ rootDir, destDir, mappings, force, dryRun }) {
  const written = [];
  const skipped = [];
  for (const [srcRel, destRel] of mappings) {
    const content = fs.readFileSync(path.join(rootDir, srcRel), 'utf8');
    writeFileGuarded(path.join(destDir, destRel), content, { force, dryRun }, written, skipped);
  }
  return { written, skipped };
}

/**
 * Non-destructive Feature-Sliced architectural overlay on top of an existing React, Next.js, or Expo project.
 */
export function scaffoldBase({ rootDir, destDir, stack = 'nextjs', force = false, dryRun = false }) {
  validateStack(stack);
  const isExpo = stack === 'expo';
  const envTemplate = isExpo
    ? 'templates/shared/env.expo.ts'
    : stack === 'react'
      ? 'templates/shared/env.vite.ts'
      : 'templates/shared/env.web.ts';

  const mappings = [
    ['templates/shared/result.ts', 'src/shared/types/result.ts'],
    ['templates/shared/cn.ts', 'src/shared/lib/cn.ts'],
    ['templates/shared/session.store.ts', 'src/shared/stores/session.store.ts'],
    [envTemplate, 'src/shared/lib/env.ts'],
    [isExpo ? 'templates/shared/query-client.expo.ts' : 'templates/shared/query-client.web.ts', 'src/shared/lib/query-client.ts'],
    [isExpo ? 'templates/shared/http-client.expo.ts' : 'templates/shared/http-client.web.ts', 'src/shared/api/http-client.ts'],
  ];

  if (stack === 'nextjs') {
    mappings.push(['templates/nextjs/safe-action.ts', 'src/shared/lib/safe-action.ts']);
  }

  const { written, skipped } = copyTemplateMappings({ rootDir, destDir, mappings, force, dryRun });
  if (!dryRun) {
    for (const dir of ['src/features', 'src/shared/ui']) {
      fs.mkdirSync(path.join(destDir, dir), { recursive: true });
    }
  }

  return { stack, destDir, dryRun, written, skipped };
}

/**
 * Non-destructive installation of Taaruu Design Engineering UI primitives into src/shared/ui/.
 */
export function scaffoldUi({ rootDir, destDir, stack = 'nextjs', force = false, dryRun = false }) {
  validateStack(stack);
  const mappings = [
    ['templates/shared/cn.ts', 'src/shared/lib/cn.ts'],
    ['templates/components/tactile-button.tsx', 'src/shared/ui/tactile-button.tsx'],
    ['templates/components/skeleton-card.tsx', 'src/shared/ui/skeleton-card.tsx'],
    ['templates/components/multi-step-form.tsx', 'src/shared/ui/multi-step-form.tsx'],
    ['templates/components/social-auth-buttons.tsx', 'src/shared/ui/social-auth-buttons.tsx'],
    ['templates/components/shadcn-cva-component.tsx', 'src/shared/ui/status-badge.tsx'],
  ];

  const { written, skipped } = copyTemplateMappings({ rootDir, destDir, mappings, force, dryRun });
  return { stack, destDir, dryRun, written, skipped };
}

/**
 * Scaffold a strict Feature-Sliced module under src/features/<featureName>/.
 */
export function scaffoldFeature({ destDir, featureName, stack = 'nextjs', force = false, dryRun = false }) {
  validateSlug(featureName, 'feature name');
  validateStack(stack);
  const pascal = toPascalCase(featureName);
  const isExpo = stack === 'expo';
  const base = path.join(destDir, 'src', 'features', featureName);
  const written = [];
  const skipped = [];

  for (const [relPath, content] of buildFeatureFiles(featureName, pascal, isExpo)) {
    writeFileGuarded(path.join(base, relPath), content, { force, dryRun }, written, skipped);
  }

  return { featureName, stack, baseDir: base, dryRun, written, skipped };
}

/**
 * Scaffold a new Taaruu domain (e.g. "backend", "devops") and update registry.json immutably.
 */
export function scaffoldDomain({ rootDir, domainName }) {
  validateSlug(domainName, 'domain name');
  const registryPath = path.join(rootDir, 'registry.json');
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));

  if ((registry.domains ?? []).includes(domainName)) {
    throw new Error(`Domain "${domainName}" already exists in registry.json`);
  }

  const skillId = `${domainName}-architecture`;
  const agentId = `${domainName}-architect`;
  const profileId = `${domainName}-all`;
  const pascal = toPascalCase(domainName);

  const skillDir = path.join(rootDir, 'skills', skillId);
  fs.mkdirSync(skillDir, { recursive: true });
  fs.writeFileSync(
    path.join(skillDir, 'SKILL.md'),
    `---
name: ${skillId}
description: >-
  Architectural standards and modular boundaries for the ${domainName} domain.
  Use when designing or reviewing ${domainName} modules and services.
metadata:
  domain: ${domainName}
  stacks:
    - ${domainName}
  version: "1.0.0"
---

# ${pascal} Architecture

Define modular layers, strict Zod contracts, and verification checklists for ${domainName}.
`,
    'utf8',
  );

  fs.writeFileSync(
    path.join(rootDir, 'agents', `${agentId}.md`),
    `---
name: ${agentId}
description: Senior ${pascal} Architect specializing in modular architecture, strict contracts, and production readiness.
domain: ${domainName}
stacks:
  - ${domainName}
tools: Read, Write, Edit, Grep, Glob
---

# Taaruu ${pascal} Architect

Design modular, strictly typed, test-verified ${domainName} systems aligned with Taaruu core contracts.
`,
    'utf8',
  );

  fs.writeFileSync(
    path.join(rootDir, 'profiles', `${profileId}.json`),
    `${JSON.stringify({
      id: profileId,
      name: `Taaruu ${pascal} Suite`,
      description: `Core + ${domainName} domain rules, skills, and agents.`,
      domains: ['core', domainName],
      rules: ['rules/AGENTS.md'],
      skills: ['core-feature-architecture', 'core-typescript-zod', skillId],
      agents: [agentId],
      hooks: registry.hooks ?? [],
    }, null, 2)}\n`,
    'utf8',
  );

  const nextRegistry = {
    ...registry,
    domains: [...(registry.domains ?? []), domainName],
    plannedDomains: (registry.plannedDomains ?? []).filter((d) => d !== domainName),
    skills: [
      ...(registry.skills ?? []),
      { id: skillId, domain: domainName, stacks: [domainName], path: `skills/${skillId}/SKILL.md` },
    ],
    agents: [
      ...(registry.agents ?? []),
      { id: agentId, domain: domainName, stacks: [domainName], path: `agents/${agentId}.md` },
    ],
    profiles: [
      ...(registry.profiles ?? []),
      { id: profileId, path: `profiles/${profileId}.json` },
    ],
  };

  fs.writeFileSync(registryPath, `${JSON.stringify(nextRegistry, null, 2)}\n`, 'utf8');
  return { domainName, skillId, agentId, profileId };
}
