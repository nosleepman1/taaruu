# Taaruu

![Taaruu — Suite de Ingeniería IA y Design Craft](../../assets/taaruu-banner.jpg)

[![Self-Hosted CI](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml/badge.svg)](https://github.com/nosleepman1/taaruu/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/taaruu.svg)](https://www.npmjs.com/package/taaruu)
[![Release v1.2.0](https://img.shields.io/badge/release-v1.2.0-E5C07B.svg)](https://github.com/nosleepman1/taaruu/releases/tag/v1.2.0)
[![Doctor Score 100/100](https://img.shields.io/badge/taaruu_doctor-100%2F100_Grade_A-10B981.svg)](https://taaruu.abdallahdiouf.xyz/playground)
[![License: MIT](https://img.shields.io/badge/license-MIT-F5F5F7.svg)](../../LICENSE)

[English](../../README.md) | [Français](./README.fr.md) | **Español** | [Português](./README.pt.md) · [Plataforma Live](https://taaruu.abdallahdiouf.xyz) · [Guía de Instalación](../INSTALLATION.md)

> **Suite modular multi-harness de Ingeniería de Software y Design Craft con IA** para **React**, **Next.js App Router**, **Expo / React Native**, **Tailwind CSS** y **shadcn/ui** — diseñada para **Antigravity** y **Claude Code**.

---

## ¿Por qué Taaruu?

La mayoría de configuraciones para agentes de IA saturan la ventana de contexto y generan archivos monolíticos, tipos `any`, fugas de tokens JWT en `localStorage`, interfaces llenas de emojis genéricos («AI slop») y formularios interminables.

**Taaruu** separa la disciplina técnica y de diseño en cuatro capas modulares:

1. **Reglas Always-On (`rules/AGENTS.md`)** — Leyes de ingeniería y UX concisas (`~6.6 KB`) con enrutamiento por divulgación progresiva.
2. **12 Skills progresivos (`skills/*/SKILL.md`)** — Guías técnicas cargadas bajo demanda (`core`, `nextjs`, `expo`, `tanstack-zustand-auth`, `tailwind-shadcn`, `design-system`, `motion-interactions`, `onboarding-forms-auth`, `testing-tdd`, `perf-security`).
3. **6 Agentes especializados (`agents/*.md`)** — `taaruu-architect`, `taaruu-designer`, `taaruu-ux-critic`, `taaruu-reviewer`, `taaruu-tester`, `taaruu-perf-a11y`.
4. **3 Hooks en tiempo real (`hooks.json`)** — Detectan tu stack al iniciar sesión, bloquean (**DENY**) secretos o tokens en `localStorage` y alertan (**ASK**) sobre `: any`, `transition-all`, emojis UI y `react-icons`.

---

## Inicio Rápido (Sin Clonar)

```bash
# macOS / Linux
curl -fsSL https://taaruu.abdallahdiouf.xyz/install.sh | sh
```
```powershell
# Windows PowerShell
irm https://taaruu.abdallahdiouf.xyz/install.ps1 | iex
```
```text
# Marketplace nativo en Claude Code
/plugin marketplace add nosleepman1/taaruu
/plugin install taaruu@taaruu
```
```bash
# Ejecutar directamente con npm / npx
npx taaruu doctor .
npx taaruu init --dest .
npm install -g taaruu
```
```bash
# Auditar y generar arquitectura en cualquier proyecto
taaruu doctor /ruta/a/tu-app
taaruu init --dest /ruta/a/tu-app
taaruu scaffold base --stack nextjs --dest /ruta/a/tu-app
taaruu scaffold ui --stack nextjs --dest /ruta/a/tu-app
taaruu scaffold feature invoices --stack nextjs --dest /ruta/a/tu-app
```

---

## Validado en Producción

La plataforma oficial **[taaruu.abdallahdiouf.xyz](https://taaruu.abdallahdiouf.xyz)** ([`nosleepman1/taaruu-web`](https://github.com/nosleepman1/taaruu-web)) fue construida con **Taaruu** y obtiene **`100/100 (Grade A)`** en `taaruu doctor .`.

---

## Enlaces y Licencia

- [Guía Completa de Instalación (EN)](../INSTALLATION.md) · [Guía CI Self-Hosted](../SELF_HOSTED_CI.md)
- [Contribuir](../../CONTRIBUTING.md) · [Seguridad](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [Licencia MIT](../../LICENSE)
