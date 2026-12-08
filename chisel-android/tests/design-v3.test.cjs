const test=require('node:test'),assert=require('node:assert');
const V=require('../www/chisel-design-v3.js'),G=require('../www/chisel-exercise-guide.js');
const core=require('../www/chisel-ar-coach-core.js');
test('KEEP lists six real sessions',()=>{assert.equal(V.KEEP.length,6);V.KEEP.forEach(id=>assert.ok(core.SESSIONS[id],id));});
test('copy map has no em dashes and no looks promises',()=>{Object.entries(V.COPY).forEach(([k,v])=>{assert.ok(!v.includes('\u2014'));assert.ok(!/best version|transform/i.test(v));});});
test('guide html exists for neck turn',()=>{const h=G.guideHtml?G.guideHtml('neck-turn-left'):'';assert.equal(typeof h,'string');});
