// Generate a one-second stereo PCM WAV, including a real HTMLMediaElement clock.
const hz = 16000,
  bytes = new ArrayBuffer(44 + hz * 4),
  v = new DataView(bytes);
const str = (at, t) =>
  [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
str(0, "RIFF");
v.setUint32(4, 36 + hz * 4, true);
str(8, "WAVEfmt ");
v.setUint32(16, 16, true);
v.setUint16(20, 1, true);
v.setUint16(22, 2, true);
v.setUint32(24, hz, true);
v.setUint32(28, hz * 4, true);
v.setUint16(32, 4, true);
v.setUint16(34, 16, true);
str(36, "data");
v.setUint32(40, hz * 4, true);
for (let n = 0; n < hz; n++) {
  v.setInt16(44 + n * 4, 4000 * Math.sin((n * Math.PI * 440) / 8000), true);
  v.setInt16(46 + n * 4, 3000 * Math.sin((n * Math.PI * 880) / 8000), true);
}
document.querySelector("audio").src = URL.createObjectURL(
  new Blob([bytes], { type: "audio/wav" }),
);
