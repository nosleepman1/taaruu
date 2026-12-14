import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 300;
const MERGE_CONFLICT_RE = /^(<{7}\s|={7}$|>{7}\s)/m;

const TEMPLATE_BANS = [
  { regex: /:\s*any\b|\bas\s+any\b|<any>/, label: 'Forbidden TypeScript "any" type' },
  {
    regex: /\blocalStorage\.setItem\s*\(\s*['"][^'"]*(token|jwt|refresh|access_token)[^'"]*['"]/i,
    label: 'Token persistence in localStorage',
  },
  { regex: /\btransition-all\b|\btransition:\s*all\b/, label: 'Forbidden "transition-all" utility' },
  { regex: /[\u{1F680}\u{2728}\u{1F525}\u{26A1}\u{1F4A1}\u{1F389}]/u, label: 'Forbidden raw UI emoji' },
  { regex: /from\s+['"]react-icons(?:\/[^'"]*)?['"]/, label: 'Forbidden react-icons import' },
  { regex: /-----BEGIN\s+[A-Z0-9 ]*PRIVATE KEY-----/, label: 'Hardcoded private key' },
  { regex: /\b(sk_live_[0-9A-Za-z]{12,}|ghp_[0-9A-Za-z]{20,}|AKIA[0-9A-Z]{16})\b/, label: 'Hardcoded secret token' },
];

function walkFiles(dir, extensions) {
  if (!fs.existsSync(dir)) return [];
  const collected = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collected.push(...walkFiles(full, extensions));
    } else if (!extensions || extensions.some((ext) => entry.name.endsWith(ext))) {
      collected.push(full);
    }
  }
  return collected;
}

function checkLineCap(filePath, relPath, content, errors) {
  const lines = content.split(/\r?\n/).length;
  if (lines > MAX_LINES) {
    errors.push(`${relPath}: exceeds ${MAX_LINES}-line modularity cap (${lines} lines)`);
  }
}

function checkScriptImports(relPath, content, errors) {
  const withoutTemplateStrings = content.replace(/`[\s\S]*?`/g, '""');
  const importRegex = /(?:^|\n)import\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  let match = importRegex.exec(withoutTemplateStrings);
  while (match !== null) {
    const spec = match[1];
    if (!spec.startsWith('node:') && !spec.startsWith('./') && !spec.startsWith('../')) {
      errors.push(`${relPath}: external dependency import "${spec}" violates zero-dep policy`);
    }
    match = importRegex.exec(withoutTemplateStrings);
  }
}

function checkTemplates(rootDir, errors) {
  const files = walkFiles(path.join(rootDir, 'templates'), ['.ts', '.tsx']);
  for (const filePath of files) {
    const relPath = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');
    checkLineCap(filePath, relPath, content, errors);
    for (const rule of TEMPLATE_BANS) {
      if (rule.regex.test(content)) {
        errors.push(`${relPath}: ${rule.label}`);
      }
    }
  }
  return files.length;
}

function checkScripts(rootDir, errors) {
  const files = walkFiles(path.join(rootDir, 'scripts'), ['.mjs']);
  for (const filePath of files) {
    const relPath = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');
    checkLineCap(filePath, relPath, content, errors);
    checkScriptImports(relPath, content, errors);
  }
  return files.length;
}

function checkMergeMarkers(rootDir, errors) {
  const dirs = ['skills', 'agents', 'rules', 'scripts', 'templates', 'profiles'];
  let scanned = 0;
  for (const dir of dirs) {
    for (const filePath of walkFiles(path.join(rootDir, dir))) {
      scanned += 1;
      const content = fs.readFileSync(filePath, 'utf8');
      if (MERGE_CONFLICT_RE.test(content)) {
        const relPath = path.relative(rootDir, filePath).replace(/\\/g, '/');
        errors.push(`${relPath}: unresolved git merge conflict markers detected`);
      }
    }
  }
  return scanned;
}

/**
 * Audit scripts, strict templates, and repository files for zero-dep, zero-any, security, and anti-slop rules.
 */
export function auditRepository(rootDir) {
  const errors = [];
  const scriptsChecked = checkScripts(rootDir, errors);
  const templatesChecked = checkTemplates(rootDir, errors);
  const filesScanned = checkMergeMarkers(rootDir, errors);

  return {
    ok: errors.length === 0,
    errors,
    stats: { scriptsChecked, templatesChecked, filesScanned },
  };
}
