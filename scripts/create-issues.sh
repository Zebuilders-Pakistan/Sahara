#!/usr/bin/env bash
# Creates one starter issue per task and assigns it. Needs: GitHub CLI (gh) logged in.
REPO="Zebuilders-Pakistan/sahaara"

issue() { # title | assignee | label | body
  gh issue create --repo "$REPO" --title "$1" --assignee "$2" --label "$3" --body "$4" || true
}

gh label create feature   --repo "$REPO" --color 1B7F79 2>/dev/null || true
gh label create backend   --repo "$REPO" --color 0E4A47 2>/dev/null || true
gh label create ui        --repo "$REPO" --color F2A541 2>/dev/null || true
gh label create a11y      --repo "$REPO" --color 5B8DEF 2>/dev/null || true
gh label create ml        --repo "$REPO" --color 8E5BD6 2>/dev/null || true
gh label create content   --repo "$REPO" --color D6845B 2>/dev/null || true
gh label create setup     --repo "$REPO" --color 777777 2>/dev/null || true

issue "Setup: GitHub rules, Vercel, Neon, CI green" emancode-dev setup "Follow docs/GITHUB_SETUP.md. Done when main is protected, Vercel preview works, Neon connected."
issue "Offline test on a real low-end phone" emancode-dev setup "Install the PWA, switch on airplane mode, check cards, speech and emergency still work. List problems."

issue "Backend: finish profiles API (PUT, DELETE, export, delete all data)" buildswithadnan backend "See api/profiles/index.ts. Every query must filter by owner_id. Done when a caregiver can rename/delete a profile and export or delete its data."
issue "Backend: custom cards API (PUT, DELETE) and boards/saved sentences endpoints" buildswithadnan backend "See api/cards/index.ts and db/schema.sql. Photos are small data URLs. Add size limits and tests."
issue "Backend: login rate limiting and input validation" buildswithadnan backend "Protect /api/auth/*. Never log passwords or tokens."

issue "Board: favourites row and saved sentences" Alizay11eng ui "In src/screens/Board.tsx. Guest data via the storage adapter. Works offline."
issue "Board: calm layout pass for autistic users (spacing, no clutter, optional reduced sounds)" Alizay11eng ui "Test with 2-3 real users or caregivers. Keep targets >= 48px."
issue "Swap emoji for the open symbol library" Alizay11eng ui "Follow docs/SYMBOLS.md. Coordinate with Member 7 for the licence choice."

issue "My cards: create custom card with photo, Urdu + English word" KhadijaMehmood05 feature "src/screens/MyCards.tsx. Use adapters.photos.pick(). Guest: save on device. Signed in: POST /api/cards."
issue "Caregiver area: profiles list, add, switch" KhadijaMehmood05 feature "src/screens/Caregiver.tsx using /api/profiles. Show a clear empty state and errors."
issue "Guest to account: move guest cards after sign-up" KhadijaMehmood05 feature "Nothing should be lost when a guest creates an account."

issue "Voice commands: Urdu commands and 'Speak it?' confirmation" yusra-ali10 a11y "src/logic/commands.ts and src/screens/Voice.tsx. Keep the list short. Tapping must always work."
issue "Accessibility audit: screen reader, keyboard, contrast, text size" yusra-ali10 a11y "Test TalkBack on Android and a desktop screen reader. Fix labels and focus order. Add an axe check."
issue "Voice mode: spoken guidance on each screen" yusra-ali10 a11y "Optional mode in Settings that reads out where the user is and what they can do."

issue "Sign: choose the first 10-20 PSL signs and plan data collection" bilalsadozai-eng ml "Write the list with PSL users or interpreters. Plan consent and diverse signers. Output: ml/README.md."
issue "Sign: MediaPipe hand landmarks in the browser" bilalsadozai-eng ml "src/sign/landmarks.ts, shown over the camera preview in src/screens/Sign.tsx. No video leaves the device."
issue "Sign: small classifier, confirm-then-speak, model card" bilalsadozai-eng ml "Accuracy per sign reported honestly. Build after v1.0 priorities are on track."

echo "Member 7 issues: create these by hand once the person is confirmed (Urdu review, voice recordings, symbols, routine screen, test plan)."
