let url = null;
export const exportUrl = () => url;
export function discard() {
  if (url) URL.revokeObjectURL(url);
  url = null;
}
export function desk(s) {
  const { ctx } = s,
    dest = ctx.createMediaStreamDestination(),
    bus = new GainNode(ctx),
    micGain = new GainNode(ctx, { gain: 0.4 }),
    monitor = new GainNode(ctx, { gain: 0 });
  const protect = new WaveShaperNode(ctx, {
    curve: new Float32Array([-0.96, -0.5, 0, 0.5, 0.96]),
  });
  s.graph.output.connect(bus).connect(protect).connect(dest);
  micGain.connect(bus);
  const playback = new WaveShaperNode(ctx, { curve: protect.curve });
  s.graph.output.disconnect(ctx.destination);
  s.graph.output.connect(playback).connect(ctx.destination);
  micGain.connect(monitor).connect(playback);
  const micMeter = new AnalyserNode(ctx, { fftSize: 256 }),
    samples = new Float32Array(256);
  micGain.connect(micMeter);
  let monitoring = false;
  let rec = null,
    mic = null,
    micSource = null,
    finishPromise,
    start = 0,
    total = 0;
  const elapsed = () =>
    total + (rec?.state === "recording" ? performance.now() - start : 0);
  function unplug() {
    micSource?.disconnect();
    mic?.getTracks().forEach((t) => t.stop());
    micSource = mic = null;
    monitoring = false;
    monitor.gain.cancelScheduledValues(ctx.currentTime);
    monitor.gain.value = 0;
  }
  const stop = async () => {
    if (rec && rec.state !== "inactive") {
      total = elapsed();
      rec.stop();
    }
    if (rec) await finishPromise;
  };
  return {
    status: () => ({
      recording: rec && rec.state !== "inactive" ? rec.state : null,
      elapsed: elapsed(),
      exportUrl: url,
      mic: !!mic,
      monitor: monitoring,
      micPeak: mic
        ? (micMeter.getFloatTimeDomainData(samples),
          samples.reduce((a, b) => Math.max(a, Math.abs(b)), 0))
        : 0,
    }),
    async close() {
      unplug();
      await stop();
      dest.stream.getTracks().forEach((t) => t.stop());
    },
    async command(m) {
      switch (m.cmd) {
        case "record": {
          if (url || rec)
            throw Error("Finish and discard the previous take first.");
          const chunks = [];
          let bytes = 0;
          rec = new MediaRecorder(dest.stream, {
            mimeType: "audio/webm;codecs=opus",
            audioBitsPerSecond: 160000,
          });
          const current = rec;
          finishPromise = new Promise((resolve) => {
            rec.onstop = () => {
              url = URL.createObjectURL(
                new Blob(chunks, { type: current.mimeType }),
              );
              rec = null;
              resolve();
              chrome.runtime
                .sendMessage({ target: "worker", cmd: "refresh" })
                .catch(() => {});
            };
          });
          rec.ondataavailable = (e) => {
            chunks.push(e.data);
            bytes += e.data.size;
            if (bytes >= 64 * 1024 * 1024 && current.state !== "inactive")
              current.stop();
          };
          total = 0;
          start = performance.now();
          try {
            rec.start(500);
          } catch (error) {
            rec = null;
            throw error;
          }
          break;
        }
        case "pause":
          if (rec?.state === "recording") {
            total = elapsed();
            rec.pause();
          } else if (rec?.state === "paused") {
            start = performance.now();
            rec.resume();
          }
          break;
        case "finish":
          await stop();
          break;
        case "mic":
          unplug();
          if (m.enabled) {
            mic = await navigator.mediaDevices.getUserMedia({
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: false,
              },
            });
            micSource = ctx.createMediaStreamSource(mic);
            micGain.gain.value = level(m.level);
            micSource.connect(micGain);
            mic.getAudioTracks()[0].onended = unplug;
          }
          break;
        case "micLevel":
          micGain.gain.setTargetAtTime(level(m.level), ctx.currentTime, 0.02);
          monitoring = !!m.monitor;
          monitor.gain.setTargetAtTime(
            m.monitor ? 0.5 : 0,
            ctx.currentTime,
            0.02,
          );
          break;
      }
    },
  };
}
const level = (n) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
