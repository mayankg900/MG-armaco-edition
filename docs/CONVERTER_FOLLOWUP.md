<!-- coderabbit-ai-generated:v1 -->

# TigerBeats converter follow-up — 3 December 2026

## Changes

- Reject YouTube links containing a playlist `list` parameter, including encoded names and shortened URLs, in the native validator. Previously the converter discarded that parameter and accepted the video; this deliberate change follows the new single-video rule. The converter displays an input error instead of submitting such links.
- Make converter validation errors visible even before a job starts.
- Keep every video format fallback within the selected maximum resolution. If the site cannot supply one, the job fails instead of silently choosing an unrestricted stream. The existing unspecified-resolution path remains available.
- On Android 10 and newer, consider a Downloads save complete only when MediaStore confirms its pending item was published. Failure or cancellation while writing retains the existing incomplete-item cleanup.
- Added tests for resolution alternatives, URL validation and browser-to-native submission. Existing audio codec and DSP code were not changed.

## Verification

Repository base `c2dc6bb0c9658612eaa6d8d636b6a6c2de966f6b`, Android app version 94 / 9.4.0-Liquid3D, Java 17, Gradle 8.4, Android SDK 35, build-tools 34.0.0. From the repository root:

    ANDROID_HOME="$HOME/runtime/android/sdk" mise exec java@17 gradle@8.4 -- gradle --max-workers=2 :app:assembleDebug :app:testDebugUnitTest :app:lintDebug :app:assembleDebugAndroidTest
    python3 tools/check-secrets.py
    git diff --check

All commands passed. Ten JVM tests passed; lint reported zero errors and 25 warnings. Cloud Chromium checked the converter using a simulated Android bridge and reran the YouTube workspace navigation fixture. An initial direct JavaScript invocation failed because that function is not exposed globally; the fixture exercises the actual button and passed. The debug APK passed APK signature scheme v2 verification. Size: 40,770,887 bytes; SHA-256: `37ab176eda36302cd18ed46f84ffd5da845107c94df8b650fe35322ab8f42d3c`. This is a debug build, signed for testing; it may not update an installation signed with a different key.

No Android device was attached and hardware acceleration was unavailable. The instrumentation APK compiled but was not run. Actual MediaStore publication, cancellation, FFmpeg operation, YouTube extraction, and ad behavior were not tested in this turn. No new audio fidelity or performance measurements were made; prior DSP checks remain separate.

## Requested guide: remaining work

- PO-token collection, client switching and automatic yt-dlp updates are not implemented. The previous security contract in `SECURITY.md` keeps the wrapper pinned and does not collect tokens or update the extractor on provider errors. The guide's suggested unencrypted preferences and automatic updater need a verified secure credential lifecycle, consent and compatible Android runtime. The 0.17.2 updater downloads a release asset without a checksum verification step in the inspected source. Upstream notes that many tokens are video-bound and expire, and current EJS requires a supported JavaScript runtime. These items need a separately qualified design and Android test before deployment.
- The app still uses the pinned `youtubedl-android` 0.17.2 library and its FFmpeg module, rather than the requested FFmpegKit flow. Re-encoding video at the guide's fixed settings could reduce quality relative to the existing remux; no equivalence measurements are available. It also does not yet provide FFmpegKit statistics, a user-selected SAF output tree, or the requested 20-item history limit; existing history is preserved.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:bc40e73e871cf20de7867f39912ef3800030708c49d0dbfacc60ea6ce243b62e -->

- Previously exposed signing credentials still require owner rotation. Preserve the current app-signing key until update continuity is understood. Do not publish a production release until device tests and dependency/license qualification are completed.
- A temporary sandbox task capability appeared in diagnostic tool output during this turn. Treat that capability as exposed; it is not included in the repository or APK.

<!-- /coderabbit-ai-generated:v1 -->

References: [yt-dlp EJS setup](https://github.com/yt-dlp/yt-dlp/wiki/EJS), [yt-dlp PO Token guide](https://github.com/yt-dlp/yt-dlp/wiki/PO-Token-Guide), [0.17.2 updater source](https://github.com/junkfood02/youtubedl-android/blob/0.17.2/library/src/main/java/com/yausername/youtubedl_android/YoutubeDLUpdater.kt).

Rollback: revert the converter follow-up commit on a test branch. No project or conversion-history migration was performed.
