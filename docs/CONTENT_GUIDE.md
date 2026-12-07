# Content guide (Urdu and voices)

- Every card has English and Urdu. A native Urdu speaker must review `src/data/starterCards.ts`.
- Prefer gender-neutral wording (see the feelings cards). Where Urdu changes for gender, offer a setting later instead of guessing.
- Urdu word order differs from English. `src/logic/sentence.ts` reorders (subject, objects, action, verb). Add tests for every new pattern.
- **Recorded voices:** many phones have no Urdu voice. Record each card in Urdu and English (quiet room, same microphone, one person per language is fine), export as small `.mp3`/`.ogg`, save to `public/audio/en/<id>.mp3` and `public/audio/ur/<id>.mp3`, then set `audio: { en: "/audio/en/water.mp3", ur: "/audio/ur/water.mp3" }` on the card. These play first, work offline, and sound natural.
- Keep sentences short and calm. Test wording with parents and special educators.
