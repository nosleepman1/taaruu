import fs from 'node:fs';
import path from 'node:path';

function validateSlug(name, label) {
  if (!/^[a-z][a-z0-9-]{1,38}$/.test(name)) {
    throw new Error(`Invalid ${label} "${name}". Use lowercase kebab-case (e.g. "invoices", "backend").`);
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

/**
 * Non-destructive Feature-Sliced architectural overlay on top of an existing React, Next.js, or Expo project.
 */
export function scaffoldBase({ rootDir, destDir, stack = 'nextjs', force = false, dryRun = false }) {
  if (!['react', 'nextjs', 'expo'].includes(stack)) {
    throw new Error(`Unsupported stack "${stack}". Use react, nextjs, or expo.`);
  }

  const written = [];
  const skipped = [];
  const isExpo = stack === 'expo';

  const mappings = [
    ['templates/shared/result.ts', 'src/shared/types/result.ts'],
    ['templates/shared/session.store.ts', 'src/shared/stores/session.store.ts'],
    [isExpo ? 'templates/shared/env.expo.ts' : 'templates/shared/env.web.ts', 'src/shared/lib/env.ts'],
    [isExpo ? 'templates/shared/query-client.expo.ts' : 'templates/shared/query-client.web.ts', 'src/shared/lib/query-client.ts'],
    [isExpo ? 'templates/shared/http-client.expo.ts' : 'templates/shared/http-client.web.ts', 'src/shared/api/http-client.ts'],
  ];

  if (stack === 'nextjs') {
    mappings.push(['templates/nextjs/safe-action.ts', 'src/shared/lib/safe-action.ts']);
  }

  for (const [srcRel, destRel] of mappings) {
    const content = fs.readFileSync(path.join(rootDir, srcRel), 'utf8');
    writeFileGuarded(path.join(destDir, destRel), content, { force, dryRun }, written, skipped);
  }

  if (!dryRun) {
    for (const dir of ['src/features', 'src/shared/ui']) {
      fs.mkdirSync(path.join(destDir, dir), { recursive: true });
    }
  }

  return { stack, destDir, dryRun, written, skipped };
}

/**
 * Scaffold a strict Feature-Sliced module under src/features/<featureName>/.
 */
export function scaffoldFeature({ destDir, featureName, stack = 'nextjs', force = false, dryRun = false }) {
  validateSlug(featureName, 'feature name');
  const pascal = toPascalCase(featureName);
  const isExpo = stack === 'expo';
  const base = path.join(destDir, 'src', 'features', featureName);
  const written = [];
  const skipped = [];

  const files = buildFeatureFiles(featureName, pascal, isExpo);
  for (const [relPath, content] of files) {
    writeFileGuarded(path.join(base, relPath), content, { force, dryRun }, written, skipped);
  }

  return { featureName, stack, baseDir: base, dryRun, written, skipped };
}

function buildFeatureFiles(slug, pascal, isExpo) {
  const schemaContent = `import { z } from 'zod';

export const ${pascal}ItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  createdAt: z.string(),
});

export type ${pascal}Item = z.infer<typeof ${pascal}ItemSchema>;
export const ${pascal}ListSchema = z.array(${pascal}ItemSchema);
`;

  const apiContent = `import { httpRequest } from '@/shared/api/http-client';
import type { AppError, Result } from '@/shared/types/result';
import { ${pascal}ListSchema, type ${pascal}Item } from '../schemas/${slug}.schema';

export function fetch${pascal}List(signal?: AbortSignal): Promise<Result<readonly ${pascal}Item[], AppError>> {
  return httpRequest({ path: '/${slug}', schema: ${pascal}ListSchema, signal });
}
`;

  const domainContent = `import type { ${pascal}Item } from '../schemas/${slug}.schema';

export function filter${pascal}ByQuery(
  items: readonly ${pascal}Item[],
  query: string,
): readonly ${pascal}Item[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return items;
  return items.filter((item) => item.title.toLowerCase().includes(normalized));
}
`;

  const hooksContent = `import { useQuery } from '@tanstack/react-query';
import { fetch${pascal}List } from '../api/${slug}.api';

export const ${slug.replace(/-/g, '')}Keys = {
  all: ['${slug}'] as const,
  list: (query: string) => ['${slug}', 'list', query] as const,
};

export function use${pascal}List() {
  return useQuery({
    queryKey: ${slug.replace(/-/g, '')}Keys.all,
    queryFn: async ({ signal }) => {
      const result = await fetch${pascal}List(signal);
      if (!result.ok) throw result.error;
      return result.data;
    },
  });
}
`;

  const storeContent = `import { create } from 'zustand';

interface ${pascal}UiState {
  readonly searchQuery: string;
  readonly setSearchQuery: (query: string) => void;
}

export const use${pascal}UiStore = create<${pascal}UiState>()((set) => ({
  searchQuery: '',
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
`;

  const viewContent = isExpo
    ? `import { Text, View } from 'react-native';
import { use${pascal}List } from '../hooks/use-${slug}';

export function ${pascal}View() {
  const { data, isPending, isError } = use${pascal}List();
  if (isPending) return <View className="p-4"><Text>Loading...</Text></View>;
  if (isError) return <View className="p-4"><Text>Failed to load ${slug}</Text></View>;
  if (!data?.length) return <View className="p-4"><Text>No items yet</Text></View>;
  return <View className="p-4"><Text>{data.length} items</Text></View>;
}
`
    : `import { use${pascal}List } from '../hooks/use-${slug}';

export function ${pascal}View() {
  const { data, isPending, isError } = use${pascal}List();
  if (isPending) return <div className="p-4 text-sm text-muted-foreground">Loading...</div>;
  if (isError) return <div className="p-4 text-sm text-destructive">Failed to load ${slug}.</div>;
  if (!data?.length) return <div className="p-4 text-sm text-muted-foreground">No items yet.</div>;
  return <section className="space-y-3">{data.length} items loaded</section>;
}
`;

  const indexContent = `export { ${pascal}View } from './views/${pascal}View';
export { use${pascal}List, ${slug.replace(/-/g, '')}Keys } from './hooks/use-${slug}';
export type { ${pascal}Item } from './schemas/${slug}.schema';
`;

  return [
    [`schemas/${slug}.schema.ts`, schemaContent],
    [`api/${slug}.api.ts`, apiContent],
    [`domain/${slug}.domain.ts`, domainContent],
    [`hooks/use-${slug}.ts`, hooksContent],
    [`stores/${slug}.store.ts`, storeContent],
    [`views/${pascal}View.tsx`, viewContent],
    ['index.ts', indexContent],
  ];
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
