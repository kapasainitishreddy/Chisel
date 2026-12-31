# Chisel | product, workflow and release dossier

**December 30, 2026 · Android-first source candidate.** Chisel is a personal grooming/style and cosmetic appearance exploration tool. It is designed for controllable grooming choices rather than social attractiveness ratings or a person's worth. Some existing camera/progress outputs are cosmetic estimates and private scores. They are not medical or biometric accuracy guarantees, diagnostics, or evidence of a physical transformation.

## Source history and evidence

| Evidence | Finding |
|---|---|
| Latest main | [262da6a](https://github.com/kapasainitishreddy/Chisel/commit/262da6a0bd6714e9a7e841b43c2cd749e2fdbd48), Dec 8; the feature branch `feat/face-structure-neck-trainer` points to same tip. Syncs Android WebView assets with muscle guide. |
| Recent implementation | [319323d](https://github.com/kapasainitishreddy/Chisel/commit/319323dc62186fa7a4d2795b22ee317ff400fe14) trainer displays muscle names and movement-based estimated engagement, not measurements. [a569de0](https://github.com/kapasainitishreddy/Chisel/commit/a569de017859f22c3f802246235d5ebeaba807dd) fake-camera AR journey, [b076b14](https://github.com/kapasainitishreddy/Chisel/commit/b076b14c70d41d83ec4a2d8a4aafbe91633bbc4c) makeup journey, [983bb1c](https://github.com/kapasainitishreddy/Chisel/commit/983bb1ce2ad3179de117fca1ef7d773f21dde9f6) Precision batch journey |
| Earlier PRs | [#5](https://github.com/kapasainitishreddy/Chisel/pull/5) and [#6](https://github.com/kapasainitishreddy/Chisel/pull/6) merged; [#10](https://github.com/kapasainitishreddy/Chisel/pull/10), [#11](https://github.com/kapasainitishreddy/Chisel/pull/11) older open, not proof of Play release. Other working branches remain separate. |
| December 27-30 | No newer code commit discovered among 21 inspected remote heads. No exact recent matching implementation update established by accessible conversation search. Unpushed cloud/local work may still exist. |
| Recorded QA | Earlier Oct 28 main 351/351 tests, 4/4 browser journeys, build 47 modules, production audit 0, CI source pass. Dec 8 ledger records staged 364/0 suite, 66/66 studio checks and 9/9 muscle guide checks; fake camera, synthetic photo and model fixtures, not human/device validation. No aggregate exact-final suite rerun here. |
| Launch status | Android source/WebView only, native compile for latest source, actual physical phone and storage vault, model validation, billing/account/store/legal gates open. |

## What users can explore

- **Home and Scan:** private local baseline, controllable routine and progress, optional Quick/Deep multi-frame scans. Cosmetic geometry, skin appearance and style suggestions depend on camera angle/light/capture quality and may be unreliable. Do not compare a person to population beauty standards.
- **Precision:** matched neutral photo batch and optional open-mouth batch; rejection of low-quality photos, consensus/outlier handling and uncertainty. Body/posture comparisons use normalized photo geometry, not clinical measurements or uncalibrated centimetres.
- **Routine and movement trainer:** guided jaw/neck movements, live face-landmark overlay, exercise/rep cue, skip/pause/stop, estimated muscle engagement labels; trainer sound cues are original synthesized Web Audio, optional. Physical movement validation and listening remain open; exercises cannot be promised to reshape adult bone.
- **Style and studio:** grooming, hair/beard/eyewear styling controls, camera makeup try-on with eight looks and appearance guidance; personal-photo previews and saved-look comparison, undo, pruning, corrupt-row recovery, retry and delete. Do not confuse local previews with the separate cloud-generated photoreal workflow.
- **Labs:** skin, lip/color, posture, neck and expression-calibration cosmetic education, routines and local history. Medical/dermatology/dental advice excluded; no guaranteed appearance changes. Keep capture-quality scores separate from personal evaluation.
- **Appearance and data:** light/dark/system choice, reduced motion and keyboard/browser checks; source supports local archive/export/restore and erase. Live WebView records and gallery are **not encrypted at rest**. Encrypted archive export and backup exclusions do not create a vault.
- **Provider boundary:** camera-frame photoreal and separate selected-photo cloud editing are not local; render/retry may transmit a frame to backend/Replicate. Existing disclosure describes this. Keep cloud editing disabled until provider retention, consent, deletion, pricing and safety gates are independently reviewed. Billing remains off in observed main-source status.

[Full user guide](docs/USER_GUIDE.md) · [Feature ledger](docs/FEATURE_LEDGER.csv) · [Release limitations](docs/RELEASE_STATUS.md)

## Mobile workflow screenshots

Historical genuine browser render evidence from October 5, exact separate branch checkpoint [67486b7](https://github.com/kapasainitishreddy/Chisel/commit/67486b7af44d4d67bee2a3ec0f2d786d5c127083), not the latest UI or native camera. Existing PNG dimensions independently read as 360×900. Images are already in the public historical repo and reflect test screens, not a new person or newly exported personal photos.

| Trainer preview | Jaw guidance | Training |
|---|---|---|
| ![Historical preview](https://raw.githubusercontent.com/kapasainitishreddy/Chisel/67486b7af44d4d67bee2a3ec0f2d786d5c127083/docs/evidence/feature-polish-20261005/browser/trainer-preview-360.png) | ![Historical jaw screen](https://raw.githubusercontent.com/kapasainitishreddy/Chisel/67486b7af44d4d67bee2a3ec0f2d786d5c127083/docs/evidence/feature-polish-20261005/browser/jawline-360.png) | ![Historical trainer](https://raw.githubusercontent.com/kapasainitishreddy/Chisel/67486b7af44d4d67bee2a3ec0f2d786d5c127083/docs/evidence/feature-polish-20261005/browser/training-360.png) |

**Workflow video:** no accessible genuine current app recording found; no video or simulated native device was generated in this documentation pass. A reproducible next recording is local synthetic camera/portrait → Routine → trainer → visible movement-estimate label → skip/stop and confirm tracks end → saved look → compare/delete. Capture actual 30–45-second interaction with a consented synthetic fixture, no cloud provider calls, then repeat with authorized physical device QA. No iOS app target is established; [Codex Cloud iPhone preview](https://help.openai.com/en/articles/20001545-using-codex-cloud) cannot replace implementing an iOS target.

## Competitors and honest differentiators

Official US storefront price snapshot Dec 30; actual offers differ by platform/region. Reviews are individual publicly visible user reports, not a market-wide sample or evidence of model quality. No medical or attractiveness claims are derived from them.

| Competitor | Strong capabilities and price | Reviewer signal and Chisel response |
|---|---|---|
| [Hiface](https://apps.apple.com/us/app/hiface-face-shape-finder/id1503991231) | Face-shape-based style, virtual hair/beard/glasses, assistant. Listed $9.99 monthly, $4.99 weekly and $39.99/$49.99 annual entries. | [US reviews](https://apps.apple.com/us/app/hiface-face-shape-finder/id1503991231?see-all=reviews) include inconsistent results across selfies and limited recommendations. Chisel's controlled-capture method aims to disclose uncertainty; accuracy still needs a comparative study. |
| [YouCam Makeup](https://apps.apple.com/us/app/youcam-makeup-face-editor/id863844475) | Real-time makeup/hair try-on and editing, broad visual catalog; $5.99 monthly premium and $79.99 yearly Pro offer listed. | [US reviews](https://apps.apple.com/us/app/youcam-makeup-face-editor/id863844475?platform=ipad) value breadth, report payment burden and one person describes lowered confidence from their appearance experience. Chisel should prioritize user control and avoid appearance pressure rather than compete on ever more intensive alteration. |
| [FaceApp](https://apps.apple.com/us/app/faceapp-perfect-face-editor/id1180884341) | Broad photorealistic face and hair edits; US listed Pro entries $10/$60/$100, periods not verified, credit pack $5. | [US review example](https://apps.apple.com/us/app/faceapp-perfect-face-editor/id1180884341?at=11lJWL) likes detailed styling and realistic results, reports some photos fail to register. Chisel's capture-quality guidance can reduce uncertainty, but does not match proven filters or establish realistic cloud renders. |

Strongest hypothesis: **private controllable grooming choices, repeatable capture and practical training rather than beauty scores**. Current source does not yet substantiate neutral accuracy, safe practice on real devices or encrypted local records. Make these measurable with opt-in human evaluation and accessible, nonjudgmental design before any superiority claim. [Existing dated competitor experiment](docs/COMPETITOR_EXPERIMENT.md) is not a market-demand study.

## Business scenarios

Billing is disabled; there is no verified subscription count, current MRR or approved price. Hypothetical optional styling/routine tier **$4.99/mo** only to illustrate economics.

| Active paid users | Gross MRR scenario |
|---:|---:|
| 25 | $124.75 |
| 150 | $748.50 |
| 750 | $3,742.50 |

Not forecasts, product decisions or sales. No customers means $0. Exclude platform fees, refunds, churn, taxes, support, model/image costs, safety assessment, acquisition and credential/store review. If optional photoreal rendering is ever monetized, benchmark cost per successful render, avoid unbounded paid jobs, give clear separate consent, and disclose retention. Do not charge for privacy/erase or access to safety information.

## Reproducible next checks

Capacitor 7.6.9 Android shell, web HTML/CSS/JS, MediaPipe camera pathways, Node and browser fixture testing. From repository root:

```sh
cd chisel-android
npm ci
npm run build
npm test
CHISEL_CHROMIUM_PATH=/path/to/chromium npm run test:browser
```

Use an authorized JDK21/Android SDK and the pinned supported Gradle when available; no bypass of refused download. Test actual Android camera movements/lighting, sound cues, skin and face diversity, uncertain outcomes, device accessibility/reduced motion, interruptions and erase. Implement and independently verify native Keystore-backed encrypted storage/migration; protect personal photos and classify/disclose any cloud transmission. Review asset licenses, legal/store policy and safety including body-image impact; current source contains unvalidated scores and limited exercise evidence. No provider call, billing activation, real photo upload, merge or deployment in this documentation-only update.

---

## Preserved prior README

# Chisel

Chisel is a local-first Android grooming and style exploration app built with
Capacitor. It includes face and style tools, grooming guidance, saved looks,
progress features, and an optional image studio. It does not present a social
attractiveness ranking or a measure of personal worth. Some face and progress
flows still show private cosmetic measurement scores; their accuracy and
usefulness need further validation. Analysis is not medical advice.

## Main source checkpoint

The implementation and test checkpoint is on `main` at
`dd8189408859cd2c4b9cd33bd425a9c54b5f3947`.

The local saved-look flow supports create/save, comparison and undo, reload,
single-look removal, corrupt-record recovery, and cancellation of a delayed
save after its source photo is removed. Settings now offer system, light, and
dark appearance choices. The preference stays on-device; the bundled Public
Sans font includes its SIL Open Font License. The Android runtime dependencies
are aligned to Capacitor 7.6.9 and its 7.x plugins.

## Checks run on this source

- `npm audit --omit=dev --audit-level=high`: **0 vulnerabilities**.
- `npm run build`: **passed**, 47 modules validated.
- `npm test`: **351/351 passed**, sequential Node test execution; Capacitor
  sync completed and Android plugins resolved to their 7.x versions.
- `CHISEL_CHROMIUM_PATH=/usr/bin/chromium npm run test:browser`: **4/4 passed**.
  These local journeys use synthetic images and stubbed service responses.
- Main-source syntax checks, the repository's obvious-secret scan, and
  `git diff --check`: **passed**.

The tests include a rendered theme journey for light/dark/system persistence,
contrast-token checks, keyboard focus, reduced motion, storage denial, and the
saved-photo/archive recovery flows. Settings and the photoreal action state
that Make it photoreal sends a live camera still to the backend and Replicate,
that Retry sends another frame, and that the selected-photo studio has a
separate confirmation. GitHub Actions first found two browser-test assumptions
on CI: the first-run identity dialog could return after reload, and the gallery
test read failure text before the retry control was mounted. Tests now seed a
synthetic identity and deterministically reject the gallery read until its
retry UI is ready. The corrected main run passed; earlier failed runs are
recorded in [test status](docs/TEST_STATUS.md).

## Progress on branch feat/face-structure-neck-trainer

Done
- Ember design: dark cinematic theme, Sora only, one ember accent, distinct lit portrait per screen, bold type, jaw-arc signature, Sessions reel on Today and Routines.
- Motion: title card, word-by-word headline reveal, parallax, cross-fades. Respects reduced motion.
- Light mode: cream palette, follows the phone setting when Theme is System. Camera and trainer stay dark. Source for the generated sheet is `chisel-android/tools/light.src.css`.
- Flat layout: no boxed cards, hairline dividers, underline chips, in both modes.
- Camera trainer: MediaPipe face tracking, jaw landmark overlay, HUD (pill, form, phase, reps, Pause/Skip/End), exercise guides with safety copy.
- Sound cues: synthesized with Web Audio (rep tick, next-exercise cue, finish chime). They play only when the trainer Voice toggle is on.
- Tests: 360 pass. Build validates.

Checked
- Real renders in headless Chrome for every main screen in dark, most in light.
- The live camera screen was run with a fake webcam feed (a stock portrait). The model tracked the face and drew the overlay.

Not done or not verified
- No test on a real phone or Android build. Rep counting and form feedback on a moving person are untested.
- Sound has not been listened to.
- Motion has been seen only as captured frames.
- Portraits are Pexels stock photos (free-use licence, not open source). They are placeholders.
- No filmed exercise video.
- Exercise evidence for face and neck work is weak. Copy must not promise changes in how a face looks.

Next
1. Replace the stock portraits with licensed images or a shoot of your own, and add credits to NOTICE.
2. Run on a real phone (front camera, daylight and indoor light) and tune form thresholds.
3. Listen to the sound cues and adjust volume.
4. Decide on opening a PR to main. None is open.

Needs Sai
- Licensed photos or his own shoot (and permission for any person shown).
- A phone test, or a go-ahead for a debug APK.
- The decision to open a PR to main.

## Privacy and release limits

Live WebView records and saved looks are not encrypted at rest. Encrypted
archive export does not encrypt live app storage. Android cloud/device-transfer
backup exclusions do not create a private vault. The Android Keystore-backed
vault, native image migration, and byte-level deletion are not implemented.
Native Android compilation, device behavior, TalkBack, power-loss durability,
empirical model accuracy, provider retention, billing, legal/store
applicability, signing, and release readiness remain unverified or blocked.
The pinned Gradle 8.11.1 download was refused in the prior environment and was
not retried or bypassed. No real photos, paid API calls, billing activation,
deployment, or publication were used.

## Run locally

```sh
cd chisel-android
npm ci
npm test
npm run build
CHISEL_CHROMIUM_PATH=/path/to/chromium npm run test:browser
```

The current Capacitor 7 Android project uses JDK 21. After an authorized
Android SDK and the pinned Gradle distribution are available, prepare and
compile it with:

```sh
npx cap sync android
cd android
bash gradlew assembleDebug
```

## Project records

- [Feature and acceptance ledger](docs/FEATURE_LEDGER.csv)
- [Test evidence and limitations](docs/TEST_STATUS.md)
- [Release gates](docs/RELEASE_STATUS.md)
- [Current handoff](docs/AI_HANDOFF.md)
- [Native vault contract](docs/NATIVE_VAULT_CONTRACT.md)
- [User guide](docs/USER_GUIDE.md)


## Security, testing, compliance and cryptographic readiness — Dec 31, 2026

**Status: engineering release gate, not a certification or claim of quantum-safe production.** No new functional change is asserted by this documentation pass.

- Reviewed source pin: [262da6a0bd67](https://github.com/kapasainitishreddy/Chisel/commit/262da6a0bd6714e9a7e841b43c2cd749e2fdbd48); earlier release gate: Test capture quality, retention and billing restore. Existing test/visual claims are historical unless explicitly labeled fresh.
- Existing README test evidence (not rerun here): `npm test`: **351/351 passed**, sequential Node test execution; Capacitor

- **Data and trust scope:** Camera/photo grooming records and private cosmetic estimates.
- **Required security and regression evidence:** Test permission/consent/revocation/deletion, no covert image transfers and accessibility; no medical or attractiveness claims. Additionally check dependency vulnerabilities, secrets/configuration, malformed inputs, authorization/permissions where applicable, safe error handling, retention and recovery; record exact commit, actual tests, failed/skipped checks and device/production limitations. [OWASP ASVS 5.0](https://owasp.org/projects/ASVS/) and [MASVS](https://mas.owasp.org/MASVS/) provide relevant verification checklists, not automatic compliance.
- **Post-quantum readiness:** Inventory optional cloud/send and host TLS; no claim of quantum-safe face processing. [NIST's Dec 30 accelerated transition](https://csrc.nist.gov/News/2026/accelerating-cryptographic-algorithm-transition) prioritizes quantum-vulnerable public-key uses. Inventory managed TLS, signatures, public-key exchange and long-lived sensitive data first; choose supported standardized ML-KEM (FIPS 203) or ML-DSA/SLH-DSA (FIPS 204/205) only where appropriate. Do not replace sound symmetric encryption arbitrarily, roll custom crypto, break backup compatibility, or claim quantum resistance until interoperability, key lifecycle, rollback, tamper and recovery tests are independently verified. No cryptographic migration performed by this README change.
- **Release/compliance:** verify privacy disclosures, consent and scope, retention/export/deletion, age and specialist limitations where applicable, accessibility, third-party licenses, actual seller/tax/payment authorization and platform testing. [Apple review](https://developer.apple.com/app-store/review/guidelines/) and [Google Play user data](https://support.google.com/googleplay/android-developer/answer/10144311) apply when distributing there; account deletion if accounts are created. Verify exact production configuration and any relevant jurisdictional obligations before release; no blanket legal, HIPAA, store or security certification. No new deployment, paid service, or account setting changed.
