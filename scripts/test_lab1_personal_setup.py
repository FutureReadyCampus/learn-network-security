"""Exercise workspace setup stays local to the learner's own computer."""
import html
import re
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

import yaml

from build_course import markdown_pages

ROOT = Path(__file__).resolve().parents[1] / 'exercises/lab/1/unit'


class PersonalWorkspace(unittest.TestCase):
    def test_active_instructions_and_diagrams(self):
        forbidden = re.compile(r'도커|\bdocker\b|공용\s*(?:PC|컴퓨터)|이전\s*사용자', re.I)
        for unit in ['01', '02']:
            folder = ROOT / unit
            config = yaml.safe_load((folder / 'unit.md').read_text(encoding='utf-8').split('---')[1])
            for lesson in config['lessons']:
                path = folder / lesson['path']
                with self.subTest(lesson=path):
                    for page in markdown_pages(path):
                        text = html.unescape(re.sub(r'<[^>]+>', '', page['html']))
                        self.assertNotRegex(text, forbidden)
                        self.assertNotRegex(str(page.get('checklist', '')), forbidden)
                    for svg in (path.parent / 'assets').glob('*.svg'):
                        self.assertNotRegex(' '.join(ET.parse(svg).getroot().itertext()), forbidden)

    def test_existing_workspace_entry(self):
        page = markdown_pages(ROOT / '02/lesson/01/lesson.md')[0]
        for word in ['내 컴퓨터', 'network-study-notes', 'cd access_control', 'pwd']:
            self.assertIn(word, page['html'])


if __name__ == '__main__':
    unittest.main()
