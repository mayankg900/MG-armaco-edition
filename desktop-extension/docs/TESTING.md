<!-- coderabbit-ai-generated:v1 -->

# Verification report — desktop v1.0.0
Linux x86-64, shared headed Google Chrome for Testing / Chromium 157.0.8103.78, local stereo media element and virtual audio sink. The fixture has known left/right tones at 440/880 Hz. Real extension installed unpacked via chrome://extensions; tests used the actual toolbar invocation, shared Preview, browser controls, CDP observations and audio packets. No Android, production YouTube or Edge certification.

| Requested check | Observation |
|---|---|
| Start, audible output, duplication | Toolbar Start created one active tabCapture and running context. OS monitor RMS L/R roughly .084/.063 during processing; at −12 dB master it fell to .022/.017; after Stop raw playback returned at .082/.062. This checks a single audible signal path on the fixture, not perceived headphone quality. |
| Stop/restart, navigation, tab close, switch, popup close | Verified stop and fresh capture. Closing popup or switching to Studio kept the source playing. Navigating or closing the source ended FX. |
| Browser restart | Closed Chromium with active capture, restarted its shared profile, observed idle host status and empty getCapturedTabs(). Another toolbar start succeeded. |
| Error and source loss | Chrome internal page showed unavailable and disabled Start. Sending a mismatched target returned a user-facing error. Forced offscreen document closure during capture produced stopped capture, empty badge and cleared session ownership; a fresh Start succeeded. DRM-specific failures and every device error were not reproduced. |
| Presets and controls | Switched all 15 factories and exercised all 35 sliders in a live session, checked values in the audio host. Slowed changed the playing element to 0.84×. Checked bypass, section bypass, custom save/copy, rename/delete and A/B (0 ↔ 4 dB bass). Recalled a site profile on explicit start. Global disable stopped capture and disabled Start. |
| Actual DSP | Six Node tests cover bounds, presets, bypass isolation, stereo cancellation, pitch movement and ceiling behavior. OfflineAudioContext tests gave neutral RMS .141421 for a .2-peak sine; −12 dB gave .035523. Bass raised 50 Hz RMS from .141421 to .270204. Wet impulse had a tail; dry tail was zero. Overload stayed below .96. |
| Recording and export | Recorder idle after normal Start. Record → Pause → Resume → Finish produced a non-silent stereo buffer, approximately 1.5 s. Download link produced TigerBeats-take.webm; ffprobe reported Opus, 48 kHz, stereo. Dialog selection of a particular folder was not validated; normal download was. |
| Mic and privacy | Chromium displayed a device permission prompt on explicit Mix microphone. With a virtual input and permission granted, mic peak was nonzero, monitoring off, recorder idle. Enabled attenuated monitoring, disabled it and disconnected. Physical feedback/acoustics untested. Manifest has no host permissions or external scripts. |
| UI and shortcuts | Switched all four themes in the Studio. Alt+Shift+F invoked the real popup. Bypass worked after assigning Alt+Shift+Y at chrome://extensions/shortcuts; a suggested shortcut is not a guaranteed binding. |
| Playback duration and resource sample | Three-minute capture remained live with nonzero output. During interactive testing and OfflineAudioContext renders, whole-browser process CPU averaged 38.8% of one core; summed RSS 1511 → 1612 MiB (includes shared pages counted multiple times). An earlier mixed 120 s sample gave 15.2% and 1885 → 1918 MiB. These are sandbox process measurements, not isolated DSP costs or proof of no leaks. Multi-hour stability and laptop battery impact remain unqualified. |

## Reproduce
Run npm test and serve tests/ as described in the installation guide. Install the unpacked source, play monitor.html and invoke the toolbar. Listen and compare the original, bypass, and −12 dB master. In the unpacked Studio DevTools console run:
```js
await (await import(chrome.runtime.getURL("tests/render.js"))).runRenderChecks()
```
The offline renders need neither a mic nor a playing tab. For lifecycle checks repeat the actions above, observing the toolbar badge, visible host status, returned playback rate, and the browser capture indicator. Export a short explicit take, then inspect with ffprobe or play locally. Test files are excluded from the consumer ZIP.

## Remaining release work
Real headphone listening, numeric end-to-end A/V drift and latency, multi-hour soak, hot-plugging hardware, physical mic feedback, protected players, production-site variance, Edge and macOS/Windows still need testing. No subjective quality, universal sync, true-peak or LUFS certification is claimed.
