# Taaruu — Guide Complet d'Installation & d'Utilisation

[English](../INSTALLATION.md) | **Français**

Ce guide couvre toutes les méthodes pour installer, configurer, scaffolder, auditer et mettre à jour **Taaruu** sur **Antigravity** et **Claude Code** (Windows, macOS, Linux).

---

## Prérequis

- **Node.js `>= 20.0.0`** (Node 22 ou 24 recommandé — zéro dépendance npm externe)
- **Git**

---

## Méthode 1 : Installation 1 ligne sans cloner (Recommandée)

Télécharge Taaruu, ajoute le CLI `taaruu` au `PATH`, et **détecte automatiquement Antigravity (`~/.gemini`) et Claude Code (`~/.claude`)** sans écraser ECC :

```bash
# macOS / Linux
curl -fsSL https://taaruu.abdallahdiouf.xyz/install.sh | sh
# Fallback GitHub brut :
# curl -fsSL https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.sh | sh
```

```powershell
# Windows PowerShell
irm https://taaruu.abdallahdiouf.xyz/install.ps1 | iex
# Fallback GitHub brut :
# irm https://raw.githubusercontent.com/nosleepman1/taaruu/main/install.ps1 | iex
```

---

## Méthode 2 : Marketplace natif Claude Code (façon ECC)

```text
/plugin marketplace add nosleepman1/taaruu
/plugin install taaruu@taaruu
```

---

## Méthode 3 : Package officiel npm (`npx` / Global)

```bash
# Exécution directe sans installation
npx taaruu doctor .
npx taaruu init --dest .
npx taaruu scaffold base --dest .

# Ou installation globale via npm
npm install -g taaruu
```

---

## Méthode 4 : Clone manuel (Contributeurs)

```bash
git clone https://github.com/nosleepman1/taaruu.git
cd taaruu
npm link
taaruu install-global
```

### Ce qui est installé (non-destructif)
- **Antigravity** : `~/.gemini/config/plugins/taaruu/` (`plugin.json`, `hooks.json`, `rules/AGENTS.md`, `12` skills, `6` agents, `3` hooks + `detect.mjs`).
- **Claude Code** :
  - `~/.claude/rules/taaruu.md` (ne touche **pas** à ton `~/.claude/AGENTS.md` ni à `settings.json`)
  - `~/.claude/hooks/taaruu-claude-hooks.json`
  - `~/.claude/skills/<id>/` (`12` skills) & `~/.claude/agents/taaruu-*.md` (`6` agents)

---

## Méthode 5 : Installation par Projet (Équipe)

```bash
# 1. Détecter la stack (supporte tsconfig.json avec commentaires JSONC)
taaruu detect /chemin/vers/app

# 2. Auditer la santé d'un projet existant (score /100)
taaruu doctor /chemin/vers/app

# 3. Prévisualiser puis installer dans .agents/plugins/taaruu/ et .claude/
taaruu init --dest /chemin/vers/app --dry-run
taaruu init --dest /chemin/vers/app
```

Options :
- `--profile` : `frontend-react`, `frontend-nextjs`, `frontend-expo`, `frontend-all`
- `--target` : `antigravity`, `claude`, `both` (défaut)

---

## Workflow complet sur un nouveau projet

```bash
# 1. Créer le projet avec le CLI officiel
npx create-next-app@latest mon-app
# (ou npx create-expo-app@latest mon-app / npm create vite@latest mon-app -- --template react-ts)

cd mon-app

# 2. Installer Taaruu dans le projet
taaruu init

# 3. Greffer le socle architecture propre (non-destructif)
taaruu scaffold base

# 4. Installer les primitives UI tactiles (TactileButton, SkeletonCard, MultiStepForm, SocialAuthButtons, StatusBadge)
taaruu scaffold ui

# 5. Générer un module métier complet (schemas, api, domain, hooks, stores, vues 5 états, index.ts)
taaruu scaffold feature invoices
```

---

## Mise à jour, CI & Désinstallation propre

```bash
# Mettre à jour Taaruu globalement
cd /chemin/vers/taaruu
git pull
npm run ci
taaruu install-global

# Désinstaller uniquement les fichiers Taaruu (préserve ECC)
taaruu uninstall-global --dry-run
taaruu uninstall-global
```

## Dépannage rapide

- **Next.js + Phosphor / Tabler** : ajoute `experimental: { optimizePackageImports: ['@phosphor-icons/react', '@tabler/icons-react'] }` dans `next.config.ts`.
- **Windows PowerShell** : si l'exécution de `taaruu.ps1` est restreinte, utilise `taaruu.cmd`.
- **CI Self-Hosted** : voir [SELF_HOSTED_CI.md](../SELF_HOSTED_CI.md).
