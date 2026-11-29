// Invoke runRenderChecks() in the extension studio's DevTools using a dynamic
// import of /tests/render.js (unpacked source only). Uses no capture or mic.
import { build } from "../audio/graph.js";
const rate = 48000;
async function render(params, frequency = 440, impulse = false) {
  const ctx = new OfflineAudioContext(2, rate, rate),
    src = ctx.createBufferSource(),
    buf = ctx.createBuffer(2, rate, rate);
  for (let c = 0; c < 2; c++) {
    const data = buf.getChannelData(c);
    for (let i = 0; i < rate; i++)
      data[i] = impulse
        ? i === 12000
          ? 0.5
          : 0
        : 0.2 * Math.sin((i * 2 * Math.PI * frequency) / rate);
  }
  src.buffer = buf;
  const g = await build(ctx, src);
  g.apply(params);
  src.start();
  return (await ctx.startRendering()).getChannelData(0);
}
const rms = (x, start = 24000) =>
  Math.sqrt(
    x.subarray(start).reduce((s, n) => s + n * n, 0) / (x.length - start),
  );
export async function runRenderChecks() {
  const neutral = rms(await render({})),
    quiet = rms(await render({ output: -12 })),
    boost = rms(await render({ bass: 6 }, 50)),
    base = rms(await render({}, 50));
  const tail = rms(await render({ reverb: 0.4, echo: 0.25 }, 440, true), 17000),
    dryTail = rms(await render({}, 440, true), 17000);
  const overload = await render(
      { input: 6, output: 3, makeup: 6, bass: 9, eq64: 9 },
      64,
    ),
    peak = overload.reduce((a, n) => Math.max(a, Math.abs(n)), 0);
  if (
    !(
      Math.abs(neutral - 0.2 / Math.sqrt(2)) < 0.003 &&
      Math.abs(20 * Math.log10(quiet / neutral) + 12) < 0.5 &&
      boost / base > 1.5 &&
      tail > 0.0001 &&
      dryTail < 0.00001 &&
      peak <= 0.961
    )
  )
    throw Error(
      "Signal regression: " +
        JSON.stringify({ neutral, quiet, boost, base, tail, dryTail, peak }),
    );
  return { neutral, quiet, boost, base, tail, dryTail, peak };
}
