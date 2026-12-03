<!-- coderabbit-ai-generated:v1 -->

# TigerBeats FX · ARMaco MG Edition
A desktop tab effects console for TigerBeats Studio, powered by the MG Legendarious Engine. All audio processing happens on your device.

## Install and play
1. Use desktop Chrome 116 or newer. Extract the ZIP to a permanent folder, or use this source directory directly.
2. Open chrome://extensions, turn on **Developer mode**, select **Load unpacked** and select the directory containing manifest.json. Pin TigerBeats FX.
3. Start audio on an HTTP(S) page. Click the toolbar icon, then **Start FX**. The FX badge identifies a live session. The original page remains the transport.
4. Pick a sound, adjust the five quick controls or open **Full studio**. Switching tabs keeps processing the named source. Stop before targeting a different tab. Bypass keeps capture active; Stop releases it.
5. In Studio, select any of 15 factory sounds. **Save as copy** creates a named Custom User Preset. Rename/delete affect custom entries. **Store A**, edit the sound, then **Swap A/B**. Restore factory sound resets the selected factory sound (or Original for a custom entry).
6. Save a profile while its site is captured. Enable automatic profile application to use that sound on your next explicit start. Preferences and custom sounds are local to this extension installation.

## Recording and privacy
**Start FX does not record.** In Studio select Record, Pause/Resume, then Finish take. Download the WebM/Opus take, or right-click its link and use Save link as. Chrome’s download preferences control the default location. Discard releases the in-memory take. Stopping capture finishes an active take. Download before restarting the browser, disabling or updating the extension. Recording stops at approximately 64 MiB. One unsaved take at a time.

Mix microphone prompts for device access. Mic goes to the recording bus; monitoring is off by default, attenuated when enabled. Use headphones. Disconnect it or stop FX to release it. There is no screen capture, telemetry, server upload, external script, cookie access or media download service.

| Manifest permission | Purpose |
|---|---|
| activeTab | Temporary access to the tab where you invoked the toolbar. |
| tabCapture | Capture audio from the explicitly selected source. |
| offscreen | Keep the stream, graph and optional recorder alive after the popup closes. |
| scripting | Set playbackRate and preservesPitch on playing top-level audio/video for speed changes; restore on bypass/stop when still owned. |
| storage | Store parameters, custom presets, themes and site preferences locally. |

Suggested shortcuts are Alt+Shift+F (toolbar) and Alt+Shift+Y (bypass active session). Check chrome://extensions/shortcuts: Chromium can leave shortcuts unassigned or retain older assignments.

## Build, test and package
No build step, external runtime library, network service or npm install is required. From this directory run:
```sh
npm test
node scripts/schema.mjs | diff - presets/v1.schema.json
python3 -m http.server 8193 --directory tests
```
Open http://localhost:8193/monitor.html for a known stereo source. After verifying unpacked loading and capture, run `python3 scripts/package.py /path/to/TigerBeats-FX.zip`. The archive contains the runtime source, docs, schema and repository license. Load the extracted directory, not the ZIP itself.

See [DSP and limitations](docs/DSP.md), [testing evidence](docs/TESTING.md), [roadmap](docs/ROADMAP.md) and, in the repository, [architecture](../docs/EXTENSION_ARCHITECTURE.md) and [audit](../docs/REPOSITORY_AUDIT.md).
