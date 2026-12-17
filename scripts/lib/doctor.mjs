import fs from 'node:fs';
import path from 'node:path';
import { detectProjectStack } from './detect.mjs';

const SKIP_DIRS = new Set(['node_modules', '.next', '.expo', 'dist', 'build', '.git', 'coverage']);
const MAX_SCAN_FILES = 400;
const MAX_COMPONENT_LINES = 250;

const FILE_CHECKS = [
  {
    id: 'hardcoded-secret',
    severity: 'CRITICAL',
    penalty: 20,
    regex: /-----BEGIN\s+[A-Z0-9 ]*PRIVATE KEY-----|\b(sk_live_[0-9A-Za-z]{12,}|ghp_[0-9A-Za-z]{20,}|AKIA[0-9A-Z]{16})\b/,
    message: 'Hardcoded secret or private key detected',
  },
  {
    id: 'browser-token-storage',
    severity: 'CRITICAL',
    penalty: 20,
    regex: /\b(localStorage|sessionStorage)\.setItem\s*\(\s*['"][^'"]*(token|jwt|refresh|access_token)[^'"]*['"]/i,
    message: 'Auth token persisted in localStorage/sessionStorage (use HttpOnly cookies or expo-secure-store)',
  },
  {
    id: 'typescript-any',
    severity: 'HIGH',
    penalty: 12,
    extensions: ['.ts', '.tsx'],
    regex: /:\s*any\b|\bas\s+any\b|<any>/,
    message: 'TypeScript "any" usage bypasses type safety',
  },
  {
    id: 'transition-all',
    severity: 'MEDIUM',
    penalty: 8,
    extensions: ['.tsx', '.jsx', '.css'],
    regex: /\btransition-all\b|\btransition:\s*all\b/,
    message: 'Avoid "transition-all"; animate explicit GPU-safe properties',
  },
  {
    id: 'raw-ui-emoji',
    severity: 'MEDIUM',
    penalty: 8,
    extensions: ['.tsx', '.jsx'],
    regex: /[\u{1F680}\u{2728}\u{1F525}\u{26A1}\u{1F4A1}\u{1F389}\u{1F3AF}\u{1F31F}\u{1F4AA}\u{2705}\u{274C}\u{1F4CA}\u{1F512}\u{1F48E}\u{1F3A8}\u{1F4F1}\u{1F4BB}\u{1F6E0}\u{1F449}\u{1F447}]/u,
    message: 'Raw UI emoji found in JSX/TSX; use Lucide or Phosphor vector icons',
  },
  {
    id: 'react-icons',
    severity: 'MEDIUM',
    penalty: 8,
    regex: /from\s+['"]react-icons(?:\/[^'"]*)?['"]/,
    message: 'react-icons mixes icon families and breaks Expo parity; standardize on lucide or phosphor',
  },
];

function collectSourceFiles(projectDir) {
  const roots = ['src', 'app']
    .map((sub) => path.join(projectDir, sub))
    .filter((dir) => fs.existsSync(dir));

  const files = [];
  const stack = [...roots];
  while (stack.length > 0 && files.length < MAX_SCAN_FILES) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (/\.(ts|tsx|js|jsx|css)$/i.test(entry.name)) {
        files.push(full);
        if (files.length >= MAX_SCAN_FILES) break;
      }
    }
  }
  return files;
}

function gradeFromScore(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function addDiagnosticFindings(detected, findings, deductedIds) {
  for (const diag of detected.diagnostics) {
    const isHigh = diag.includes('"strict"') || diag.includes('env.ts') || diag.includes('http-client.ts');
    const severity = isHigh ? 'HIGH' : 'MEDIUM';
    const penalty = isHigh ? 12 : 8;
    const id = `diag-${findings.length}`;
    deductedIds.set(id, penalty);
    findings.push({ id, severity, file: null, message: diag });
  }
}

function scanSourceFiles(projectDir, files, findings, deductedIds) {
  for (const file of files) {
    const rel = path.relative(projectDir, file).replace(/\\/g, '/');
    const ext = path.extname(file).toLowerCase();
    const content = fs.readFileSync(file, 'utf8');
    const lineCount = content.split(/\r?\n/).length;

    if (lineCount > MAX_COMPONENT_LINES && /\.(ts|tsx|js|jsx)$/i.test(ext)) {
      if (!deductedIds.has('oversized-file')) deductedIds.set('oversized-file', 8);
      findings.push({ id: 'oversized-file', severity: 'MEDIUM', file: rel, message: `File exceeds ${MAX_COMPONENT_LINES} lines (${lineCount} lines)` });
    }

    for (const check of FILE_CHECKS) {
      if (check.extensions && !check.extensions.includes(ext)) continue;
      if (check.regex.test(content)) {
        if (!deductedIds.has(check.id)) deductedIds.set(check.id, check.penalty);
        findings.push({ id: check.id, severity: check.severity, file: rel, message: check.message });
      }
    }
  }
}

/**
 * Audit a target React, Next.js, or Expo project and return a 0-100 health scorecard.
 */
export function diagnoseProject(projectDir) {
  const detected = detectProjectStack(projectDir);
  const files = fs.existsSync(projectDir) ? collectSourceFiles(projectDir) : [];
  const findings = [];
  const deductedIds = new Map();

  addDiagnosticFindings(detected, findings, deductedIds);
  scanSourceFiles(projectDir, files, findings, deductedIds);

  const totalPenalty = Array.from(deductedIds.values()).reduce((sum, val) => sum + val, 0);
  const score = Math.max(0, Math.min(100, 100 - totalPenalty));

  const recommendedCommands = [];
  if (detected.isFrontend) {
    recommendedCommands.push('taaruu init');
    if (!fs.existsSync(path.join(projectDir, 'src', 'features'))) recommendedCommands.push('taaruu scaffold base');
    if (!fs.existsSync(path.join(projectDir, 'src', 'shared', 'ui', 'tactile-button.tsx'))) recommendedCommands.push('taaruu scaffold ui');
  }

  return {
    projectDir,
    detected,
    filesScanned: files.length,
    score,
    grade: gradeFromScore(score),
    findings,
    recommendedCommands,
  };
}
