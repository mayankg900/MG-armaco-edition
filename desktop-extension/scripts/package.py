"""Package an unpacked, browser-tested source tree. No dependencies."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import sys
root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / "manifest.json").read_text())
for entry in [manifest["action"]["default_popup"], manifest["background"]["service_worker"], manifest["options_page"]]:
    assert (root / entry).is_file(), entry
with ZipFile(sys.argv[1], "w", ZIP_DEFLATED) as archive:
    for folder in ("background", "offscreen", "audio", "dsp", "popup", "studio", "presets", "assets", "docs"):
        for item in sorted((root / folder).rglob("*")):
            if item.is_file():
                archive.write(item, item.relative_to(root))
    for name in ["manifest.json", "README.md"]:
        archive.write(root / name, name)
    archive.write(root.parent / "LICENSE", "LICENSE")
