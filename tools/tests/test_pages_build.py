import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / 'tools/build-pages.py'


class PagesBuildTest(unittest.TestCase):
    def test_only_public_site_files_are_packaged(self):
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / 'site'
            subprocess.run([sys.executable, str(SCRIPT), str(target)], check=True, capture_output=True)
            for name in ('index.html', 'tigerbeats-studio-pro.html',
                         'app/src/main/assets/index.html', 'app/src/main/assets/export-worker.js',
                         'app/src/main/assets/vendor/mp4-muxer.js',
                         'app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png', '.nojekyll'):
                self.assertTrue((target / name).is_file(), name)
            for name in ('.git', '.idea', 'local.properties', 'keystore.properties',
                         'app/build.gradle', 'app/src/main/java', 'README.md'):
                self.assertFalse((target / name).exists(), name)

    def test_existing_output_is_not_overwritten(self):
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / 'site'
            target.mkdir()
            marker = target / 'keep.txt'
            marker.write_text('keep', encoding='utf-8')
            result = subprocess.run([sys.executable, str(SCRIPT), str(target)], capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(marker.read_text(encoding='utf-8'), 'keep')


if __name__ == '__main__':
    unittest.main()
