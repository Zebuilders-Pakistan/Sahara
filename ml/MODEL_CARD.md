\# SAHAARA PSL Sign Classifier — Model Card (v0.1 Draft)



\## Model Overview

\- \*\*Project:\*\* SAHAARA (On-Device Assistive Communication for Pakistan)

\- \*\*Task:\*\* Real-time recognition of starter Pakistan Sign Language (PSL) gestures from MediaPipe 21-point hand landmarks.

\- \*\*Status:\*\* Architecture ready; awaiting consented PSL training dataset before publishing trained weights.

\- \*\*Privacy Guarantee:\*\* 100% client-side inference. No video frames or landmark recordings ever leave the user's device.



\## Intended Use

\- Assist Deaf and hard-of-hearing users in Pakistan by translating a starter set of everyday PSL phrases into bilingual (Urdu/English) text and optional speech.

\- \*\*Confirm-then-Speak Safety:\*\* Predicted phrases are \*never\* spoken automatically. Users always review and explicitly tap \*\*Speak\*\* or \*\*Dismiss\*\*.



\## Input / Output Specification

\- \*\*Input:\*\* 63 floating-point features per hand (21 MediaPipe landmarks × 3 coordinates `\[x, y, z]`), wrist-relative normalized via `normalizeHandLandmarks()`.

\- \*\*Output:\*\* Starter PSL class ID with confidence score, smoothed across a rolling frame window to reduce flicker.



\## Limitations \& Ethical Considerations

\- \*\*No Unverified Claims:\*\* Trained weights will not be enabled in production until evaluated on a diverse, consented PSL signer set (varying lighting, skin tones, camera angles, and left/right dominance).

\- \*\*Starter Vocabulary Only:\*\* Covers only the initial starter set defined in `ml/README.md` (not full PSL grammar or non-manual facial expressions).

\- \*\*Out-of-Scope:\*\* Should not be used as the sole communication method in medical or legal emergencies.

