import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './frontmatter.mjs';

const RULES_MAX_BYTES = 24000;

function readJson(filePath, errors, label) {
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing required file: ${label}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${label}: ${err.message}`);
    return null;
  }
}

function extractRelativeMarkdownLinks(markdown) {
  const links = [];
  const regex = /\[[^\]]+\]\(([^)]+)\)/g;
  let match = regex.exec(markdown);
  while (match !== null) {
    const target = match[1].split('#')[0].trim();
    if (target && !/^(https?:|mailto:|conversation:)/i.test(target)) {
      links.push(target);
    }
    match = regex.exec(markdown);
  }
  return links;
}

function validateManifests(rootDir, errors) {
  const pkg = readJson(path.join(rootDir, 'package.json'), errors, 'package.json');
  const plugin = readJson(path.join(rootDir, 'plugin.json'), errors, 'plugin.json');
  const claudePlugin = readJson(path.join(rootDir, '.claude-plugin', 'plugin.json'), errors, '.claude-plugin/plugin.json');
  const marketplace = readJson(path.join(rootDir, '.claude-plugin', 'marketplace.json'), errors, '.claude-plugin/marketplace.json');
  const hooks = readJson(path.join(rootDir, 'hooks.json'), errors, 'hooks.json');
  const claudeHooks = readJson(path.join(rootDir, 'hooks', 'claude-hooks.json'), errors, 'hooks/claude-hooks.json');
  const registry = readJson(path.join(rootDir, 'registry.json'), errors, 'registry.json');

  if (pkg && !pkg.name) errors.push('package.json missing "name"');
  if (plugin && !plugin.name) errors.push('plugin.json missing "name"');
  if (claudePlugin && !claudePlugin.name) errors.push('.claude-plugin/plugin.json missing "name"');
  if (marketplace) validateMarketplace(marketplace, errors);
  if (hooks) validateHooks(rootDir, hooks, errors);
  if (claudeHooks) validateClaudeHooks(rootDir, claudeHooks, errors);
  return registry;
}

function validateMarketplace(marketplace, errors) {
  if (!marketplace.name) errors.push('.claude-plugin/marketplace.json missing "name"');
  if (!Array.isArray(marketplace.plugins) || marketplace.plugins.length === 0) {
    errors.push('.claude-plugin/marketplace.json must define a non-empty "plugins" array');
    return;
  }
  for (const entry of marketplace.plugins) {
    if (!entry.name || !entry.source) {
      errors.push('.claude-plugin/marketplace.json plugin entries require "name" and "source"');
    }
  }
}

function validateClaudeHooks(rootDir, claudeHooks, errors) {
  const hookMap = claudeHooks?.hooks;
  if (!hookMap || typeof hookMap !== 'object') {
    errors.push('hooks/claude-hooks.json missing top-level "hooks" object');
    return;
  }
  for (const [eventName, groups] of Object.entries(hookMap)) {
    for (const handler of (groups ?? []).flatMap((g) => g.hooks ?? [])) {
      const scriptMatch = typeof handler.command === 'string' ? handler.command.match(/(\.\/[^\s"']+\.mjs)/) : null;
      if (!scriptMatch) {
        errors.push(`Claude hook "${eventName}" handler missing .mjs script command`);
      } else if (!fs.existsSync(path.resolve(rootDir, scriptMatch[1]))) {
        errors.push(`Claude hook "${eventName}" references missing script: ${scriptMatch[1]}`);
      }
    }
  }
}

function validateHooks(rootDir, hooksConfig, errors) {
  for (const [hookName, spec] of Object.entries(hooksConfig)) {
    const groups = [
      ...(spec.SessionStart ?? []),
      ...(spec.PreInvocation ?? []),
      ...(spec.PostInvocation ?? []),
      ...(spec.Stop ?? []),
      ...((spec.PreToolUse ?? []).flatMap((g) => g.hooks ?? [])),
      ...((spec.PostToolUse ?? []).flatMap((g) => g.hooks ?? [])),
    ];

    for (const handler of groups) {
      if (typeof handler.command !== 'string') {
        errors.push(`Hook "${hookName}" handler missing command`);
        continue;
      }
      const scriptMatch = handler.command.match(/(\.\/[^\s"']+\.mjs)/);
      if (scriptMatch) {
        const targetPath = path.resolve(rootDir, scriptMatch[1]);
        if (!fs.existsSync(targetPath)) {
          errors.push(`Hook "${hookName}" references missing script: ${scriptMatch[1]}`);
        }
      }
    }
  }
}

function validateRules(rootDir, errors) {
  const rulesPath = path.join(rootDir, 'rules', 'AGENTS.md');
  if (!fs.existsSync(rulesPath)) {
    errors.push('Missing rules/AGENTS.md');
    return 0;
  }
  const bytes = fs.statSync(rulesPath).size;
  if (bytes > RULES_MAX_BYTES) {
    errors.push(`rules/AGENTS.md exceeds 24,000 byte limit (${bytes} bytes)`);
  }
  return bytes;
}

function validateSkills(rootDir, registry, errors) {
  const skillsDir = path.join(rootDir, 'skills');
  if (!fs.existsSync(skillsDir)) {
    errors.push('Missing skills/ directory');
    return new Set();
  }

  const registeredIds = new Set((registry?.skills ?? []).map((s) => s.id));
  const diskIds = new Set();

  for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skillId = entry.name;
    diskIds.add(skillId);

    const skillFile = path.join(skillsDir, skillId, 'SKILL.md');
    if (!fs.existsSync(skillFile)) {
      errors.push(`Skill directory "${skillId}" missing SKILL.md`);
      continue;
    }

    const content = fs.readFileSync(skillFile, 'utf8');
    const { data, body } = parseFrontmatter(content);
    if (data.name !== skillId) {
      errors.push(`Skill "${skillId}" frontmatter name "${data.name ?? ''}" must match folder name`);
    }
    if (!data.description || String(data.description).trim().length < 20) {
      errors.push(`Skill "${skillId}" needs a meaningful third-person description`);
    }
    if (!registeredIds.has(skillId)) {
      errors.push(`Skill "${skillId}" is not registered in registry.json`);
    }

    for (const relLink of extractRelativeMarkdownLinks(body)) {
      const resolved = path.resolve(path.dirname(skillFile), relLink);
      if (!fs.existsSync(resolved)) {
        errors.push(`Skill "${skillId}" has broken relative link: ${relLink}`);
      }
    }
  }

  for (const id of registeredIds) {
    if (!diskIds.has(id)) {
      errors.push(`registry.json lists missing skill directory: ${id}`);
    }
  }

  return diskIds;
}

function validateAgents(rootDir, registry, errors) {
  const agentsDir = path.join(rootDir, 'agents');
  if (!fs.existsSync(agentsDir)) {
    errors.push('Missing agents/ directory');
    return new Set();
  }

  const registeredIds = new Set((registry?.agents ?? []).map((a) => a.id));
  const diskIds = new Set();

  for (const entry of fs.readdirSync(agentsDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const agentId = entry.name.replace(/\.md$/, '');
    diskIds.add(agentId);

    const content = fs.readFileSync(path.join(agentsDir, entry.name), 'utf8');
    const { data } = parseFrontmatter(content);
    if (data.name !== agentId) {
      errors.push(`Agent "${agentId}" frontmatter name "${data.name ?? ''}" must match filename`);
    }
    if (!data.description) errors.push(`Agent "${agentId}" missing frontmatter description`);
    if (!data.domain) errors.push(`Agent "${agentId}" missing frontmatter domain`);
    if (!registeredIds.has(agentId)) {
      errors.push(`Agent "${agentId}" is not registered in registry.json`);
    }
  }

  for (const id of registeredIds) {
    if (!diskIds.has(id)) {
      errors.push(`registry.json lists missing agent file: ${id}.md`);
    }
  }

  return diskIds;
}

function validateProfilesAndTemplates(rootDir, registry, skillIds, agentIds, errors) {
  const profilesDir = path.join(rootDir, 'profiles');
  if (!fs.existsSync(profilesDir)) {
    errors.push('Missing profiles/ directory');
    return 0;
  }

  let profileCount = 0;
  for (const entry of fs.readdirSync(profilesDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    profileCount += 1;
    const profile = readJson(path.join(profilesDir, entry.name), errors, `profiles/${entry.name}`);
    if (!profile) continue;

    for (const skill of profile.skills ?? []) {
      if (!skillIds.has(skill)) errors.push(`Profile "${entry.name}" references unknown skill "${skill}"`);
    }
    for (const agent of profile.agents ?? []) {
      if (!agentIds.has(agent)) errors.push(`Profile "${entry.name}" references unknown agent "${agent}"`);
    }
    for (const rule of profile.rules ?? []) {
      if (!fs.existsSync(path.join(rootDir, rule))) errors.push(`Profile "${entry.name}" missing rule "${rule}"`);
    }
  }

  for (const templateRel of registry?.templates ?? []) {
    if (!fs.existsSync(path.join(rootDir, templateRel))) {
      errors.push(`registry.json references missing template: ${templateRel}`);
    }
  }

  return profileCount;
}

/**
 * Validate the entire Taaruu repository and return structured summary + errors.
 */
export function validateRepository(rootDir) {
  const errors = [];
  const registry = validateManifests(rootDir, errors);
  const rulesBytes = validateRules(rootDir, errors);
  const skillIds = validateSkills(rootDir, registry, errors);
  const agentIds = validateAgents(rootDir, registry, errors);
  const profileCount = validateProfilesAndTemplates(rootDir, registry, skillIds, agentIds, errors);

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      rulesBytes,
      skills: skillIds.size,
      agents: agentIds.size,
      profiles: profileCount,
      hooks: (registry?.hooks ?? []).length,
      templates: (registry?.templates ?? []).length,
    },
  };
}
