# Execution Guardrails

- **Scope & Output**: Target diffs/modified blocks only (no full-file dumps). Preserve unrelated code and comments. Never perform unsolicited refactoring.
- **Command Boundaries**: Do **not** run build scripts, linters, formatters, or test suites unless explicitly requested. Prefix terminal commands with `rtk run -- <cmd>` when `rtk` is available in PATH; otherwise, run commands directly.

---

# Project Map: Frequency

- `src/services/match.service.ts` holds every game rule as pure functions (`Match` in, `Match` out). Change rules here, with a test in `tests/`, never in a component.
- `src/services/scoring.service.ts` owns the dial geometry, scoring zones and side bets.
- `src/stores/game.store.ts` saves each step; `settings.store.ts` holds the setup screen and `buildConfig()`.
- `src/composables/useTurnFlow.ts` runs phase changes, sound and focus. `usePhaseCopy.ts` holds the wording.
- The target must never be in the page during `guess` or `bet` (including `aria-*` text), and `secureTarget()` must run whenever the play screen mounts.
- `--color-ground` floods the screen with the colour of the team that should be holding the device.

---

# Architecture & Conventions: Vue 3 + Vite + Tailwind 4 (TS Strict)

## Directory & Module Structure

- `src/stores/*.store.ts`: Domain-specific Pinia setup stores (`defineStore('id', () => { ... })`). Never mega-stores. Always use `storeToRefs()` for destructuring.
- `src/services/*.service.ts`: External API calls and business logic.
- `src/composables/`: Shared stateful logic. Extract logic here if a component script exceeds 50 lines.
- `src/router/`: Routes must use dynamic imports (`() => import('@/views/Foo.vue')`).
- `src/utils/logger.ts`: **No `console.log`**. Use imported `logger` (`logger.info()`, `logger.error()`).

## Vue SFC & Component Standards

- **Block Order**: Strictly `<template>` -> `<script setup lang="ts">` -> `<style>`.
- **Reactivity**: Prefer `ref()` over `reactive()` for all state.
- **Props & Emits**: Pure type compiler macros (`defineProps<{ ... }>()`, `defineEmits<{ ... }>()`).
- **Icons**: Lucide Icons. Base SVGs must use `currentColor` to allow color injection via Tailwind text classes.

## Styling (Tailwind CSS 4)

- **RTL-First**: Strictly use logical properties (`ms-`, `pe-`, `text-start`, `border-s`) instead of physical (`ml-`, `pr-`, `text-left`, `border-l`).
- **Theme & Tokens**: Theme variables live in `src/assets/main.css` (`@theme`). Use semantic tokens (`text-primary`, `bg-surface`) over fixed brand values.
- **Base Typography**: Style standard HTML elements (`h1`-`h3`) globally inside `@layer base` via `@apply` in `main.css`.
- **Reusable Component Classes**: Avoid repeating long utility chains across templates. Extract recurring UI patterns into semantic classes in `@layer components` (e.g., `.lead`, `.muted`, `.card-surface`) using `@apply` in `main.css`. Keep templates lean and declarative.
- **Motion**: Use subtle micro-interactions guarded with `motion-safe:`.

## Quality & Workflow

- **JSDoc**: Include a 1-line JSDoc summary explaining intent/"why" for every exported function, action, and composable.
- **Error UI**: Never fail silently; pair async error handling with visible UI feedback (toast/banner/skeleton).
- **Docs & Commits**: Follow `RELEASE_PROCESS.md` conventional commit prefixes (`feat:`, `fix:`, `docs:`). Use `docs:` when editing docs to avoid triggering automated releases. Update relevant `README.md` files upon changes.
- **Quality commands** (when asked to verify): `npm run lint` (ESLint + Stylelint + Prettier + vue-tsc), `npm run lint:fix`, `npm run build`, `npm run health-check` (CI gate: grade must be A–C).
