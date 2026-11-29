import test from "node:test";
import assert from "node:assert/strict";
globalThis.AudioWorkletProcessor = class {};
globalThis.sampleRate = 48000;
let Strip;
globalThis.registerProcessor = (_, proc) => (Strip = proc);
await import("../dsp/strip.js");
function render(pitch, width = 1) {
  const fx = new Strip(),
    left = [],
    right = [];
  for (let k = 0; k < 375; k++) {
    const l = Float32Array.from(
        { length: 128 },
        (_, i) => 0.4 * Math.sin((2 * Math.PI * 440 * (k * 128 + i)) / 48000),
      ),
      r = l.map((v) => -v),
      out = [new Float32Array(128), new Float32Array(128)];
    fx.process([[l, r]], [out], {
      pitch: [pitch],
      width: [width],
      warmth: [0],
    });
    left.push(...out[0]);
    right.push(...out[1]);
  }
  return [left, right];
}
test("zero width cancels pure side content; neutral preserves stereo polarity", () => {
  assert.ok(render(0, 0)[0].every((x) => x === 0));
  const [a, b] = render(0);
  assert.ok(a.some((x) => x > 0.39));
  assert.ok(a.every((x, i) => x === -b[i]));
});
test("up and down transpositions shift dominant tone while keeping block duration", () => {
  for (const st of [-5, 5]) {
    const [x] = render(st);
    assert.equal(x.length, 48000);
    let best = 0,
      freq = 0;
    for (let f = 300; f <= 650; f++) {
      let a = 0,
        b = 0;
      for (let i = 6000; i < 30000; i += 4) {
        const t = (2 * Math.PI * f * i) / 48000;
        a += x[i] * Math.sin(t);
        b += x[i] * Math.cos(t);
      }
      if (a * a + b * b > best) {
        best = a * a + b * b;
        freq = f;
      }
    }
    assert.ok(Math.abs(freq - 440 * 2 ** (st / 12)) < 16, "measured " + freq);
    assert.ok(best > 30000);
  }
});
