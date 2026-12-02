<!-- coderabbit-ai-generated:v1 -->

# Building TigerBeats Studio

Use JDK 17, Gradle 8.4 (the checkout includes wrapper configuration but no launcher), Android SDK platform 35 and build-tools 34.0.0. Set ANDROID_HOME or create an ignored local.properties pointing to your SDK. AGP 8.2.2 warns that it was tested only through compile SDK 34. The application ID, API floor 24 and version 94 are unchanged.

From the repository root:

    gradle clean :app:assembleDebug :app:testDebugUnitTest :app:lintDebug :app:assembleDebugAndroidTest
    gradle :app:connectedDebugAndroidTest
    python3 tools/check-secrets.py
    node tools/tests/encoder-regression.mjs

The codec check needs Node, Git history containing 2463ddd, and ffmpeg on PATH. The device command requires an attached device. Debug builds contain ARM64 native libraries. For UI-only testing serve app/src/main/assets over localhost. The generated Android CSP is in app/build/generated/studio-policy/studio-policy.txt; a plain HTTP server does not apply that policy.

### Release signing

Set TB_STORE_FILE, TB_KEY_ALIAS, TB_STORE_PASSWORD and TB_KEY_PASSWORD in the build environment or in ignored keystore.properties at the project root (same property names). Relative store paths resolve against the repository root. Environment values take precedence. Never pass passwords on a command line. Run gradle :app:assembleRelease, then apksigner verify on the resulting APK. Without signing configuration the build fails before release packaging.

For a manual CI build on main, protect the GitHub environment named release, require owner review, and configure its encrypted secrets TB_STORE_BASE64 plus the three alias/password values. The verification workflow decodes the private store to a temporary file, removes it on exit, and does not publish it or the APK. Owner setup and a CI signing run are pending.
