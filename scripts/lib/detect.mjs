import fs from 'node:fs';
import path from 'node:path';

function stripJsonComments(raw) {
  const withoutComments = raw.replace(
    /"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (token) => (token.startsWith('"') ? token : ''),
  );
  return withoutComments.replace(/,\s*([}\]])/g, '$1');
}

function readJsonSafe(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(stripJsonComments(raw));
  } catch {
    return null;
  }
}

function collectPackageDirs(projectDir) {
  const dirs = [projectDir];
  for (const parent of ['apps', 'packages']) {
    const parentPath = path.join(projectDir, parent);
    if (!fs.existsSync(parentPath)) continue;
    for (const entry of fs.readdirSync(parentPath, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        dirs.push(path.join(parentPath, entry.name));
      }
    }
  }
  return dirs;
}

function collectDependencies(dirs) {
  const deps = new Set();
  for (const dir of dirs) {
    const pkg = readJsonSafe(path.join(dir, 'package.json'));
    if (!pkg) continue;
    for (const group of [pkg.dependencies, pkg.devDependencies, pkg.peerDependencies]) {
      if (group && typeof group === 'object') {
        for (const name of Object.keys(group)) deps.add(name);
      }
    }
  }
  return deps;
}

function hasAnyFile(dir, prefixes) {
  if (!fs.existsSync(dir)) return false;
  const entries = fs.readdirSync(dir);
  return entries.some((name) => prefixes.some((prefix) => name.startsWith(prefix)));
}

function buildDiagnostics(projectDir, detected) {
  const diagnostics = [];
  const tsconfig = readJsonSafe(path.join(projectDir, 'tsconfig.json'));
  const compiler = tsconfig?.compilerOptions ?? {};

  if (tsconfig && compiler.strict !== true) {
    diagnostics.push('tsconfig.json: enable "strict": true');
  }
  if (tsconfig && compiler.noUncheckedIndexedAccess !== true) {
    diagnostics.push('tsconfig.json: enable "noUncheckedIndexedAccess": true');
  }
  if (detected.isFrontend && !fs.existsSync(path.join(projectDir, 'src', 'features'))) {
    diagnostics.push('Missing Feature-Sliced directory: src/features/ (run `taaruu scaffold base`)');
  }
  if (detected.isFrontend && !fs.existsSync(path.join(projectDir, 'src', 'shared', 'lib', 'env.ts'))) {
    diagnostics.push('Missing Zod runtime env validation: src/shared/lib/env.ts');
  }
  if (detected.isFrontend && !fs.existsSync(path.join(projectDir, 'src', 'shared', 'api', 'http-client.ts'))) {
    diagnostics.push('Missing typed single-flight HTTP client: src/shared/api/http-client.ts');
  }
  if (detected.libraries.includes('react-icons')) {
    diagnostics.push('Replace react-icons with lucide-react or @phosphor-icons/react for stroke consistency and Expo parity');
  }
  if (detected.frameworks.includes('expo') && !detected.libraries.includes('expo-secure-store')) {
    diagnostics.push('Expo app missing expo-secure-store for encrypted auth token storage');
  }
  if (detected.frameworks.includes('expo') && !detected.libraries.includes('react-native-reanimated')) {
    diagnostics.push('Expo app missing react-native-reanimated for UI-thread 60/120fps animations');
  }
  return diagnostics;
}

function chooseProfile(frameworks) {
  if (frameworks.includes('nextjs') && frameworks.includes('expo')) return 'frontend-all';
  if (frameworks.includes('nextjs')) return 'frontend-nextjs';
  if (frameworks.includes('expo')) return 'frontend-expo';
  if (frameworks.includes('react')) return 'frontend-react';
  return null;
}

function chooseSkills(detected) {
  if (!detected.isFrontend) return [];
  const skills = ['core-feature-architecture', 'core-typescript-zod', 'fe-react-patterns'];
  if (detected.frameworks.includes('nextjs')) skills.push('fe-nextjs-production');
  if (detected.frameworks.includes('expo')) skills.push('fe-expo-offline-native');
  skills.push('fe-tanstack-zustand-auth');
  if (detected.styling.includes('tailwind') || detected.styling.includes('shadcn') || detected.styling.includes('nativewind')) {
    skills.push('fe-tailwind-shadcn-base');
  }
  skills.push('fe-testing-tdd', 'fe-perf-security', 'fe-design-system', 'fe-motion-interactions', 'fe-onboarding-forms-auth');
  return skills;
}

/**
 * Detect frontend frameworks, styling tools, recommended Taaruu profile, and setup diagnostics.
 */
export function detectProjectStack(projectDir) {
  if (!projectDir || !fs.existsSync(projectDir)) {
    return { isFrontend: false, frameworks: [], styling: [], libraries: [], recommendedProfile: null, recommendedSkills: [], diagnostics: [] };
  }

  const dirs = collectPackageDirs(projectDir);
  const deps = collectDependencies(dirs);
  const frameworks = [];
  const styling = [];
  const libraries = [];

  const hasNext = deps.has('next') || dirs.some((d) => hasAnyFile(d, ['next.config.']));
  const hasExpo = deps.has('expo') || dirs.some((d) => hasAnyFile(d, ['app.json', 'app.config.']));
  const hasReact = deps.has('react') || hasNext || hasExpo;

  if (hasNext) frameworks.push('nextjs');
  if (hasExpo) frameworks.push('expo');
  if (hasReact && !hasNext && !hasExpo) frameworks.push('react');
  if (deps.has('vite')) frameworks.push('vite');

  if (deps.has('tailwindcss')) styling.push('tailwind');
  if (deps.has('nativewind')) styling.push('nativewind');
  if (dirs.some((d) => fs.existsSync(path.join(d, 'components.json'))) || deps.has('class-variance-authority')) {
    styling.push('shadcn');
  }

  const trackedLibraries = [
    '@tanstack/react-query',
    'zustand',
    'zod',
    'react-hook-form',
    '@shopify/flash-list',
    'react-native-mmkv',
    'lucide-react',
    '@phosphor-icons/react',
    'react-icons',
    'motion',
    'framer-motion',
    'react-native-reanimated',
    'expo-secure-store',
    'next-intl',
  ];
  for (const lib of trackedLibraries) {
    if (deps.has(lib)) libraries.push(lib);
  }

  const isFrontend = frameworks.length > 0 || styling.length > 0;
  const detected = { isFrontend, frameworks, styling, libraries };

  return {
    ...detected,
    recommendedProfile: chooseProfile(frameworks),
    recommendedSkills: chooseSkills(detected),
    diagnostics: buildDiagnostics(projectDir, detected),
  };
}
