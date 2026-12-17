import fs from 'node:fs';
import { detectProjectStack } from '../lib/detect.mjs';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function isClaudePayload(payload) {
  return Boolean(payload?.hook_event_name || (payload?.session_id && !payload?.conversationId));
}

function main() {
  const raw = readStdin().trim();
  if (!raw) {
    process.stdout.write('{}\n');
    return;
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    process.stdout.write('{}\n');
    return;
  }

  const cwd = payload?.cwd || payload?.workspacePaths?.[0];
  const detected = detectProjectStack(cwd);
  if (!detected.isFrontend) {
    process.stdout.write('{}\n');
    return;
  }

  const summary = [
    `[Taaruu Stack Detector] Detected frameworks: ${detected.frameworks.join(', ') || 'frontend'}`,
    detected.styling.length ? `Styling: ${detected.styling.join(', ')}` : null,
    detected.recommendedProfile ? `Recommended profile: ${detected.recommendedProfile}` : null,
    detected.recommendedSkills.length ? `Load skills as needed: ${detected.recommendedSkills.join(', ')}` : null,
    detected.diagnostics.length ? `Setup diagnostics: ${detected.diagnostics.join(' | ')}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  if (isClaudePayload(payload)) {
    process.stdout.write(
      `${JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'SessionStart',
          additionalContext: summary,
        },
      })}\n`,
    );
    return;
  }

  process.stdout.write(
    `${JSON.stringify({
      injectSteps: [
        {
          systemMessage: {
            systemMessage: summary,
          },
        },
      ],
    })}\n`,
  );
}

try {
  main();
} catch {
  process.stdout.write('{}\n');
}
