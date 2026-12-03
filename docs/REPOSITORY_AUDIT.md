<!-- coderabbit-ai-generated:v1 -->

# TigerBeats repository audit
Baseline: 2463ddd9c26b07e65217cc1ad9dc58e786159441. Static source inspection; no Android device or sound-quality verification.

| Area | Evidence and decision |
|---|---|
| Native | Single Gradle :app, AGP 8.2.2, Java 17, SDK 24–35. MainActivity hosts a WebView. ArmacoPlaybackService owns MediaPlayer; AudioPreviewDialogActivity opens shared audio, widget provider controls playback. ListeningEffects maps six profiles onto Android Equalizer bands using log-frequency interpolation and optional PresetReverb. Device availability varies. |
| DAW | app/src/main/assets/index.html embeds JS, HTML and styling: frequency-band stem approximations, biquads, waveshaper, compressor, damping, playback controls, vinyl UI. studio-liquid.css supplies theme rims. Native and WebView profiles overlap but use different engines. README claims about precision, frame rate and peak protection are not measurement results. |
| Other paths | ConversionService and ConverterActivity serve conversion; CorsRangeWebViewInterceptor and youtube-browser.js/css serve Android browsing. Root tigerbeats-studio-pro.html has its own synthesized instrument routines. None are required for tab FX. |
| Licensing | Root GPL v3. AndroidX, Material, youtubedl-android/FFmpeg and bundled Tailwind and LAME assets remain Android-side. Desktop uses browser APIs and original source; no vendor binaries or Android signing configuration copied. |
| Pages | [Pages API](https://api.github.com/repos/mayankg900/MG-armaco-edition/pages) reports legacy publishing from fix/cross-platform-video-downloads, root; deployed branch contains index.html, mp3-download.html and tigerbeats-studio-pro.html. Main checkout differs. |
| Related projects | [Owner repository listing](https://api.github.com/users/mayankg900/repos) returned MG-armaco-edition, mg-logo-studio, nekopack and TECHNOBOT. No separate public TigerBeats DSP library established. [Chrome's tab capture sample](https://github.com/GoogleChrome/chrome-extensions-samples/tree/main/functional-samples/sample.tabcapture-recorder) is a relevant API reference; recording is explicit in this design. |

No existing application files need edits. Android Gradle contains inline signing configuration; review credential handling separately.
