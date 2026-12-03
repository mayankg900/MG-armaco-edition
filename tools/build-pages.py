#!/usr/bin/env python3
"""Build the public Pages artifact from an explicit set of website files."""
from pathlib import Path
import argparse
import shutil

ROOT = Path(__file__).resolve().parent.parent
FILES = (
    "index.html",
    "tigerbeats-studio-pro.html",
    "app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png",
    "app/src/main/assets/index.html",
    "app/src/main/assets/export-compressed.js",
    "app/src/main/assets/export-worker.js",
    "app/src/main/assets/lame.all.js",
    "app/src/main/assets/pcm-codecs.js",
    "app/src/main/assets/studio-liquid.css",
    "app/src/main/assets/tailwindcss.js",
    "app/src/main/assets/vendor/LICENSE",
    "app/src/main/assets/vendor/mp4-muxer.js",
    "app/src/main/assets/verification.js",
    "app/src/main/assets/verify-worker.js",
    "app/src/main/assets/youtube-browser.css",
    "app/src/main/assets/youtube-browser.js",
)


def build(destination: Path) -> None:
    # Refuse an existing directory: stale files must never enter a new artifact.
    if destination.exists():
        raise FileExistsError(f"Output already exists: {destination}")
    missing = [name for name in FILES if not (ROOT / name).is_file()]
    if missing:
        raise FileNotFoundError("Required Pages files missing: " + ", ".join(missing))
    destination.mkdir(parents=True)
    for name in FILES:
        target = destination / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / name, target)
    (destination / ".nojekyll").touch()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="New output directory, for example _site")
    args = parser.parse_args()
    build(args.destination)
    print(f"Built Pages artifact: {len(FILES)} files plus .nojekyll")


if __name__ == "__main__":
    main()
