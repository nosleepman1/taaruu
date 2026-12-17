import fs from 'node:fs';

const DENY_PATTERNS = [
  { regex: /\brm\s+-rf\s+(\/|~\/?|\\|\$HOME\b)/i, reason: 'Blocked catastrophic filesystem deletion command.' },
  { regex: /\bgit\s+push\b[^\n]*(--force|-f)\b[^\n]*\b(main|master)\b/i, reason: 'Blocked force-push to protected main/master branch.' },
  { regex: /\bformat\s+[a-z]:/i, reason: 'Blocked disk format command.' },
  { regex: /\b(curl|wget)\b[^\n]*\|\s*(sh|bash|zsh)\b/i, reason: 'Blocked unverified remote pipe-to-shell command.' },
];

const ASK_PATTERNS = [
  { regex: /\bgit\s+reset\s+--hard\b/i, reason: 'Confirm hard git reset (discards uncommitted work).' },
  { regex: /\bprisma\s+migrate\s+reset\b/i, reason: 'Confirm destructive database migration reset.' },
  { regex: /\beas\s+submit\b/i, reason: 'Confirm store submission (App Store / Google Play).' },
  { regex: /\bgit\s+add\b[^\n]*\.env\b/i, reason: 'Confirm staging .env file (verify no secrets are tracked).' },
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
  const command = String(
    payload?.toolCall?.args?.CommandLine ??
      payload?.toolCall?.args?.command ??
      payload?.tool_input?.command ??
      '',
  );

  for (const rule of DENY_PATTERNS) {
    if (rule.regex.test(command)) {
      emitDecision(isClaude, 'deny', rule.reason);
      return;
    }
  }
  for (const rule of ASK_PATTERNS) {
    if (rule.regex.test(command)) {
      emitDecision(isClaude, 'ask', rule.reason);
      return;
    }
  }

  emitDecision(isClaude, 'allow');
}

try {
  main();
} catch {
  process.stdout.write('{"decision":"allow"}\n');
}
