import fs from 'node:fs';

const DENY_PATTERNS = [
  { regex: /\brm\s+-rf\s+(\/|~\/?|\\|\$HOME\b)/i, reason: 'Blocked catastrophic filesystem deletion command.' },
  { regex: /\bgit\s+push\b[^\n]*(--force|-f)\b[^\n]*\b(main|master)\b/i, reason: 'Blocked force-push to protected main/master branch.' },
  { regex: /\bformat\s+[a-z]:/i, reason: 'Blocked disk format command.' },
];

const ASK_PATTERNS = [
  { regex: /\bgit\s+reset\s+--hard\b/i, reason: 'Confirm hard git reset (discards uncommitted work).' },
  { regex: /\bprisma\s+migrate\s+reset\b/i, reason: 'Confirm destructive database migration reset.' },
  { regex: /\beas\s+submit\b/i, reason: 'Confirm store submission (App Store / Google Play).' },
];

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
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

  const command = String(payload?.toolCall?.args?.CommandLine ?? payload?.toolCall?.args?.command ?? '');
  for (const rule of DENY_PATTERNS) {
    if (rule.regex.test(command)) {
      process.stdout.write(`${JSON.stringify({ decision: 'deny', reason: rule.reason })}\n`);
      return;
    }
  }
  for (const rule of ASK_PATTERNS) {
    if (rule.regex.test(command)) {
      process.stdout.write(`${JSON.stringify({ decision: 'ask', reason: rule.reason })}\n`);
      return;
    }
  }

  process.stdout.write('{"decision":"allow"}\n');
}

try {
  main();
} catch {
  process.stdout.write('{"decision":"allow"}\n');
}
