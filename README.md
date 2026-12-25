# Frequency

A pass-and-play party game for 2 to 16 people on one device. One player sees where a hidden target sits between two opposites and gives a single clue. Everyone else turns the dial to where they think it is.

Built with Vue 3, TypeScript, Pinia, Vue Router and Tailwind CSS 4, from [Vue_Template_Project](https://github.com/TomGreener91/Vue_Template_Project).

## Getting started

Needs Node.js `>=22.13.0` (24 LTS is pinned in `.nvmrc`). Initialise git first, because Husky needs it.

```sh
git init
npm install
npm run dev
```

## Commands

| Command                | What it does                                    |
| ---------------------- | ----------------------------------------------- |
| `npm run dev`          | Dev server with hot reload                      |
| `npm test`             | Unit tests for the rules, stores and card packs |
| `npm run lint`         | ESLint, Stylelint, Prettier check and vue-tsc   |
| `npm run build`        | Type-check and production build into `dist/`    |
| `npm run preview`      | Serve the production build                      |
| `npm run health-check` | The same quality gate CI runs                   |

## Rules

- **Points:** 4 for a bullseye, 3 for close, 2 for the edge.
- **Teams (4+ players, at least 2 a side):** first to 5, 10 or 15 points. The other team can bet on which side of the needle the target is for 1 point, unless the guess was a bullseye.
- **Catch-up:** a bullseye that still leaves a team behind earns another turn.
- **Ties:** if scores are level at the target, each team gets one more turn until someone leads.
- **Co-op (2+ players):** one shared score over 5, 7 or 10 turns, with a rating at the end.

## Structure

```text
src/
  types/        Game types
  data/         Card packs
  services/     Rules, scoring, awards, storage and sound (no Vue code)
  stores/       Pinia: the match in progress, and the setup choices
  composables/  Turn flow, wording, dial input, confetti, wake lock
  components/   base/ dial/ setup/ play/
  views/        Home, Setup, Play, Results
tests/          Vitest
```

A turn moves through `handover → clue → guess → bet → reveal`. Each step is a pure function in `match.service.ts`, and the store saves the result, so a refresh resumes the game. Refreshing during the clue goes back to the handover screen, so the target is never left on show.

### Adding a card pack

Add an entry to `CARD_PACKS` in `src/data/packs.ts`. It appears on the setup screen automatically. Tests check for duplicate cards and for text too long to fit beside the dial.

## Accessibility

- The dial is a real slider: arrow keys move it, Shift+arrow or Page Up/Down take bigger steps, and there are nudge buttons for anyone who can't drag.
- Focus moves to the new heading on every phase, so screen readers announce each step. In the clue phase the target is read out, so a psychic using a screen reader needs headphones.
- Team colours always come with names, and scoring zones with numbers.
- Reduced motion turns off the shutter sweep, confetti and handover animation.

## Deployment

Pushing to `main` runs the tests and health check, then semantic-release. If the commits contain a `feat:` or `fix:`, that publishes a new version and deploys it to GitHub Pages.

In the repo, set **Settings > Pages > Source** to **GitHub Actions** once, before the first deploy.

The app uses history-mode routing. The Pages action handles that by copying `index.html` to `404.html`; any other host needs a rule that serves `index.html` for unknown paths. Set `BASE_PATH` (for example `/frequency`) when building for a sub-path.
