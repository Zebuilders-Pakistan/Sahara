# Contributing to SAHAARA

## Workflow
1. Pick an issue assigned to you (or ask the leader).
2. Branch from `main`: `feature/<area>-<short-name>`, e.g. `feature/board-favourites`.
3. Small commits with clear messages. Run `npm test` and `npm run typecheck` before pushing.
4. Open a Pull Request to `main`. Fill in the checklist. CI must pass.
5. At least one review (the leader, or the area owner listed in `.github/CODEOWNERS`) before merging.
6. Never commit `.env` files or secrets.

## Definition of done
- Works in English **and** Urdu (right-to-left looks correct).
- Usable with large text and high contrast; buttons have labels.
- Works offline if it is a user-facing feature (cards, speech, emergency).
- New logic has a unit test in `src/logic`.
- Phone-specific code lives in `src/adapters` only.

## Be kind to users
Many people using SAHAARA are children or in stressful moments. Keep screens calm, simple and predictable.
