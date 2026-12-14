import assert from 'node:assert/strict';
import test from 'node:test';
import { parseFrontmatter } from '../scripts/lib/frontmatter.mjs';

test('parseFrontmatter parses scalars, folded descriptions, nested metadata, and lists', () => {
  const sample = `---
name: sample-skill
description: >-
  First line
  second line.
metadata:
  domain: frontend
  version: "1.0.0"
stacks:
  - react
  - nextjs
---

# Heading
Body text.`;

  const parsed = parseFrontmatter(sample);
  assert.equal(parsed.data.name, 'sample-skill');
  assert.equal(parsed.data.description, 'First line second line.');
  assert.deepEqual(parsed.data.metadata, { domain: 'frontend', version: '1.0.0' });
  assert.deepEqual(parsed.data.stacks, ['react', 'nextjs']);
  assert.match(parsed.body, /^# Heading/);
});

test('parseFrontmatter returns empty data when frontmatter is absent or invalid', () => {
  const plain = parseFrontmatter('# Just Markdown');
  assert.deepEqual(plain.data, {});
  assert.equal(plain.body, '# Just Markdown');

  const nonString = parseFrontmatter(null);
  assert.deepEqual(nonString.data, {});
  assert.equal(nonString.body, '');
});
