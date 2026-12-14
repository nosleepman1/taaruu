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
    regex: /\blocalStorage\.setItem\s*\(\s*['"][^'"]*(token|jwt|refresh|access_token)[^'"]*['"]/i,
    reason: 'Taaruu Auth Guard: Never store auth/refresh tokens in localStorage (use HttpOnly cookies on Web or expo-secure-store on Mobile).',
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
    regex: /[\u{1F680}\u{2728}\u{1F525}\u{26A1}\u{1F4A1}\u{1F389}]/u,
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

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function isUiComponentTarget(args, inspectedText) {
  const targetPath = String(args.Path ?? args.path ?? '');
  if (targetPath) {
    return /\.(tsx|jsx)$/i.test(targetPath);
  }
  return /<[A-Za-z][A-Za-z0-9.]*|className=|from\s+['"]react-icons/.test(inspectedText);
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

  const args = payload?.toolCall?.args ?? {};
  const inspectedText = String(args.Content ?? args.Replacement ?? args.content ?? '');
  if (!inspectedText) {
    process.stdout.write('{"decision":"allow"}\n');
    return;
  }

  for (const rule of DENY_RULES) {
    if (rule.regex.test(inspectedText)) {
      process.stdout.write(`${JSON.stringify({ decision: 'deny', reason: rule.reason })}\n`);
      return;
    }
  }
  for (const rule of ASK_SECURITY_RULES) {
    if (rule.regex.test(inspectedText)) {
      process.stdout.write(`${JSON.stringify({ decision: 'ask', reason: rule.reason })}\n`);
      return;
    }
  }
  if (isUiComponentTarget(args, inspectedText)) {
    for (const rule of ASK_DESIGN_RULES) {
      if (rule.regex.test(inspectedText)) {
        process.stdout.write(`${JSON.stringify({ decision: 'ask', reason: rule.reason })}\n`);
        return;
      }
    }
  }

  process.stdout.write('{"decision":"allow"}\n');
}

try {
  main();
} catch {
  process.stdout.write('{"decision":"allow"}\n');
}
