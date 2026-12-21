\# SAHAARA ML — Pakistani Sign Language (PSL) Recognition



> \*\*On-device, privacy-first Pakistani Sign Language (PSL) recognition for SAHAARA (v1.5 / Phase 5).\*\*



This directory contains the starter sign vocabulary, ethical data collection protocol, landmark extraction schema, and model evaluation card for SAHAARA's Sign Mode.



\---



\## Scope \& Core Principles



SAHAARA is an \*\*assistive communication aid\*\*, not a full sign-language translator\[cite: 5, 12].



\- \*\*Small, reliable starter set:\*\* 15 high-utility daily, emotional, and emergency signs—not full continuous PSL translation.

\- \*\*100% on-device privacy:\*\* Inference runs locally in the browser/app using MediaPipe Hand Landmarks + TensorFlow.js. \*\*Raw camera video never leaves the user's device\*\*, is never recorded, and is never uploaded to any server or database\[cite: 6, 9, 12].

\- \*\*Confirm-then-speak UX:\*\* The app never speaks a predicted sign automatically. It displays the detected word (Urdu \& English) with a confidence score; the user taps \*\*Confirm\*\* to speak it or \*\*Try Again\*\* to retry.

\- \*\*Honest evaluation:\*\* Accuracy is evaluated on \*\*unseen signers\*\* and reported per sign with known limitations\[cite: 3].



\---



\## Roadmap



\- \[x] \*\*Issue #15:\*\* Starter 10–20 PSL sign list and ethical data collection plan (`ml/README.md`)\[cite: 1]

\- \[ ] \*\*Issue #16:\*\* On-device MediaPipe hand landmarks overlay (`src/sign/landmarks.ts`, `src/screens/Sign.tsx`)\[cite: 2]

\- \[ ] \*\*Issue #17:\*\* Lightweight TensorFlow.js classifier, confirm-then-speak flow, and completed Model Card \*(after v1.0 priorities are on track)\*\[cite: 3]



\---



\## 1. Starter PSL Vocabulary (15 Signs)



These 15 signs are selected to match SAHAARA's core v1.0 categories (`Daily Needs`, `Food`, `Drinks`, `Feelings`, `People`, and `Emergency`)\[cite: 7].



> \*\*Validation Status:\*\* \*\*Proposed / Pending Verification.\*\* Every sign's exact handshape, orientation, location, and movement must be validated with \*\*Pakistani Sign Language (PSL) users and/or certified PSL interpreters\*\* (using references such as \[psl.org.pk](https://psl.org.pk/) as a starting guide) before data collection begins.



| # | Sign ID | English | Urdu | Category | Motion Type | Hands | Priority | Validation Status |

|---|---|---|---|---|---|---|---|---|

| 1 | `hello` | Hello / Salam | السلام علیکم / ہیلو | Daily Needs | Dynamic | 1 | P0 | Pending PSL review |

| 2 | `thank\_you` | Thank you | شکریہ | Daily Needs | Dynamic | 1 | P0 | Pending PSL review |

| 3 | `yes` | Yes | جی ہاں | Daily Needs | Dynamic | 1 | P0 | Pending PSL review |

| 4 | `no` | No | نہیں | Daily Needs | Dynamic | 1 | P0 | Pending PSL review |

| 5 | `help` | Help | مدد | Emergency | Dynamic | 1–2 | P0 | Pending PSL review |

| 6 | `pain` | Pain | درد | Emergency | Dynamic | 1 | P0 | Pending PSL review |

| 7 | `doctor` | Doctor | ڈاکٹر | Emergency | Dynamic | 1–2 | P0 | Pending PSL review |

| 8 | `stop` | Stop | رک جائیں | Emergency | Static | 1 | P0 | Pending PSL review |

| 9 | `water` | Water | پانی | Drinks | Dynamic | 1 | P0 | Pending PSL review |

| 10 | `food` | Food | کھانا | Food | Dynamic | 1 | P0 | Pending PSL review |

| 11 | `toilet` | Washroom / Toilet | واش روم | Daily Needs | Dynamic | 1 | P1 | Pending PSL review |

| 12 | `please` | Please | براہ کرم | Daily Needs | Dynamic | 1 | P1 | Pending PSL review |

| 13 | `happy` | Happy | خوش | Feelings | Dynamic | 1–2 | P1 | Pending PSL review |

| 14 | `sad` | Sad | اداس | Feelings | Dynamic | 1–2 | P1 | Pending PSL review |

| 15 | `family` | Family / Home | گھر / خاندان | People | Dynamic | 2 | P1 | Pending PSL review |



\---



\## 2. Ethical Data Collection Plan



Because there is no open, production-ready PSL landmark dataset built for low-end mobile web inference\[cite: 14], SAHAARA will collect a small, consented, landmark-only dataset.



\### 2.1 Informed Consent \& Privacy



\- \*\*Mandatory Consent:\*\* Every participating signer (or legal guardian for minors) must provide written or recorded informed consent in \*\*Urdu and English\*\* before any session begins.

\- \*\*Landmark-Only Storage:\*\* Wherever possible, capture and save \*\*only anonymized MediaPipe hand landmark coordinates `(x, y, z)`\*\* in JSON/CSV rather than storing raw video of faces or private spaces.

\- \*\*No Personally Identifiable Information (PII):\*\* Participant real names, phone numbers, and locations are never stored in dataset filenames or metadata. Use anonymous IDs (e.g., `signer\_01`).

\- \*\*Right to Withdraw:\*\* Any participant can request complete deletion of their contributed samples at any time via their `signer\_id`.

\- \*\*Attribution:\*\* With permission, acknowledge contributing PSL users and interpreters in SAHAARA's `About` / contributor credits.



\### 2.2 Signer \& Environment Diversity



To prevent overfitting to a single person, lighting setup, or camera, aim for \*\*10–15+ diverse signers\*\*:



\- \*\*Demographics:\*\* Balanced mix of gender and adult age groups (children only with explicit guardian consent).

\- \*\*Handedness:\*\* Include both right-handed and left-handed signers. \*(Do not blindly mirror/flip samples unless verified that the PSL sign is symmetric.)\*

\- \*\*Appearance:\*\* Varied skin tones, sleeve lengths, and subtle accessories (rings/watches where natural).

\- \*\*Lighting \& Backgrounds:\*\* Daylight, dim indoor lighting, and non-uniform real-world backgrounds.

\- \*\*Hardware:\*\* Collect across \*\*low-end Android phones\*\* (front camera) as well as laptop webcams.



\### 2.3 Recording Protocol



\- \*\*Repetitions:\*\* 20–30 repetitions per sign per signer (target: \~300–450 samples per sign across all signers).

\- \*\*Clip Length:\*\* \~30 frames (\~1–1.5 seconds) per dynamic sign; single normalized frame for static signs.

\- \*\*Framing:\*\* Keep hands clearly inside the camera guide box; avoid extreme backlight.

\- \*\*File Naming Schema (local / private dataset repo only):\*\*

&#x20; ```text

&#x20; data/<sign\_id>/<signer\_id>\_<lighting>\_<device>\_<rep>.json

Example: data/water/signer\_04\_indoor\_android\_12.json2.4 Data Quality \& Validation SplitManual QA: Discard clips with severe motion blur, clipped hands, or incorrect sign execution.Signer-Independent Split (Critical): Split strictly by signer\_id, never by random frames. This prevents data leakage and inflated accuracy.Train: 70% of signersValidation: 15% of signersTest: 15% of signers (held out strictly for final Model Card reporting)3. Landmark Feature Schema (for Issue #16 \& #17)Extractor: MediaPipe HandLandmarker (@mediapipe/tasks-vision, 21 landmarks × 3 coordinates (x, y, z) per hand).Normalization: Wrist-relative coordinates (lm - landmark\[0]) so predictions are invariant to where the hand appears in the frame.Feature Vector:Single hand: 63 floats (21 × 3)Two hands: 126 floats (2 × 21 × 3, zero-padded if only one hand is visible)Raw data is git-ignored: Never commit large raw video or bulk dataset files into this repository.4. Model Card (Template — To Be Completed in Issue #17)Status: Not yet trained. Will be populated after v1.0 priorities are on track and real PSL signer data is collected.   Model SummaryArchitecture: Lightweight TensorFlow.js MLP (or small sequence model for dynamic signs)Target Model Size: < 2 MB (for fast offline caching)Confidence Threshold: >= 0.70 across consecutive frames before showing the Confirm \& Speak promptEvaluation Metrics (Unseen Test Signers)Overall Top-1 Accuracy: TBDMacro F1 Score: TBDPer-Sign Accuracy:Sign IDTest SamplesAccuracyPrecisionRecallCommon ConfusionshelloTBDTBDTBDTBDTBDthank\_youTBDTBDTBDTBDTBDyesTBDTBDTBDTBDTBDnoTBDTBDTBDTBDTBDhelpTBDTBDTBDTBDTBDpainTBDTBDTBDTBDTBDdoctorTBDTBDTBDTBDTBDstopTBDTBDTBDTBDTBDwaterTBDTBDTBDTBDTBDfoodTBDTBDTBDTBDTBDtoiletTBDTBDTBDTBDTBDpleaseTBDTBDTBDTBDTBDhappyTBDTBDTBDTBDTBDsadTBDTBDTBDTBDTBDfamilyTBDTBDTBDTBDTBDKnown Limitations \& Ethical NotesOnly supports the starter 15 signs listed above; unsupported signs will produce low confidence or be misclassified.Performance may degrade in low light, heavy motion blur, or occluded hand positions.Not a medical device and not a replacement for human PSL interpreters.Always relies on user confirmation before speaking output aloud\[cite: 6].

