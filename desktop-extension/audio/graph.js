import { valid, bands, effective } from "../presets/model.js";
const db = (x) => 10 ** (x / 20);
export async function build(ctx, source) {
  await ctx.audioWorklet.addModule(new URL("../dsp/strip.js", import.meta.url));
  const gain = (v = 1) => new GainNode(ctx, { gain: v }),
    filter = (type, frequency) =>
      new BiquadFilterNode(ctx, { type, frequency, Q: 0.707 });
  const input = gain(),
    bass = filter("lowshelf", 100),
    air = filter("highshelf", 6500),
    hp = filter("highpass", 20),
    lp = filter("lowpass", 18000),
    presence = filter("peaking", 2200);
  const eq = bands.map((f) =>
    filter("peaking", Math.min(f, ctx.sampleRate * 0.48)),
  );
  const strip = new AudioWorkletNode(ctx, "armaco-strip", {
    outputChannelCount: [2],
  });
  const comp = new DynamicsCompressorNode(ctx),
    pan = new StereoPannerNode(ctx),
    lfo = new OscillatorNode(ctx, { frequency: 0.095 }),
    motion = gain(0);
  const out = gain(),
    wet = gain(),
    dry = gain(0),
    mix = gain(),
    makeup = gain();
  const compressed = gain(0),
    uncompressed = gain(1);
  strip.connect(comp).connect(compressed).connect(makeup);
  strip.connect(uncompressed).connect(makeup);
  const limit = new WaveShaperNode(ctx, {
    curve: Float32Array.from({ length: 8193 }, (_, i) =>
      Math.max(-0.96, Math.min(0.96, i / 4096 - 1)),
    ),
  });
  const limiter = new AudioWorkletNode(ctx, "armaco-ceiling", {
    outputChannelCount: [2],
  });
  const chain = (...nodes) => nodes.reduce((a, b) => a.connect(b));
  chain(source, input, hp, bass, ...eq, presence, air, lp, strip);
  chain(makeup, pan, out, wet, mix, limiter, limit, ctx.destination);
  chain(source, dry, mix);
  chain(lfo, motion, pan.pan);
  lfo.start();
  const delay = new DelayNode(ctx),
    feedback = gain(0.28),
    echo = gain(0);
  chain(pan, delay, feedback, delay);
  chain(delay, echo, out);
  const pre = new DelayNode(ctx),
    verb = gain(0);
  pan.connect(pre);
  verb.connect(out);
  // Four damped feedback combs with decorrelated taps and bounded feedback.
  const combs = [0.0311, 0.0377, 0.0411, 0.0437].map((t, i) => {
    const d = new DelayNode(ctx),
      damp = filter("lowpass", 4500),
      fb = gain(0.5),
      side = new StereoPannerNode(ctx, { pan: i % 2 ? 0.65 : -0.65 });
    chain(pre, d, damp, fb, d);
    chain(d, side, verb);
    return { d, damp, fb, t };
  });
  const ana = () => new AnalyserNode(ctx, { fftSize: 256 });
  const left = ana(),
    right = ana(),
    incoming = ana(),
    split = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 });
  source.connect(incoming);
  limit.connect(split);
  split.connect(left, 0);
  split.connect(right, 1);
  const samples = [0, 1, 2].map(() => new Float32Array(256)),
    freq = new Uint8Array(128);
  let p = valid(),
    bypassed = false;
  const set = (param, value) => {
    param.cancelAndHoldAtTime(ctx.currentTime);
    param.setTargetAtTime(value, ctx.currentTime, 0.018);
  };
  function apply(next, bypass = false) {
    p = effective(next);
    bypassed = bypass;
    for (const [a, v] of [
      [input.gain, db(p.input)],
      [out.gain, db(p.output)],
      [bass.gain, p.bass],
      [air.gain, p.treble],
      [hp.frequency, p.highpass === 20 ? 0 : p.highpass],
      [
        lp.frequency,
        p.lowpass === 20000
          ? ctx.sampleRate / 2
          : Math.min(ctx.sampleRate * 0.48, p.lowpass),
      ],
      [presence.frequency, p.frequency],
      [presence.gain, p.presence],
      [compressed.gain, p.ratio > 1 ? 1 : 0],
      [uncompressed.gain, p.ratio > 1 ? 0 : 1],
      [comp.threshold, p.threshold],
      [comp.ratio, p.ratio],
      [comp.attack, p.attack / 1000],
      [comp.release, p.release / 1000],
      [makeup.gain, db(p.makeup)],
      [pan.pan, p.pan],
      [motion.gain, p.movement * (1 - Math.abs(p.pan))],
      [echo.gain, p.echo],
      [delay.delayTime, p.delay / 1000],
      [pre.delayTime, p.predelay / 1000],
      [verb.gain, p.reverb * 0.23],
      [wet.gain, bypass ? 0 : 1],
      [dry.gain, bypass ? 1 : 0],
    ])
      set(a, v);
    eq.forEach((f, i) => set(f.gain, p["eq" + bands[i]]));
    for (const k of ["warmth", "pitch", "width"])
      set(strip.parameters.get(k), p[k]);
    for (const { d, fb, t, damp } of combs) {
      const seconds = t * [1, 1.7, 0.72][p.room];
      set(d.delayTime, seconds);
      set(fb.gain, 10 ** ((-3 * seconds) / p.decay));
      set(damp.frequency, [4200, 3300, 7400][p.room]);
    }
  }
  function meters() {
    [left, right, incoming].forEach((a, i) =>
      a.getFloatTimeDomainData(samples[i]),
    );
    left.getByteFrequencyData(freq);
    let l = 0,
      r = 0,
      c = 0,
      peak = 0,
      ip = 0;
    for (let i = 0; i < 256; i++) {
      let x = samples[0][i],
        y = samples[1][i];
      l += x * x;
      r += y * y;
      c += x * y;
      peak = Math.max(peak, Math.abs(x), Math.abs(y));
      ip = Math.max(ip, Math.abs(samples[2][i]));
    }
    return {
      peak,
      input: ip,
      rms: Math.sqrt((l + r) / 512),
      left: Math.sqrt(l / 256),
      right: Math.sqrt(r / 256),
      correlation: c / (Math.sqrt(l * r) || 1),
      reduction: bypassed || p.ratio === 1 ? 0 : comp.reduction,
      spectrum: Array.from(freq),
      wave: Array.from(samples[0]),
    };
  }
  apply(p);
  return { apply, meters, output: limit, input };
}
