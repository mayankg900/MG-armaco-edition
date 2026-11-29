<!-- coderabbit-ai-generated:v1 -->

# Signal path and limitations

| Stage | Implementation and neutral setting |
|---|---|
| Transport | Speed requests 0.5–2× on playing top-level HTML audio/video with pitch preservation. Only the browser player can change the media clock. Cross-origin frames, Web Audio-only sources, live streams and sites that override playbackRate may not follow. The remaining signal chain still operates. |
| Input and tone | dB input trim → high-pass → low shelf → 10 graphic bands (32 Hz–16 kHz) → tunable presence peak → high shelf → low-pass. Neutral high-/low-pass controls map to DC/Nyquist; shelf and peak gains reset to 0 dB. |
| Stereo worklet | A pair of complementary Hann windows reads two interpolated delays from fixed stereo ring buffers. Pitch within ±7 semitones, independent of source speed. No duration change. Direct path at unison. Transients can smear and harmonics can beat; no formant correction, mastering-quality stretch or zero-latency claim. Width scales the side signal relative to mid; zero folds to mono. Warmth applies bounded soft saturation. |
| Dynamics | Linked compressor with threshold, ratio, attack, release, makeup. Ratio 1 neutralizes compression. <!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:536d10ce630688a5b63130907cdc520206a3b22b1be56ea8dea1d7ed0e78ba16 -->

A stereo-linked worklet reduces gain immediately above ±0.96, recovers exponentially over 70 ms, and has unity gain below threshold after recovery. A final sample ceiling guards the output. This is not a true-peak limiter.

<!-- /coderabbit-ai-generated:v1 --> |
| Space | Stereo pan plus a slow sinusoidal orbit. Armaco 3D Spatial V-CURVE and 8D are stereo effects, not measured HRTF/binaural rendering. Center pan, width 1, orbit 0 are neutral. |
| Ambience | Parallel pre-delay and four damped feedback combs with decorrelated stereo taps. Room, hall and plate-style vary spacing and damping, with feedback derived from requested decay. Echo has a separate delay and bounded 0.28 feedback. Both sends are zero when dry. |
| Mix and monitoring | Master level → wet/dry bypass crossfade → limiter/ceiling → monitor and recording buses. Bypass retains safety processing. The separately opted-in mic mixes downstream, with independent monitoring and bounded final output. |
| Analysis | Sampled waveform, FFT, downmixed input peak, stereo output peak/RMS, left/right RMS, correlation and compressor gain reduction. RMS dBFS is a short-window energy/loudness proxy. Ceiling alerts are sampled; brief peaks can be missed. No integrated LUFS or dBTP claims. |

Preset values, units, steps and bounds are in presets/model.js. Version 1 snapshots contain version, name and params; omitted controls assume factory defaults. Section switches apply neutral values without erasing stored knobs. The graph smooths parameter updates. Visualizers request snapshots while the studio is visible; no UI timer drives audio.

OS buffering, pitch delay and dynamics lookahead introduce latency. Video continues on the original page without an independent media player; exact lip sync and quality depend on the source and device. Only a single explicit tab session is supported. Cross-document navigation stops capture; same-document SPA changes can keep it. Site policies or browser-protected content can reject capture or deliver silence. The extension does not circumvent protection.
