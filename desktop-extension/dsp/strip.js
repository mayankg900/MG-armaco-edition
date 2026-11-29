// Two overlapping Hann grains read a stereo ring at a transposed rate.
// The zero-shift path is direct. Crossfade into grains near unison.
class Strip extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return ["pitch", "width", "warmth"].map((name, i) => ({
      name,
      defaultValue: i === 1 ? 1 : 0,
      automationRate: "k-rate",
    }));
  }
  constructor() {
    super();
    this.rings = [new Float32Array(8192), new Float32Array(8192)];
    this.i = 0;
    this.phase = 0;
  }
  read(a, pos) {
    let i = Math.floor(pos),
      f = pos - i;
    return a[i & 8191] * (1 - f) + a[(i + 1) & 8191] * f;
  }
  process(inputs, outputs, p) {
    const src = inputs[0],
      out = outputs[0],
      a = this.rings[0],
      b = this.rings[1];
    const pitch = p.pitch[0],
      span = Math.min(6000, sampleRate * 0.045),
      inc = (1 - 2 ** (pitch / 12)) / span;
    const mix = Math.min(1, Math.abs(pitch) * 8),
      drive = 1 + 3 * p.warmth[0],
      w = p.width[0];
    for (let n = 0; n < out[0].length; n++) {
      let l = src[0]?.[n] || 0,
        r = src[1]?.[n] ?? l;
      a[this.i] = l;
      b[this.i] = r;
      if (mix) {
        const t = this.phase,
          u = (t + 0.5) % 1,
          h = 0.5 - 0.5 * Math.cos(2 * Math.PI * t),
          j = this.i - 2 - t * span,
          k = this.i - 2 - u * span;
        l += mix * (h * this.read(a, j) + (1 - h) * this.read(a, k) - l);
        r += mix * (h * this.read(b, j) + (1 - h) * this.read(b, k) - r);
        this.phase = (t + inc + 1) % 1;
      }
      const mid = (l + r) * 0.5,
        side = (l - r) * 0.5 * w;
      l = mid + side;
      r = mid - side;
      out[0][n] = drive === 1 ? l : Math.tanh(l * drive) / drive;
      out[1][n] = drive === 1 ? r : Math.tanh(r * drive) / drive;
      this.i = (this.i + 1) & 8191;
    }
    return true;
  }
}
registerProcessor("armaco-strip", Strip);

// Stereo-linked sample limiter. Immediate attack, exponential recovery, unity
// gain below the ceiling; no automatic makeup and no added lookahead delay.
class Ceiling extends AudioWorkletProcessor {
  constructor() {
    super();
    this.gain = 1;
    this.recovery = 1 - Math.exp(-1 / (0.07 * sampleRate));
  }
  process(inputs, outputs) {
    const src = inputs[0],
      out = outputs[0];
    for (let i = 0; i < out[0].length; i++) {
      const l = src[0]?.[i] || 0,
        r = src[1]?.[i] ?? l,
        peak = Math.max(Math.abs(l), Math.abs(r));
      const target = peak > 0.96 ? 0.96 / peak : 1;
      this.gain =
        target < this.gain
          ? target
          : this.gain + (target - this.gain) * this.recovery;
      out[0][i] = l * this.gain;
      out[1][i] = r * this.gain;
    }
    return true;
  }
}
registerProcessor("armaco-ceiling", Ceiling);
