# SAHAARA — Complete Team Work Guide (Member-by-Member)

Repository: **https://github.com/Zebuilders-Pakistan/Sahara**

This single document explains **each team member's exact responsibility**, their assigned **GitHub issues**, **which files to work in**, **step-by-step tasks**, and **how everyone's work connects**.

---

## Quick Rules for Every Team Member (Read First)

1. **Setup & Run Locally:**
   ```bash
   git clone https://github.com/Zebuilders-Pakistan/Sahara.git
   cd Sahara
   npm install
   npm run dev        # Opens http://localhost:5173
   ```
2. **Branching & Pull Requests (Never push directly to `main`):**
   - Always pull latest `main` first: `git checkout main && git pull`
   - Create one branch per issue: `git checkout -b feature/<your-area>-<short-name>` (example: `feature/board-open-symbols` or `feature/care-circle-lock`)
   - Before pushing, always run:
     ```bash
     npm run typecheck
     npm test
     npm run build
     ```
   - Open a Pull Request to `main` referencing your issue number (e.g., `Closes #8`) and request review from `@emancode-dev`.
3. **SAHAARA's 5 Golden Rules:**
   - **Rule 1 (Adapters Only):** Never call `localStorage`, `speechSynthesis`, `MediaRecorder`, `navigator.mediaDevices`, or `navigator.geolocation` directly inside `src/screens/`. Put all browser/device APIs inside `src/adapters/` so we can later wrap SAHAARA into a mobile app (Capacitor) without rewriting screens.
   - **Rule 2 (Database Security):** Every `/api/*` SQL query that reads or modifies user data **must** filter by the signed-in user's `owner_id` (or authorized family member ID).
   - **Rule 3 (Offline First):** Core communication (cards, speech, feelings, routine, emergency) must always work **offline in Guest Mode** with no account.
   - **Rule 4 (Accessibility & Urdu RTL):** Every button needs a label (`aria-label` or visible text) and must be at least `48×48 px`. Test every change in **both English (`LTR`) and Urdu (`اردو RTL`)** + High Contrast mode.
   - **Rule 5 (Privacy):** Live camera video and ambient microphone streams must **never** be uploaded to our server.

---

## 1. Eman Amir Niazi (`@emancode-dev`) — Team Lead, Backend & Emergency SOS

### Assigned Issues
- **#3, #4, #5, #18** — ✅ *Completed & Closed* (Backend Profiles/Cards/Boards/Sentences APIs, Auth Rate Limiting, SaaS Landing Page + Left-Sidebar Dashboard + Dummy Auth)
- **#1** — Setup: GitHub branch protection rules, Vercel deployment, Neon Postgres connection, CI green
- **#2** — Offline PWA test on a real low-end Android phone
- **#21** — **SOS Emergency Alarm System & One-Tap Whole-Sentence Emotion / Urgent Feeling Cards**

### Files You Work In
- `src/screens/Emergency.tsx` & `src/screens/Feelings.tsx`
- `src/data/starterCards.ts`
- `src/adapters/alarm.web.ts` (new), `src/adapters/types.ts`, `src/adapters/index.ts`
- Vercel / Neon / GitHub Repo Settings & PR Reviews across all areas

### Exact What-To-Do Checklist
1. **One-Tap Whole-Sentence Emotion & Emergency Cards (#21):**
   - Users in pain, fear, or sensory panic should **never** have to tap 3–4 separate words and join them in the sentence builder.
   - Add ready-made, single-tap emotion & urgent feeling cards in `Feelings.tsx` and `Emergency.tsx` where **one click immediately speaks a complete natural sentence** in English or Urdu (e.g., *"I am scared, please stay with me"* / *"مجھے ڈر لگ رہا ہے، براہِ کرم میرے پاس رہیں"*, *"I am in pain, please check on me"*, *"It is too loud, I need quiet right now"*).
   - Show a giant high-contrast bystander text readout on tap so helpers in noisy places can read the sentence from across the room.
2. **Offline Emergency Alarm System (#21):**
   - Build a zero-dependency **Web Audio API SOS alarm / attention chime** inside `src/adapters/alarm.web.ts` so even if a phone has no TTS voice or zero internet, tapping **Sound Emergency Alarm** plays a loud, clear alert tone with an unmistakable **Stop Alarm** button.
   - Add a safe visual SOS pulse on screen (`<= 2 Hz`, epilepsy-safe) + optional on-device Emergency Contact / Medical Note card, and connect SOS alerts to Adnan's Family Care Circle (#19).
3. **Cloud Deployment & Device Testing (#1, #2):**
   - Connect Neon Postgres (`npm run db:migrate`) + Vercel (`DATABASE_URL`, `JWT_SECRET`), enable `main` branch protection on GitHub, and test the installed PWA in airplane mode on a budget Android phone.

---

## 2. Alizay (`@Alizay11eng`) — Talk Board, Sentence Builder & Open-Source Symbols

### Assigned Issues
- **#8** — **Open-Source AAC Symbol Library: Replace temporary emojis across all cards & routines**
- **#6** — **Talk Board & Sentence Builder: Favourites row, pinned cards, and saved sentences**
- **#7** — **Talk Board UX: Calm layout for autistic users, grid size presets & bystander full-screen display**

### Files You Work In
- `src/screens/Board.tsx`
- `src/components/CardButton.tsx` & `src/components/SentenceBar.tsx`
- `src/data/starterCards.ts`, `src/data/routine.ts`, `docs/SYMBOLS.md`
- `public/symbols/` (new folder for downloaded open-source SVG/PNG symbols)

### Exact What-To-Do Checklist
1. **Replace Emojis with Open-Source AAC Symbols (#8 — Top Priority):**
   - Review open-source AAC symbol sets in `docs/SYMBOLS.md` (**ARASAAC**, **Mulberry Symbols**, or **OpenMoji**), confirm licence & credit rules with `@emancode-dev`, and document the chosen licence.
   - Download only the symbols SAHAARA uses (56+ starter cards, feelings, emergency phrases, and 8 routine steps), optimize them as lightweight SVGs or small PNG/WebP files, and place them in `public/symbols/<id>.svg`.
   - Update `CardButton.tsx` so it renders: caregiver custom photo (`imageData`) first → open-source symbol (`symbolUrl`) second → emoji fallback if offline asset fails. Verify `vite.config.ts` precaches `public/symbols/**/*` for offline use.
2. **Favourites Row & Saved Sentences (#6):**
   - Let users pin/star their most-used cards so they appear in a quick **Favourites (`★`)** row/tab at the top of `Board.tsx` (saved offline via `storage` adapter).
   - Let users manage, replay in 1 tap, and delete saved multi-card sentences (syncing with `/api/sentences` when signed in).
3. **Calm Layout, Grid Presets & Full-Screen Bystander Card (#7):**
   - Add grid density options (*Beginner `2×2` / `2×3` large cards*, *Everyday `3×4`*, *Full `4×6`*) so early or autistic communicators are not overwhelmed.
   - Add an optional **Dual-Language Label toggle** (showing both English and اردو on each card) and a **Full-Screen Sentence Display** button on `SentenceBar.tsx` for noisy environments.

---

## 3. Bilal (`@bilalsadozai-eng`) — AI Model, Hugging Face Datasets & Real-Time Camera Detection

### Assigned Issues
- **#15** — **Sign & Symbol AI Dataset: Research Hugging Face datasets & define first 10–20 real-time signs**
- **#16** — **Real-Time Camera Pipeline: MediaPipe hand/symbol detection on both Laptop & Mobile Phone**
- **#17** — **AI Sign/Symbol Model: Train on Hugging Face data, run real-time in browser & Confirm-Then-Speak**

### Files You Work In
- `ml/README.md`, `ml/train.py`, `ml/MODEL_CARD.md` (new `ml/` folder)
- `src/sign/landmarks.ts` & `src/sign/classifier.ts` (new `src/sign/` folder)
- `src/adapters/camera.web.ts`
- `src/screens/Sign.tsx`
- `public/models/sign/` (quantized browser model weights `< 2 MB`)

### Exact What-To-Do Checklist
1. **Find & Prepare Hugging Face Datasets (#15):**
   - Search **Hugging Face Hub** (`https://huggingface.co/datasets`) for open-licence sign-language, hand-gesture, landmark, and visual symbol datasets that can train our real-time detector.
   - Lock the first **10–20 high-impact daily signs/symbols** (*Assalam-o-Alaikum, Water, Food, Help, Thank You, Yes, No, Pain, Stop, Toilet, Happy, Mother/Family*), document dataset URLs and licences in `ml/README.md`, and write a preprocessing script that extracts normalized 21-point hand landmarks with flip/scale/angle augmentation for both phone distance and laptop webcam distance.
2. **Real-Time Camera Detection on Both Laptop & Mobile Phone (#16):**
   - Upgrade `src/adapters/camera.web.ts` to support laptop webcams as well as mobile phone front/back cameras (`facingMode`), handling both portrait phone screens and landscape laptop screens cleanly.
   - Run `@mediapipe/tasks-vision` (`HandLandmarker`) completely inside the browser in `src/sign/landmarks.ts`, draw live skeleton landmarks on a `<canvas>` overlay in `Sign.tsx`, and throttle inference to ~15–20 FPS so low-end phones stay fast and cool. **Zero video ever leaves the device (Rule #5).**
3. **Train Model & Wire Confirm-Then-Speak (#17):**
   - Train a compact classifier on the Hugging Face + PSL landmark dataset, export quantized weights (`TensorFlow.js` or `ONNX Runtime Web`) to `public/models/sign/` for offline PWA use, smooth frame predictions so labels don't flicker, and display the recognized word + confidence bar in `Sign.tsx` with **Confirm & Speak** (in English and Urdu) + honest accuracy metrics in `ml/MODEL_CARD.md`.

---

## 4. Khadija (`@KhadijaMehmood05`) — Voice Recording → Sentence Conversion, Custom Cards & Caregiver Sync

### Assigned Issues
- **#9** — **Voice Recording → Sentence Pipeline & Custom Cards Sync (Record voice, convert to sentences & sync `/api/cards`)**
- **#10** — **Caregiver Hub: Sync communicator profiles with `/api/profiles` & build custom Boards Editor**
- **#11** — **Guest-to-Account Migration: Automatically preserve guest cards, profiles & routines on sign-up**
- **#20** *(Coordinated with `@yusra-ali10`)* — **Offline Speech, Urdu Linguistic Review & Bilingual Voice Recording Pack**

### Files You Work In
- `src/adapters/recorder.web.ts` (new), `src/adapters/types.ts`, `src/adapters/index.ts`
- `src/logic/voiceToSentence.ts` (new + unit tests)
- `src/screens/MyCards.tsx`, `src/screens/Caregiver.tsx`, `src/screens/Voice.tsx`, `src/screens/Login.tsx`
- `src/store/customCards.ts`, `src/store/profiles.ts`
- `public/audio/en/` & `public/audio/ur/`

### Exact What-To-Do Checklist
1. **Voice Recording & Record-to-Sentence Pipeline (#9):**
   - Build an `AudioRecorderAdapter` (`src/adapters/recorder.web.ts`) using `MediaRecorder` to capture clean, compressed voice recordings (`<= 8–10s` per clip) on both phone and laptop.
   - Connect your recorder with **Yusra's bilingual transcription engine (#12)**: when someone speaks and records their voice in English or Urdu, capture the recorded audio **and** use the transcribed words to **convert that recorded speech into structured SAHAARA sentences (`Card[]`) or playable custom voice cards** so tapping *Speak* plays back the real recorded voice or composed sentence!
   - Add **Edit Card** + custom voice attachment in `MyCards.tsx` and sync with `/api/cards` when signed in.
2. **Caregiver Profiles Sync & Custom Boards Editor (#10):**
   - Connect `Caregiver.tsx` profiles to `/api/profiles` (apply per-profile language, speech rate, and text size automatically when switching profiles) and build a **Custom Boards Editor** (`/api/boards`) so caregivers can group 6–20 cards into topic boards (*School*, *Mealtime*, *Clinic*).
3. **Guest-to-Account Migration (#11):**
   - When a guest user signs up for a real account, automatically upload their existing local `profiles`, `customCards`, and `savedPhrases` to `/api/*` so nothing created before sign-up is ever lost.
4. **Offline Pre-Recorded Voice Pack (#20 — with Yusra):**
   - Record/bundle crisp `.mp3`/`.ogg` human voice files in `public/audio/en/<id>.mp3` and `public/audio/ur/<id>.mp3` for all starter cards (reviewed by Yusra) and wire sequential audio playback so phones without built-in Urdu TTS still speak full sentences offline.

---

## 5. Yusra (`@yusra-ali10`) — Bilingual English/Urdu Speech Transcription, Voice Mode & Accessibility

### Assigned Issues
- **#12** — **Bilingual English & Urdu Speech Transcription Engine, Intent Understanding & Voice Commands**
- **#13** — **Accessibility Audit: Screen readers (TalkBack/NVDA), keyboard navigation, contrast & RTL**
- **#14** — **Voice Mode: Optional spoken audio guidance across screens for blind & low-vision users**
- **#20** *(Coordinated with `@KhadijaMehmood05`)* — **Offline Speech, Urdu Linguistic Review & Bilingual Voice Recording Pack**

### Files You Work In
- `src/adapters/listen.web.ts` & `src/adapters/types.ts`
- `src/logic/commands.ts` & `src/logic/commands.test.ts`
- `src/screens/Voice.tsx` & `src/screens/Settings.tsx`
- `src/data/starterCards.ts`, `src/data/routine.ts`, `src/i18n/ur.ts`

### Exact What-To-Do Checklist
1. **Bilingual English & Urdu Speech Transcription & Understanding (#12):**
   - Upgrade `src/adapters/listen.web.ts` and `src/logic/commands.ts` so when someone speaks in **Urdu (`ur-PK`, including Urdu script & Roman Urdu fallbacks)** or **English (`en-PK` / `en-US`)**, SAHAARA accurately transcribes the speech, understands the spoken words/intent, and emits live + final transcripts.
   - Expose a clean transcription hook/callback so **Khadija's voice-recorder (#9)** can run alongside transcription — making spoken English/Urdu utterances both **recordable and convertible into SAHAARA sentences**.
   - Add an optional **"Speak it?" confirmation** toggle for noisy environments and write thorough Vitest unit tests in `src/logic/commands.test.ts`.
2. **Spoken Guidance (`Voice Mode`) for Blind & Low-Vision Users (#14):**
   - Add the **Voice Mode** toggle in `Settings.tsx` (`voiceMode` in `settings.ts`) so entering any screen calmly announces the screen name and what the user can do in English or Urdu (without ever blocking Emergency SOS speech).
3. **Full Accessibility Audit (#13):**
   - Audit every route with **TalkBack (Android)**, **NVDA/Narrator (Desktop)**, keyboard-only navigation (`Tab`, `Enter`, `Escape`), `1.6×` font scale, High Contrast theme (`data-theme="hc"`), and Urdu RTL layout.
4. **Urdu Wording & Grammar Review (#20 — with Khadija):**
   - Review all Urdu card labels, dative/SOV spoken forms (`spokenUr`), feelings, routine steps, and UI strings for natural, respectful, gender-neutral phrasing before Khadija records/bundles the offline `.mp3`/`.ogg` audio pack.

---

## 6. Adnan (`@buildswithadnan`) — Caregiver Lock, Focus Mode & Connected Family Care Circle

### Assigned Issues
- **#19** — **Caregiver Lock, Focus Mode & Connected Family Care Circle (Live Safe-Zone Location, Nurse Broadcast Updates, Calling & Photo Sharing)**

### Files You Work In
- `src/screens/CareCircle.tsx` (new screen or Caregiver Hub tab) & `src/components/FocusLockModal.tsx` (new)
- `src/components/AppShell.tsx` & `src/screens/Caregiver.tsx`
- `src/adapters/location.web.ts` (new opt-in geolocation adapter), `src/adapters/types.ts`, `src/adapters/index.ts`
- `db/schema.sql` & `api/care-circle/index.ts` & `api/care-updates/index.ts` (new backend endpoints)

### Exact What-To-Do Checklist
1. **Caregiver PIN Lock & Communicator Focus Mode:**
   - Build a **"Lock to Focus Mode"** switch for a child (who may be blind, hard of hearing, or non-speaking) or an elderly patient under a nurse's care.
   - When locked, hide admin/settings/account/delete menus so the user stays safely inside communication screens (`Talk Board`, `Feelings`, `Routine`, `Emergency SOS`). Unlocking requires a **4-digit Caregiver PIN** (stored offline via `storage` adapter).
2. **Connected Family Care Circle (Parents, Family & Nurse Connected Together):**
   - Design database tables (`care_circle_members`, `care_updates`, `location_heartbeats` in `db/schema.sql`) and `/api/care-circle` endpoints (enforcing strict authorization checks per Rule #2) + local demo fallback so it can also be previewed on localhost.
   - Allow linking all family members (e.g., Mother at work, Father away from home, adult children) and the active **Home Nurse / Caregiver** to a communicator profile.
3. **Live Home Safe-Zone Location Status:**
   - Build `src/adapters/location.web.ts` (explicit opt-in consent!) to check the communicator's live GPS coordinates against the family's saved **Home Safe-Zone radius**, showing away parents/family members live reassurance (*"Safely Inside Home ✅ · Updated 1 min ago"* or *"Outside Home Zone ⚠️"*).
4. **Nurse Broadcast Updates, Photo Sharing & Direct Calling:**
   - Let the nurse/caregiver post quick status updates (*meals, medicine, mood, rest*) and attach compressed photos (`photos.pick()`).
   - **Forward/broadcast every update automatically to all connected family members' Care Circle feed.**
   - Include **1-tap Calling buttons** (*Call Nurse*, *Call Mother*, *Call Father*, emergency alert ping) right inside the Care Circle UI.

---

## Summary Table at a Glance

| Member | GitHub Handle | Open Issues | Core Focus |
| --- | --- | --- | --- |
| **Eman** *(Lead)* | `@emancode-dev` | `#1`, `#2`, `#21` *(+ `#3,#4,#5,#18` done)* | Emergency Alarm System, 1-tap whole-sentence emotion/SOS cards, Vercel/Neon setup & PR reviews |
| **Alizay** | `@Alizay11eng` | `#6`, `#7`, `#8` | Open-source symbol library (replace emojis), favourites/saved phrases, calm grid presets & full-screen sentence card |
| **Bilal** | `@bilalsadozai-eng` | `#15`, `#16`, `#17` | Hugging Face sign/symbol datasets, real-time laptop & phone camera landmarks, browser AI model + Confirm-Then-Speak |
| **Khadija** | `@KhadijaMehmood05` | `#9`, `#10`, `#11`, `#20` | Voice recording → convert to sentences, custom card edit/sync, profile/boards sync, guest migration & offline audio pack |
| **Yusra** | `@yusra-ali10` | `#12`, `#13`, `#14`, `#20` | Bilingual English & Urdu speech transcription/understanding, Voice Mode spoken guidance, a11y audit & Urdu wording review |
| **Adnan** | `@buildswithadnan` | `#19` | Caregiver PIN Lock / Focus Mode + Connected Family Care Circle (live home location, nurse broadcast updates, calling & photos) |
