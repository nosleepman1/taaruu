/**
 * Parse YAML-style frontmatter from a Markdown string without mutating inputs.
 * Supports scalar fields, nested 1-level mappings (e.g. metadata), and "- item" lists.
 */
export function parseFrontmatter(content) {
  if (typeof content !== 'string') {
    return { data: {}, body: '', raw: '' };
  }

  const normalized = content.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: normalized, raw: '' };
  }

  const raw = match[1];
  const body = match[2].replace(/^\n+/, '');
  const data = parseYamlLines(raw.split('\n'));
  return { data, body, raw };
}

function cleanScalar(value) {
  const trimmed = value.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseYamlLines(lines) {
  const result = {};
  let idx = 0;

  while (idx < lines.length) {
    const line = lines[idx];
    if (!line.trim() || line.trim().startsWith('#')) {
      idx += 1;
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kvMatch) {
      idx += 1;
      continue;
    }

    const key = kvMatch[1];
    const rest = kvMatch[2].trim();

    if (rest === '>-' || rest === '|' || rest === '>') {
      const { text, nextIdx } = readBlockScalar(lines, idx + 1);
      result[key] = text;
      idx = nextIdx;
      continue;
    }

    if (rest === '') {
      const { value, nextIdx } = readNestedBlock(lines, idx + 1);
      result[key] = value;
      idx = nextIdx;
      continue;
    }

    result[key] = cleanScalar(rest);
    idx += 1;
  }

  return result;
}

function readBlockScalar(lines, startIdx) {
  const collected = [];
  let idx = startIdx;
  while (idx < lines.length && (/^\s+/.test(lines[idx]) || lines[idx].trim() === '')) {
    if (lines[idx].trim() === '' && collected.length === 0) {
      idx += 1;
      continue;
    }
    if (lines[idx].trim() === '' && idx + 1 < lines.length && !/^\s+/.test(lines[idx + 1])) {
      break;
    }
    collected.push(lines[idx].trim());
    idx += 1;
  }
  return { text: collected.join(' ').trim(), nextIdx: idx };
}

function readNestedBlock(lines, startIdx) {
  const items = [];
  const obj = {};
  let isList = false;
  let idx = startIdx;

  while (idx < lines.length && (/^\s+/.test(lines[idx]) || lines[idx].trim() === '')) {
    const trimmed = lines[idx].trim();
    if (!trimmed) {
      idx += 1;
      continue;
    }
    if (trimmed.startsWith('- ')) {
      isList = true;
      items.push(cleanScalar(trimmed.slice(2)));
    } else {
      const nestedKv = trimmed.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
      if (nestedKv) {
        if (nestedKv[2].trim() === '') {
          const nested = readNestedBlock(lines, idx + 1);
          obj[nestedKv[1]] = nested.value;
          idx = nested.nextIdx;
          continue;
        }
        obj[nestedKv[1]] = cleanScalar(nestedKv[2]);
      }
    }
    idx += 1;
  }

  return { value: isList ? items : obj, nextIdx: idx };
}
