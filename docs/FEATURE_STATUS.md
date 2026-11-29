<!-- coderabbit-ai-generated:v1 -->

# TigerBeats FX feature status
| Area | Status |
|---|---|
| Live FX and local studio | Implemented, loaded unpacked and tested on desktop Chrome for Testing. Tab capture persists outside the popup; stop, navigation and host loss clean up. |
| DSP | Independent local pitch; source-controlled speed; EQ, dynamics, output protection, stereo, tone, reverb and echo. Synthetic signal checks cover core gain, pitch, width, bass, impulse tail and ceiling. Not a mastering or binaural reference. |
| Library and preferences | 15 factory sounds plus named user presets, section bypass, A/B, four themes and explicit-start site profiles. No backend dependency. |
| Recorder | Local Opus/WebM, pause/resume and export. Explicit mic mix/monitor tested with a virtual source. No video recording. |
| Compatibility gates | Multi-hour soak, production-site coverage, physical devices, other OSes, current stable Chrome and Edge remain open. Android source and Pages deployment were not changed or runtime-tested. |

See the [detailed evidence and limits](../desktop-extension/docs/TESTING.md), [architecture](EXTENSION_ARCHITECTURE.md) and [roadmap](../desktop-extension/docs/ROADMAP.md).
