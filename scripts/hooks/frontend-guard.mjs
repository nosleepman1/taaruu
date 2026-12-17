import fs from 'node:fs';

const DENY_RULES = [
  {
    regex: /-----BEGIN\s+[A-Z0-9 ]*PRIVATE KEY-----/,
    reason: 'Taaruu Security Guard: Private key material must never be written to source files.',
  },
  {
    regex: /\b(sk_live_[0-9A-Za-z]{12,}|ghp_[0-9A-Za-z]{20,}|AKIA[0-9A-Z]{16})\b/,
    reason: 'Taaruu Security Guard: Hardcoded production secret/token detected.',
  },
  {
    regex: /\b(NEXT_PUBLIC|EXPO_PUBLIC)_[A-Z0-9_]*(SECRET|PRIVATE_KEY|SERVICE_ROLE|DATABASE_URL)\b/,
    reason: 'Taaruu Security Guard: Private credential cannot be exposed in NEXT_PUBLIC_* or EXPO_PUBLIC_* variables.',
  },
  {
    regex: /\b(localStorage|sessionStorage)\.setItem\s*\(\s*['"][^'"]*(token|jwt|refresh|access_token)[^'"]*['"]/i,
    reason: 'Taaruu Auth Guard: Never store auth/refresh tokens in browser Web Storage (use HttpOnly cookies on Web or expo-secure-store on Mobile).',
  },
];

const ASK_SECURITY_RULES = [
  {
    regex: /\bdangerouslySetInnerHTML\b/,
    reason: 'Taaruu Security Guard: Verify HTML is sanitized (e.g., DOMPurify) before using dangerouslySetInnerHTML.',
  },
  {
    regex: /\beval\s*\(/,
    reason: 'Taaruu Security Guard: Confirm intentional use of eval().',
  },
  {
    regex: /\bAsyncStorage\.setItem\s*\(\s*['"][^'"]*(token|jwt|refresh|access_token)[^'"]*['"]/i,
    reason: 'Taaruu Auth Guard: Avoid AsyncStorage for auth tokens on Expo; prefer expo-secure-store.',
  },
];

const ASK_DESIGN_RULES = [
  {
    regex: /[\u{1F680}\u{2728}\u{1F525}\u{26A1}\u{1F4A1}\u{1F389}\u{1F3AF}\u{1F31F}\u{1F4AA}\u{2705}\u{274C}\u{1F4CA}\u{1F512}\u{1F48E}\u{1F3A8}\u{1F4F1}\u{1F4BB}\u{1F6E0}\u{1F449}\u{1F447}]/u,
    reason: 'Taaruu Anti-Slop Guard: Avoid raw emojis as UI icons; use Lucide or Phosphor vector icons instead.',
  },
  {
    regex: /\btransition-all\b|\btransition:\s*all\b/,
    reason: 'Taaruu Motion Guard: Avoid transition-all; transition explicit GPU-safe properties (transform, opacity, background-color).',
  },
  {
    regex: /from\s+['"]react-icons(?:\/[^'"]*)?['"]/,
    reason: 'Taaruu Icon Guard: Avoid mixing icon families via react-icons; standardize on lucide-react or @phosphor-icons/react.',
  },
];

const ASK_TS_RULES = [
  {
    regex: /:\s*any\b|\bas\s+any\b|<any>/,
    reason: 'Taaruu Strict TS Guard: Avoid "any"; use "unknown" with Zod parsing or explicit type guards.',
  },
];

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function emitDecision(isClaude, decision, reason) {
  if (isClaude) {
    process.stdout.write(
      `${JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: decision,
          ...(reason ? { permissionDecisionReason: reason } : {}),
        },
      })}\n`,
    );
    return;
  }
  process.stdout.write(`${JSON.stringify(reason ? { decision, reason } : { decision })}\n`);
}

function isUiComponentTarget(targetPath, inspectedText) {
  if (targetPath) return /\.(tsx|jsx)$/i.test(targetPath);
  return /<[A-Za-z][A-Za-z0-9.]*|className=|from\s+['"]react-icons/.test(inspectedText);
}

function isTypeScriptTarget(targetPath) {
  return Boolean(targetPath && /\.(ts|tsx)$/i.test(targetPath));
}

function main() {
  const raw = readStdin().trim();
  if (!raw) {
    process.stdout.write('{"decision":"allow"}\n');
    return;
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    process.stdout.write('{"decision":"allow"}\n');
    return;
  }

  const isClaude = Boolean(payload?.tool_input);
  const args = payload?.toolCall?.args ?? payload?.tool_input ?? {};
  const targetPath = String(args.Path ?? args.path ?? args.file_path ?? '');
  const inspectedText = String(args.Content ?? args.Replacement ?? args.content ?? args.new_string ?? '');
  if (!inspectedText) {
    emitDecision(isClaude, 'allow');
    return;
  }

  for (const rule of DENY_RULES) {
    if (rule.regex.test(inspectedText)) {
      emitDecision(isClaude, 'deny', rule.reason);
      return;
    }
  }
  for (const rule of ASK_SECURITY_RULES) {
    if (rule.regex.test(inspectedText)) {
      emitDecision(isClaude, 'ask', rule.reason);
      return;
    }
  }
  if (isUiComponentTarget(targetPath, inspectedText)) {
    for (const rule of ASK_DESIGN_RULES) {
      if (rule.regex.test(inspectedText)) {
        emitDecision(isClaude, 'ask', rule.reason);
        return;
      }
    }
  }
  if (isTypeScriptTarget(targetPath)) {
    for (const rule of ASK_TS_RULES) {
      if (rule.regex.test(inspectedText)) {
        emitDecision(isClaude, 'ask', rule.reason);
        return;
      }
    }
  }

  emitDecision(isClaude, 'allow');
}

try {
  main();
} catch {
  process.stdout.write('{"decision":"allow"}\n');
}
