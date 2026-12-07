# Web now, app later

The mobile app is this same website wrapped with **Capacitor**. Nothing has to be rewritten if we keep to the rules.

## What stays the same
Screens, logic, translations, the API and the Neon database.

## What changes: only `src/adapters`
| Job | Web (now) | App (later) |
| --- | --- | --- |
| Speak | `speech.web.ts` (browser speech) | `native/speech.ts` using a Capacitor text-to-speech plugin |
| Listen | `listen.web.ts` | `native/listen.ts` using a Capacitor speech-recognition plugin |
| Camera | `camera.web.ts` | `native/camera.ts` |
| Photos | `photos.web.ts` | `native/photos.ts` (gallery / camera) |
| Storage | `storage.web.ts` (localStorage) | same, or a phone database |

Each native file implements the same interface from `src/adapters/types.ts`. Then `src/adapters/index.ts` picks the native one when running inside the app (`Capacitor.isNativePlatform()`).

## Steps when we are ready
```bash
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init SAHAARA org.zebuilders.sahaara --web-dir=dist
npm run build && npx cap add android && npx cap sync
npx cap open android      # build the APK in Android Studio
```
The app calls the API on the deployed Vercel URL: set `VITE_API_URL` and use it in `src/lib/api.ts` when running in the app.

## Costs
Sharing an Android APK file is free. Publishing on Google Play or the Apple App Store has a fee, so it is not free.

## Rules to keep this easy
- No `window`, `navigator`, `localStorage` or `speechSynthesis` in screens or logic.
- Touch-first, no hover-only actions. Test on a real low-end Android phone every week.
- Keep all links relative and all settings in environment variables.
