import test from "node:test";
import assert from "node:assert/strict";
import { factory, spec, valid } from "../presets/model.js";
test("damaged profiles recover to safe physical values", () => {
  const p = valid({
    bass: Infinity,
    pan: -100,
    ratio: "12",
    output: 99,
    room: 0.9,
    extra: 2,
  });
  assert.deepEqual(
    [p.bass, p.pan, p.ratio, p.output, p.room, p.extra],
    [0, -1, 1, 3, 1, undefined],
  );
});
test("every factory sound is distinct, bounded and round trips", () => {
  assert.equal(
    new Set(Object.values(factory).map((p) => JSON.stringify(p))).size,
    15,
  );
  for (const p of Object.values(factory)) {
    assert.deepEqual(p, valid(p));
    assert.equal(Object.keys(p).length, Object.keys(spec).length);
  }
});
test("section bypass preserves saved settings and neutralizes only its group", async () => {
  const { effective } = await import("../presets/model.js");
  const p = valid({ bass: 6, off2: 1, width: 0.4 });
  assert.equal(effective(p).bass, 0);
  assert.equal(effective(p).width, 0.4);
  assert.equal(p.bass, 6);
});
