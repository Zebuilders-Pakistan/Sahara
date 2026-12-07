# Team assignments

Leader: **Eman Amir Niazi (@emancode-dev)**. Every area below already has starter files with an `OWNER:` comment at the top.
These are suggestions based on skills: the leader can swap them. The GitHub list shows 7 members but only 6 names were shared; the seventh takes "Content, testing & routines" (or reassign).

| Who | Area | Starts in | First tasks |
| --- | --- | --- | --- |
| **Eman** (@emancode-dev) | Lead: architecture, adapters, PWA/offline, CI, deployment, reviews, later the Capacitor app | `src/adapters/`, `vite.config.ts`, `.github/`, `docs/` | Create repo, protect `main`, deploy to Vercel, connect Neon, review PRs, offline test on a real phone |
| **Adnan** (@buildswithadnan) | Backend + Neon database | `api/`, `db/`, `scripts/` | Test register/login, finish profiles (PUT/DELETE), custom cards (PUT/DELETE), boards, saved sentences, export/delete profile data, rate limiting, ownership checks on every query |
| **Alizay** (@Alizay11eng) | Card experience (the main screen) | `src/screens/Home.tsx`, `Board.tsx`, `Feelings.tsx`, `Emergency.tsx`, `src/components/` | Polish the board, favourites row, saved sentences, reorder cards, calm/clear layout for autistic users, swap emoji for the open symbol set |
| **Khadija** (@KhadijaMehmood05) | Caregiver tools | `src/screens/MyCards.tsx`, `Caregiver.tsx`, `Login.tsx` | Custom card form with photo, profiles list/switch, boards editor, guest-to-account move, export/delete data |
| **Yusra** (@yusra-ali10) | Voice commands + accessibility | `src/screens/Voice.tsx`, `Settings.tsx`, `src/logic/commands.ts` | Urdu commands, spoken guidance, "Speak it?" confirmation, voice mode, screen-reader pass, contrast and text-size options, test with real users |
| **Bilal** (@bilalsadozai-eng) | Sign recognition (PSL), version 1.5 | `src/screens/Sign.tsx`, `src/sign/`, `ml/` | Pick first 10-20 signs, data collection tool (with consent), MediaPipe landmarks, small TensorFlow.js model, confirm-then-speak, model card |
| **Member 7** (to confirm) | Content, testing, routines | `src/data/`, `public/audio/`, `docs/`, `src/screens/Routine.tsx` | Review Urdu wording with native speakers, record Urdu + English voices for all cards, choose symbol library, test plan, daily routine screen |

## Order of work
1. **Week 1-2:** everyone clones, runs `npm run dev`, reads README. Leader sets up GitHub, Vercel, Neon.
2. **Weeks 3-8:** Alizay, Yusra, Member 7 on the guest experience; Adnan and Khadija on accounts and caregiver tools.
3. **Then:** release v1.0 (cards + Urdu + voice commands + offline + accounts). Bilal's sign work starts early on data collection but ships after v1.0.

## Working agreements
- One issue = one branch = one pull request. Small and often.
- Do not edit another person's area without telling them; ask in the issue.
- Anything that changes `src/adapters`, `db/schema.sql` or the card data format needs the leader's review.
