# Taaruu

![Taaruu — Suíte de Engenharia IA e Design Craft](../../assets/taaruu-banner.jpg)

[![Self-Hosted CI](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml/badge.svg)](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/taaruu.svg)](https://www.npmjs.com/package/taaruu)
[![Release v1.2.0](https://img.shields.io/badge/release-v1.2.0-E5C07B.svg)](https://github.com/nosleepman1/taaruu/releases/tag/v1.2.0)
[![Doctor Score 100/100](https://img.shields.io/badge/taaruu_doctor-100%2F100_Grade_A-10B981.svg)](https://taaruu.abdallahdiouf.xyz/playground)
[![License: MIT](https://img.shields.io/badge/license-MIT-F5F5F7.svg)](../../LICENSE)

[English](../../README.md) | [Français](./README.fr.md) | [Español](./README.es.md) | **Português** · [Plataforma Live](https://taaruu.abdallahdiouf.xyz) · [Guia de Instalação](../INSTALLATION.md)

> **Suíte modular multi-harness de Engenharia de Software e Design Craft com IA** para **React**, **Next.js App Router**, **Expo / React Native**, **Tailwind CSS** e **shadcn/ui** — feita para **Antigravity** e **Claude Code**.

---

## Por que Taaruu?

A maioria dos setups de IA enche o contexto com prompts gigantes e gera arquivos monolíticos, tipos `any`, vazamento de tokens JWT no `localStorage`, interfaces cheias de emojis genéricos («AI slop») e formulários gigantescos.

**Taaruu** divide a disciplina de engenharia e design em quatro camadas enxutas:

1. **Regras Always-On (`rules/AGENTS.md`)** — Leis objetivas de arquitetura e UX (`~6.6 KB`) com roteamento por divulgação progressiva.
2. **12 Skills progressivas (`skills/*/SKILL.md`)** — Guias carregadas sob demanda (`core`, `nextjs`, `expo`, `tanstack-zustand-auth`, `tailwind-shadcn`, `design-system`, `motion-interactions`, `onboarding-forms-auth`, `testing-tdd`, `perf-security`).
3. **6 Agentes especializados (`agents/*.md`)** — `taaruu-architect`, `taaruu-designer`, `taaruu-ux-critic`, `taaruu-reviewer`, `taaruu-tester`, `taaruu-perf-a11y`.
4. **3 Hooks em tempo real (`hooks.json`)** — Detectam sua stack ao iniciar a sessão, bloqueiam (**DENY**) segredos e tokens no `localStorage` e alertam (**ASK**) sobre `: any`, `transition-all`, emojis brutos e `react-icons`.

---

## Início Rápido (Sem Clonar)

```bash
# macOS / Linux
curl -fsSL https://taaruu.abdallahdiouf.xyz/install.sh | sh
```
```powershell
# Windows PowerShell
irm https://taaruu.abdallahdiouf.xyz/install.ps1 | iex
```
```text
# Marketplace nativo no Claude Code
/plugin marketplace add nosleepman1/taaruu
/plugin install taaruu@taaruu
```
```bash
# Executar diretamente com npm / npx
npx taaruu doctor .
npx taaruu init --dest .
npm install -g taaruu
```
```bash
# Auditar e gerar arquitetura em qualquer projeto
taaruu doctor /caminho/do/seu-app
taaruu init --dest /caminho/do/seu-app
taaruu scaffold base --stack nextjs --dest /caminho/do/seu-app
taaruu scaffold ui --stack nextjs --dest /caminho/do/seu-app
taaruu scaffold feature invoices --stack nextjs --dest /caminho/do/seu-app
```

---

## Validado em Produção

A plataforma oficial **[taaruu.abdallahdiouf.xyz](https://taaruu.abdallahdiouf.xyz)** ([`nosleepman1/taaruu-web`](https://github.com/nosleepman1/taaruu-web)) foi construída com **Taaruu** e pontua **`100/100 (Grade A)`** no `taaruu doctor .`.

---

## Links e Licença

- [Guia Completo de Instalação (EN)](../INSTALLATION.md) · [Guia CI Self-Hosted](../SELF_HOSTED_CI.md)
- [Contribuir](../../CONTRIBUTING.md) · [Segurança](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [Licença MIT](../../LICENSE)
