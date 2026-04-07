# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (Vite)
npm run build        # Type-check (vue-tsc) then build
npm run test         # Run all tests once (vitest run)
npm run test:watch   # Run tests in watch mode (vitest)

# Run a single test file
npx vitest run tests/unit/engine/commandParser.test.ts
```

## Architecture

Terminal Quest is a browser-based game that teaches Linux commands through SRE incident scenarios. Players type commands in a simulated terminal to resolve escalating alerts.

**Tech stack**: Vue 3 (Composition API + `<script setup>`) / TypeScript (strict) / Pinia / Vue Router (hash mode) / xterm.js / Tailwind CSS v4 / Vite / Vitest

### Layer separation

- **`src/engine/`** — Framework-agnostic game logic (pure TypeScript, no Vue dependencies). The core loop:
  `raw input → commandParser → commandMatcher → levelRunner → InputResult`
  - `commandParser.ts` — Lexes raw strings into `ParsedCommand` (handles quoting, combined flags like `-la`, pipes, redirects)
  - `commandMatcher.ts` — Three-layer matching: (1) correct/bonus answers via `CommandPattern`, (2) always-available VFS commands (ls/cd/cat/etc.), (3) easter eggs, (4) error fallback
  - `virtualFS.ts` — In-memory filesystem supporting ls (with -l/-a/-t), cd, pwd, cat, head, tail
  - `levelRunner.ts` — Central orchestrator wiring VFS + HintSystem + IncidentLevel + CommandMatcher
  - `hintSystem.ts` — 3-tier progressive hints (category → command name → full answer) with XP penalties
  - `incidentLevel.ts` — P3→P2→P1→P0 escalation on consecutive errors (thresholds: 3/5/8)
  - `ratingCalculator.ts` — S/A/B/C rating based on hints, errors, bonuses

- **`src/data/levels/`** — Declarative level configs (28 levels: 7 chapters × 4 levels). Each `LevelConfig` defines the virtual filesystem, step sequences with `CommandPattern` matchers, NPC dialog scripts, story clues, and easter eggs. Adding a level = write a config + register in chapter index.

- **`src/types/`** — Key interfaces: `LevelConfig`, `LevelStep`, `CommandPattern` (in `level.ts`); `SaveData`, `LevelResult` (in `player.ts`); `NPCConfig` (in `npc.ts`)

- **`src/stores/`** — Pinia stores persisted to localStorage:
  - `player.ts` (`tq-player`) — XP, level (1-8), title progression
  - `progress.ts` (`tq-progress`) — Level completion, strictly linear unlock gating

- **`src/views/`** — Route targets: `HomeView` (landing), `LevelView` (gameplay orchestrator), `CodexView`, `SettingsView`

- **`src/components/`** — UI organized by domain: `terminal/` (xterm.js wrapper), `npc/` (typewriter dialog), `panels/` (AlertPanel, TaskPanel, SkillBriefingOverlay, SkillRefPanel), `settlement/` (results screen)

### Gameplay flow in LevelView

SkillBriefingOverlay → Opening NPCDialog → Terminal gameplay (commands → LevelRunner.handleInput()) → Step dialogs → Closing NPCDialog → SettlementScreen → save progress + award XP → next level

### Path alias

`@` maps to `src/` in both Vite and TypeScript configs.

### Tests

Unit tests live in `tests/unit/` mirroring `src/` structure. Tests cover the engine layer (commandParser, commandMatcher, virtualFS). Vitest runs with `globals: true` (no need to import `describe`/`it`/`expect`).

### NPCs

Four NPCs defined in `src/types/npc.ts`: zhang (Team Leader), xiaomei (frontend dev), chen (DBA), system (monitoring). All dialog is in Chinese.

### Content language

The game targets Chinese-speaking learners. All UI text, NPC dialog, and level content is in Chinese. i18n infrastructure (vue-i18n) is installed but only Chinese is implemented.
