# Extending Taaruu

Taaruu is designed as a multi-domain platform (`core` + `frontend` today; `backend`, `devops`, etc. next).

## 1. Adding a New Domain (e.g. `backend` for NestJS)

Use the built-in generator to create a compliant starting structure without breaking validation:

```bash
node scripts/cli.mjs scaffold domain backend
npm run validate
```

This creates:
- `skills/backend-architecture/SKILL.md`
- `agents/backend-architect.md`
- `profiles/backend-all.json`
- Updated `registry.json` (`domains`, `skills`, `agents`, `profiles`)

## 2. Adding a New Skill

1. Create `skills/<kebab-case-id>/SKILL.md` with valid frontmatter (`name` matching folder name, third-person `description`, `metadata`).
2. Keep `SKILL.md` focused and move long reference material into `skills/<kebab-case-id>/references/`.
3. Register the skill in `registry.json` and relevant `profiles/*.json` files.
4. Add a routing row in `rules/AGENTS.md` (ensuring `rules/AGENTS.md` stays well below 24,000 bytes).
5. Run `npm run validate && npm test`.

## 3. Adding a New Agent

1. Create `agents/<agent-id>.md` with `name`, `description`, `domain`, `stacks`, and `tools` in YAML frontmatter.
2. Register it in `registry.json` and target `profiles/*.json`.
3. Run `npm run validate && npm test`.
