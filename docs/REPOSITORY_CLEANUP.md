<!-- coderabbit-ai-generated:v1 -->

# TigerBeats repository and Pages cleanup

## Changes

- Incorporated `main` at `ce44c8b` into the task branch while retaining the Android and TigerBeats FX work.
- Added the prepared root `index.html` so the site opens the existing TigerBeats landing page. The landing page and its design remain intact. The page links to the DAW in `app/src/main/assets/`.
- Replaced the Jekyll Pages build with a static build that includes only the landing page, DAW assets and logo. Raw source and documentation URLs previously published through Pages will no longer be part of the site artifact; they remain available in the GitHub repository. Packaging tests reject stale output and check that build configuration, IDE state and local credentials are excluded.
- Restored the official Gradle 8.4 wrapper with the official distribution SHA-256. Updated README and build instructions to use it and removed the inaccurate automatic-updater and build-status claims.
- Added CI for the Pages packaging test, desktop extension tests, Android debug assembly, unit tests, lint and instrumentation APK compilation. CI offers a debug APK artifact for testing; it has not yet run on GitHub.
- Removed `.idea/caches/deviceStreaming.xml`, `.idea/deploymentTargetSelector.xml` and `.idea/appInsightsSettings.xml` from Git. They are ignored and their local copies were preserved. The rest of the Android project settings and features remain.

## Website publication

The public Pages URL returned HTTP 404 on 3 December 2026. The sandbox can push only its task branch and cannot change GitHub Pages settings or `main`. To publish, review and merge the task branch into `main`, select **Settings → Pages → GitHub Actions**, then inspect the **Deploy TigerBeats Pages** run. See [Pages setup](PAGES.md). The actual GitHub deployment has not been tested.

## Branch audit

The following ancestry checks were made against `origin/main` at `ce44c8b`:

| Branch | Relationship | Guidance |
| --- | --- | --- |
| `Site-github` | Same commit as main | Candidate for owner review after checking external uses. |
| `master` | Merged into main | Candidate for owner review after checking integrations. |
| `coderabbit/improve-immersive-audio-playback/79652cb5` | Not an ancestor of main | Retain until its unique changes are reviewed. |
| `fix/cross-platform-video-downloads` | Not an ancestor of main | Retain until its unique changes and any old Pages use are reviewed. |
| `coderabbit/build-tigerbeats-browser-extension/4a1a3484` | Task branch | Review and merge before considering cleanup. |

No remote branch was deleted because the sandbox only permits pushes to the assigned task branch.

## Verification

- `python3 -m unittest discover -s tools/tests -p 'test_pages_build.py'`: two tests passed.
- `npm test` and `node scripts/schema.mjs | diff - presets/v1.schema.json` in `desktop-extension/`: six tests and schema check passed.
- `./gradlew :app:assembleDebug :app:testDebugUnitTest :app:lintDebug :app:assembleDebugAndroidTest` with JDK 17 and SDK 35: passed; ten JVM tests passed. The instrumentation APK compiled, but no Android device was attached.
- The wrapper JAR matched the official Gradle 8.4 SHA-256; the wrapper downloaded the Gradle distribution using the configured SHA-256. Sandbox Java required its existing proxy CA in a temporary trust store.
- Cloud Chromium previewed the built Pages artifact. Root redirect retained query/hash, logo loaded, Open DAW navigated to the DAW, the landing page was usable at 320 px and the sequencer started and stopped. This is local preview, not a GitHub deployment.
- Current tracked-file secret scan passed. The history scan still reports historical signing credentials in `app/build.gradle` and historical machine-specific `local.properties`. Rotate exposed credentials and preserve signing-key continuity; merging does not erase history. No history rewrite was performed.

Android device playback, conversion, permissions and release signing remain unverified. PO-token handling, automatic extractor updates and FFmpegKit are still outstanding, as described in [the converter follow-up](CONVERTER_FOLLOWUP.md).
