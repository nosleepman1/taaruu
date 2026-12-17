import fs from 'node:fs';
import path from 'node:path';

function copyRecursive(src, dest, dryRun, operations) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    if (!dryRun) fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry), dryRun, operations);
    }
    return;
  }
  operations.push(dest);
  if (!dryRun) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function writeJsonFile(dest, data, dryRun, operations) {
  operations.push(dest);
  if (!dryRun) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  }
}

function loadProfile(rootDir, profileId) {
  const profilePath = path.join(rootDir, 'profiles', `${profileId}.json`);
  if (!fs.existsSync(profilePath)) {
    throw new Error(`Unknown profile "${profileId}". Expected ${profilePath}`);
  }
  return JSON.parse(fs.readFileSync(profilePath, 'utf8'));
}

function copySkillsAndAgents(rootDir, destRoot, profile, dryRun, operations) {
  for (const skillId of profile.skills ?? []) {
    copyRecursive(path.join(rootDir, 'skills', skillId), path.join(destRoot, 'skills', skillId), dryRun, operations);
  }
  for (const agentId of profile.agents ?? []) {
    copyRecursive(path.join(rootDir, 'agents', `${agentId}.md`), path.join(destRoot, 'agents', `${agentId}.md`), dryRun, operations);
  }
}

function installAntigravityBundleAt(rootDir, bundleRoot, profile, dryRun, operations) {
  copyRecursive(path.join(rootDir, 'plugin.json'), path.join(bundleRoot, 'plugin.json'), dryRun, operations);
  copyRecursive(path.join(rootDir, 'hooks.json'), path.join(bundleRoot, 'hooks.json'), dryRun, operations);
  copyRecursive(path.join(rootDir, 'rules', 'AGENTS.md'), path.join(bundleRoot, 'rules', 'AGENTS.md'), dryRun, operations);
  copyRecursive(path.join(rootDir, 'scripts', 'hooks'), path.join(bundleRoot, 'scripts', 'hooks'), dryRun, operations);
  copyRecursive(path.join(rootDir, 'scripts', 'lib', 'detect.mjs'), path.join(bundleRoot, 'scripts', 'lib', 'detect.mjs'), dryRun, operations);
  copySkillsAndAgents(rootDir, bundleRoot, profile, dryRun, operations);
}

function installClaudeBundle(rootDir, destDir, profile, dryRun, operations) {
  const claudeRoot = path.join(destDir, '.claude');
  const pluginMeta = JSON.parse(fs.readFileSync(path.join(rootDir, '.claude-plugin', 'plugin.json'), 'utf8'));

  writeJsonFile(path.join(claudeRoot, '.claude-plugin', 'plugin.json'), {
    ...pluginMeta,
    profile: profile.id,
  }, dryRun, operations);
  copyRecursive(path.join(rootDir, 'rules', 'AGENTS.md'), path.join(claudeRoot, 'CLAUDE.md'), dryRun, operations);
  copyRecursive(path.join(rootDir, 'hooks', 'claude-hooks.json'), path.join(claudeRoot, 'hooks', 'claude-hooks.json'), dryRun, operations);
  copyRecursive(path.join(rootDir, 'scripts', 'hooks'), path.join(claudeRoot, 'scripts', 'hooks'), dryRun, operations);
  copyRecursive(path.join(rootDir, 'scripts', 'lib', 'detect.mjs'), path.join(claudeRoot, 'scripts', 'lib', 'detect.mjs'), dryRun, operations);
  copySkillsAndAgents(rootDir, claudeRoot, profile, dryRun, operations);
}

function validateTarget(target, allowAuto = false) {
  const allowed = allowAuto ? ['auto', 'antigravity', 'claude', 'both'] : ['antigravity', 'claude', 'both'];
  if (!allowed.includes(target)) {
    throw new Error(`Invalid target "${target}". Expected ${allowed.join(', ')}.`);
  }
}

/**
 * Detect globally installed agent harnesses (Antigravity and/or Claude Code).
 */
export function detectInstalledHarnesses(homeDir) {
  const antigravity = fs.existsSync(path.join(homeDir, '.gemini'));
  const claude = fs.existsSync(path.join(homeDir, '.claude'));
  const targets = [];
  if (antigravity) targets.push('antigravity');
  if (claude) targets.push('claude');
  if (targets.length === 0) targets.push('antigravity', 'claude');
  return { antigravity, claude, targets };
}

/**
 * Install a Taaruu profile into Antigravity (.agents/plugins/taaruu), Claude Code (.claude/), or both.
 */
export function installProfile({ rootDir, profileId, target = 'both', destDir, dryRun = false }) {
  if (!destDir) throw new Error('Destination directory (destDir) is required');
  validateTarget(target);

  const profile = loadProfile(rootDir, profileId);
  const operations = [];

  if (target === 'antigravity' || target === 'both') {
    installAntigravityBundleAt(rootDir, path.join(destDir, '.agents', 'plugins', 'taaruu'), profile, dryRun, operations);
  }
  if (target === 'claude' || target === 'both') {
    installClaudeBundle(rootDir, destDir, profile, dryRun, operations);
  }

  return {
    profileId: profile.id,
    target,
    destDir,
    dryRun,
    filesCount: operations.length,
    files: operations,
  };
}

/**
 * Safely install Taaruu globally without overwriting existing AGENTS.md, CLAUDE.md, or settings.json.
 */
export function installGlobal({ rootDir, homeDir, profileId = 'frontend-all', target = 'auto', dryRun = false }) {
  if (!homeDir) throw new Error('Home directory (homeDir) is required');
  validateTarget(target, true);

  const detectedHarnesses = detectInstalledHarnesses(homeDir);
  const resolvedTargets = target === 'auto'
    ? detectedHarnesses.targets
    : target === 'both'
      ? ['antigravity', 'claude']
      : [target];

  const profile = loadProfile(rootDir, profileId);
  const operations = [];

  if (resolvedTargets.includes('antigravity')) {
    const agyPluginRoot = path.join(homeDir, '.gemini', 'config', 'plugins', 'taaruu');
    installAntigravityBundleAt(rootDir, agyPluginRoot, profile, dryRun, operations);
  }
  if (resolvedTargets.includes('claude')) {
    const claudeRoot = path.join(homeDir, '.claude');
    copyRecursive(path.join(rootDir, 'rules', 'AGENTS.md'), path.join(claudeRoot, 'rules', 'taaruu.md'), dryRun, operations);
    copyRecursive(path.join(rootDir, 'hooks', 'claude-hooks.json'), path.join(claudeRoot, 'hooks', 'taaruu-claude-hooks.json'), dryRun, operations);
    copySkillsAndAgents(rootDir, claudeRoot, profile, dryRun, operations);
  }

  return {
    profileId: profile.id,
    target,
    resolvedTargets,
    detectedHarnesses,
    homeDir,
    dryRun,
    filesCount: operations.length,
    files: operations,
  };
}

function removePathSafe(targetPath, dryRun, removed) {
  if (!fs.existsSync(targetPath)) return;
  removed.push(targetPath);
  if (!dryRun) {
    fs.rmSync(targetPath, { recursive: true, force: true });
  }
}

/**
 * Remove only Taaruu global files without touching pre-existing ECC files or settings.
 */
export function uninstallGlobal({ rootDir, homeDir, target = 'both', dryRun = false }) {
  if (!homeDir) throw new Error('Home directory (homeDir) is required');
  validateTarget(target);

  const registry = JSON.parse(fs.readFileSync(path.join(rootDir, 'registry.json'), 'utf8'));
  const removed = [];

  if (target === 'antigravity' || target === 'both') {
    removePathSafe(path.join(homeDir, '.gemini', 'config', 'plugins', 'taaruu'), dryRun, removed);
  }
  if (target === 'claude' || target === 'both') {
    const claudeRoot = path.join(homeDir, '.claude');
    removePathSafe(path.join(claudeRoot, 'rules', 'taaruu.md'), dryRun, removed);
    removePathSafe(path.join(claudeRoot, 'hooks', 'taaruu-claude-hooks.json'), dryRun, removed);
    for (const skill of registry.skills ?? []) {
      removePathSafe(path.join(claudeRoot, 'skills', skill.id), dryRun, removed);
    }
    for (const agent of registry.agents ?? []) {
      removePathSafe(path.join(claudeRoot, 'agents', `${agent.id}.md`), dryRun, removed);
    }
  }

  return { target, homeDir, dryRun, removedCount: removed.length, removed };
}
