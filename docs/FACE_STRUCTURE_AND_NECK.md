# Face structure view and neck mobility

## What this adds
- `chisel-face-structure.js`: MediaPipe 468-mesh landmark groups, a neck guide derived from jaw landmarks, approximate head pose (yaw, roll, pitch), a live canvas overlay, and the animated structure demo.
- Neck mobility session: slow neck turn (left, right) and side neck stretch (left, right), camera-checked against a target window, plus neutral head hold and chin tuck.

## Open-source components and licences
| Component | Use | Licence | Source |
|---|---|---|---|
| MediaPipe Tasks Vision (Face Landmarker, Hand Landmarker) | face marks, hand path | Apache-2.0 | https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker |
| Face Mesh landmark topology | region index groups | Apache-2.0 (MediaPipe) | same |

Models and wasm are currently loaded from jsDelivr and Google storage at runtime. Before a store release, confirm the redistribution terms of each model file and decide whether to bundle them for offline use. Not done yet.

## Evidence, stated plainly
- Neck exercise evidence is low to moderate quality. A network meta-analysis of 40 RCTs rated it very low: https://doi.org/10.1136/bjsports-2020-102664 ; see also https://pmc.ncbi.nlm.nih.gov/articles/PMC7286530/
- Facial exercise: one small single-group pilot, no control group (Alam 2018): https://pubmed.ncbi.nlm.nih.gov/29299598/
- Head pose from landmarks is a heuristic, not a clinical range-of-motion measurement. Method background: https://py-feat.org/api/feat/utils/face_pose/

The app makes no claim of reshaping bone, losing facial fat or treating neck pain. Stop for pain, dizziness, tingling or numbness.

## Not verified
Real-device camera accuracy, Android build, TalkBack, offline model bundling.
