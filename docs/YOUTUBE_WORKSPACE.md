<!-- coderabbit-ai-generated:v1 -->

# YouTube workspace: launcher and navigation audit

At e4bfaff the app had one launcher, a text-share receiver and a trusted Studio WebView. The YouTube tab directly selected the on-device converter on Android or the preview and local tools page in a desktop browser. The separate preview dialog opened a single video; it did not provide a browsable homepage.

## Using the two entries

- **TigerBeats Studio → YouTube → Downloader** opens the existing Android converter. In a regular web browser the same choice shows how to download your own uploads from YouTube Studio and offers local audio tools.
- **TigerBeats Studio → YouTube → YouTube**, or the separate **TigerBeats · YouTube** launcher, opens the official mobile YouTube site. The APK contains one Android package and two launcher activities with different task affinities. Android controls launcher placement and Recents; neither entry starts a service at install time.
- On a single video, choose **Options → Send video to Downloader**. This passes the canonical video URL, strips tracking parameters, and waits for the user to start the job. Use only media you own or have permission to download.
- **Options → Open in Yandex Browser** opens the current YouTube page in the installed stable Yandex app. If it is missing, the built-in page stays open. WebView and Yandex have separate browser sessions. Sign-in, recommendations, Premium and ads are controlled by YouTube.

## Trust and verification

The browsing activity has no Studio JavaScript bridge, no file/content access and no download interceptor. Its main-frame navigation allows HTTPS on the YouTube home, watch and consent hosts. Other destinations, including account sign-in, can be opened by continuing in Yandex. The native browser accepts no caller-provided launch URL.

Debug APK and instrumentation APK compiled with JDK 17, Gradle 8.4 and SDK 35. Seven JVM tests passed. Lint: zero errors, 25 warnings. The packaged manifest contained exactly two MAIN/LAUNCHER activities; debug APK verification passed signature scheme v2. Cloud Chromium exercised the menu and web tools at 390 × 844; tools/tests/youtube-menu-browser.js additionally checked Android UI wiring using a simulated bridge. The native device test is YouTubeLauncherTest. No Android device was attached; launcher placement, Recents, WebView video playback, sign-in, installed Yandex and live conversion were not runtime-tested.

Reproduce from the repository root: run the Gradle verification commands in BUILDING.md and python3 tools/check-secrets.py. Serve app/src/main/assets on localhost, open index.html and run tools/tests/youtube-menu-browser.js in that page. On an ARM64 device install the debug APK, run connectedDebugAndroidTest and test both launchers, Back, handoff, missing/installed Yandex and a permitted conversion. Keep the release-signing gates in SECURITY.md. Reverting the YouTube workspace commit on a test branch restores the previous navigation; no user-data migration is involved.