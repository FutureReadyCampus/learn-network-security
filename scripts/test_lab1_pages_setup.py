"""Check that both Unit 2 entry points land on the actual Pages setup."""
import re
import unittest
from pathlib import Path

from build_course import markdown_pages

ROOT = Path(__file__).resolve().parents[1] / 'exercises/lab/1/unit'


class PagesSetup(unittest.TestCase):
    def test_follow_setup_from_unit_two(self):
        path = ROOT / '01/lesson/01/lesson.md'
        pages = markdown_pages(path)
        for lesson in ['01', '02']:
            origin = markdown_pages(ROOT / '02/lesson' / lesson / 'lesson.md')
            text = ''.join(p['html'] for p in origin)
            match = re.search(r'/exercises/lab/1/unit/1/lesson/1/page/(\d+)', text)
            self.assertIsNotNone(match)
            number = int(match.group(1))
            self.assertGreater(number, 0)
            self.assertIn('자기소개', pages[number - 1]['title'])
            self.assertIn('GitHub Pages', pages[number - 1]['html'])
            guide = ''.join(p['html'] for p in pages[number - 1:])
            for prompt in ['Jekyll', 'Deploy from a branch', '/ (root)', 'Actions', '404']:
                self.assertIn(prompt, guide)
            image = 'assets/github-pages-branch.png'
            self.assertIn(image, guide)
            self.assertTrue((path.parent / image).read_bytes().startswith(b'\x89PNG\r\n\x1a\n'))


if __name__ == '__main__':
    unittest.main()
