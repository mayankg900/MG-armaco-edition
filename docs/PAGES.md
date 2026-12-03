<!-- coderabbit-ai-generated:v1 -->

# Publishing TigerBeats Pages

The public site entry is `index.html`; it redirects to `tigerbeats-studio-pro.html`, whose Open DAW button opens `app/src/main/assets/index.html`. The site and Android app remain separate entry points.

## Publish

1. Merge the reviewed task branch into `main`. The changes on a task branch alone do not publish the main site.
2. In the repository **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source.
3. Open **Actions → Deploy TigerBeats Pages** and inspect the run for `main`. If needed, use **Run workflow** on `main`.
4. Once the deployment succeeds, open [TigerBeats Studio](https://mayankg900.github.io/MG-armaco-edition/). Check the logo, Open DAW button and Sound Lab. If the site is still 404, check the Pages settings and deployment run; this task cannot change the repository settings.

## Build a local preview

From the repository root, run:

```sh
python3 -m unittest discover -s tools/tests -p 'test_pages_build.py'
python3 tools/build-pages.py _site
python3 -m http.server 8202 --directory _site
```

Open `http://localhost:8202/`. The build intentionally refuses an existing output directory to avoid mixing old files into an artifact. Remove only an old generated `_site` directory or choose a fresh destination.

The Pages artifact is an explicit allowlist: the landing page, DAW assets and logo. It excludes the Gradle project, local IDE state, credentials and repository history. Previously reachable raw source or documentation URLs under Pages are not part of this artifact; use the GitHub repository for those files. When adding a new website asset, add its path to `tools/build-pages.py` and verify it in Preview.

## Security and release status

The previously exposed signing credentials require owner rotation. Preserve the existing app-signing key until update continuity is understood. The Android debug build is not a production release; see [security guidance](../SECURITY.md) and [test report](../TEST_REPORT.md).
