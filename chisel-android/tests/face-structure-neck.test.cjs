const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('../www/chisel-face-structure.js');
const coach = require('../www/chisel-ar-coach-core.js');
const demos = require('../www/chisel-trainer-demos.js');

function face({ yawShift = 0, rollDeg = 0 } = {}) {
  const pts = Array.from({ length: 468 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  pts[234] = { x: 0.2, y: 0.5, z: 0 }; pts[454] = { x: 0.8, y: 0.5, z: 0 };
  const r = rollDeg * Math.PI / 180, half = 0.15;
  pts[33] = { x: 0.5 - half * Math.cos(r), y: 0.4 - half * Math.sin(r), z: 0 };
  pts[263] = { x: 0.5 + half * Math.cos(r), y: 0.4 + half * Math.sin(r), z: 0 };
  pts[10] = { x: 0.5, y: 0.2, z: 0 }; pts[152] = { x: 0.5, y: 0.84, z: 0 };
  pts[1] = { x: 0.5 + yawShift, y: 0.62, z: -0.02 };
  pts[13] = { x: 0.5, y: 0.585, z: 0 }; pts[14] = { x: 0.5, y: 0.595, z: 0 };
  pts[61] = { x: 0.4, y: 0.62, z: 0 }; pts[291] = { x: 0.6, y: 0.62, z: 0 };
  pts[172] = { x: 0.3, y: 0.7, z: 0 }; pts[397] = { x: 0.7, y: 0.7, z: 0 };
  return pts;
}

test('landmark groups use valid 468-mesh indices', () => {
  for (const [name, list] of Object.entries(fs.GROUPS)) {
    assert.ok(list.length >= 5, name);
    list.forEach(i => assert.ok(Number.isInteger(i) && i >= 0 && i < 468, `${name}:${i}`));
  }
  assert.equal(fs.loadedCount(face()), 468);
});

test('every exercise region maps to highlight groups or the neck guide', () => {
  for (const ex of coach.EXERCISES) {
    const key = fs.regionKey(ex);
    assert.ok(key in fs.REGION_GROUPS, `${ex.id} -> ${key}`);
    if (key !== 'neck') assert.ok(fs.groupsFor(ex).length > 0, ex.id);
  }
});

test('head pose: neutral, turns and tilts follow the mirrored display frame', () => {
  const n = fs.headPose(face(), { mirrored: true });
  assert.ok(Math.abs(n.yaw) < 1 && Math.abs(n.roll) < 1);
  // nose moves to image-left = user turns to screen-right in a mirror
  assert.ok(fs.headPose(face({ yawShift: -0.1 }), { mirrored: true }).yaw > 10);
  assert.ok(fs.headPose(face({ yawShift: 0.1 }), { mirrored: true }).yaw < -10);
  assert.ok(fs.headPose(face({ rollDeg: 15 }), { mirrored: true }).roll < -10);
  assert.ok(fs.headPose(face({ rollDeg: 15 }), { mirrored: false }).roll > 10);
});

test('neck exercises are accepted only inside the target window', () => {
  const left = coach.exerciseById('neck-turn-left');
  const neutral = coach.evaluateForm(left, coach.signalsFromLandmarks(face(), { width: 1000, height: 1000 }));
  assert.equal(neutral.accepted, false);
  assert.equal(neutral.released, true);
  const turned = coach.evaluateForm(left, coach.signalsFromLandmarks(face({ yawShift: 0.09 }), { width: 1000, height: 1000 }));
  assert.equal(turned.accepted, true, JSON.stringify(turned));
  const wrongWay = coach.evaluateForm(left, coach.signalsFromLandmarks(face({ yawShift: -0.09 }), { width: 1000, height: 1000 }));
  assert.equal(wrongWay.accepted, false);
  const tooFar = coach.evaluateForm(left, coach.signalsFromLandmarks(face({ yawShift: 0.3 }), { width: 1000, height: 1000 }));
  assert.equal(tooFar.accepted, false);
  const tiltRight = coach.exerciseById('neck-tilt-right');
  assert.equal(coach.evaluateForm(tiltRight, coach.signalsFromLandmarks(face({ rollDeg: -18 }), { width: 1000, height: 1000 })).accepted, true);
  assert.equal(coach.evaluateForm(tiltRight, coach.signalsFromLandmarks(face({ rollDeg: 18 }), { width: 1000, height: 1000 })).accepted, false);
});

test('neck session exists, carries safety copy, and advances reps only after neutral release', () => {
  const s = coach.SESSIONS['neck-mobility'];
  assert.ok(s && s.exerciseIds.every(id => coach.exerciseById(id)));
  coach.EXERCISES.filter(e => e.kind === 'neck').forEach(e => assert.match(e.safety, /Stop for pain/));
  assert.match(coach.NECK_SAFETY, /clinician/);
  let st = { ...coach.createState('neck-mobility', 0), exerciseIndex: 1 };
  const ok = { accepted: true, score: 95, released: false, tracking: 'form' };
  let t = 100;
  for (let i = 0; i < 60; i++) { st = coach.advanceState(st, ok, t); t += 100; }
  assert.equal(st.rep, 1);
  assert.equal(st.needsRelease, true);
});

test('demo markup includes structure layers and animates head for neck moves', () => {
  const svg = demos.svgMarkup(coach.exerciseById('neck-tilt-left'), {});
  assert.match(svg, /fs-region/); assert.match(svg, /animateTransform/); assert.match(svg, /fs-dot/);
  const still = demos.svgMarkup(coach.exerciseById('neck-tilt-left'), { reducedMotion: true });
  assert.doesNotMatch(still, /animateTransform|<animate /);
});

test('canvas overlay draws dots and neck guide without throwing', () => {
  const calls = [];
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => { calls.push(k); }), set: (t, k, v) => { t[k] = v; return true; } });
  assert.equal(fs.drawStructure(ctx, face(), 640, 480, { exercise: coach.exerciseById('neck-turn-left'), time: 1234, scale: 1 }), true);
  assert.ok(calls.filter(c => c === 'arc').length > 100);
  assert.ok(calls.includes('lineTo'));
});

test('yaw uses cheek depth when z is present and does not saturate at 35 degrees of turn', () => {
  const p = face();
  const deg = 35, dx = 0.6, dz = dx * Math.tan(deg * Math.PI / 180);
  p[234] = { x: 0.2, y: 0.5, z: -dz / 2 }; p[454] = { x: 0.8, y: 0.5, z: dz / 2 };
  const raw = fs.headPose(p, { mirrored: false });
  assert.ok(Math.abs(raw.yaw - 35) < 1, JSON.stringify(raw));
  assert.ok(fs.headPose(p, { mirrored: true }).yaw < -30);
});

test('pitch baseline is subtracted so a phone held high or low still reads neutral', () => {
  const p = face();
  p[33].z = 0.01; p[263].z = 0.01; p[152].z = -0.05;
  const raw = fs.headPose(p, { mirrored: false });
  const adj = fs.headPose(p, { mirrored: false, pitchBaseline: raw.pitch });
  assert.ok(Math.abs(adj.pitch) <= 0.1, String(adj.pitch));
});

test('tracking-lost cue tells the user how to recover', () => {
  assert.match(fs.trackingLostCue({ yaw: -40, roll: 0, pitch: 0 }).sub, /right/);
  assert.match(fs.trackingLostCue({ yaw: 40, roll: 0, pitch: 0 }).sub, /left/);
  assert.equal(fs.trackingLostCue({ yaw: 0, roll: 30, pitch: 0 }).reason, 'tilt');
  assert.equal(fs.trackingLostCue(null).reason, 'lost');
});
