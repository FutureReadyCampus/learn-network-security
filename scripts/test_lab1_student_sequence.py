"""Check actual navigation order rather than sorted legacy directories."""
import unittest
from pathlib import Path

import yaml

from build_course import markdown_pages

ROOT = Path(__file__).resolve().parents[1] / 'exercises/lab/1/unit'


def frontmatter(path):
    return yaml.safe_load(path.read_text(encoding='utf-8').split('---')[1])


class StudentSequence(unittest.TestCase):
    def test_publish_before_extensions_and_no_legacy_steps(self):
        for unit, practice_count, extension_count in [('01', 3, 5), ('02', 2, 3)]:
            with self.subTest(unit=unit):
                folder = ROOT / unit
                lessons = frontmatter(folder / 'unit.md')['lessons']
                paths = [folder / row['path'] for row in lessons]
                titles = [frontmatter(p)['title'] for p in paths]
                self.assertEqual(len(set(paths)), len(paths))
                self.assertTrue({'정답', '이전 기록 안내', '이전 글쓰기 안내', '이번 Unit 마무리'}.isdisjoint(titles))
                self.assertEqual(titles.count('고민하고 공유하기'), 1)
                pivot = titles.index('고민하고 공유하기')
                self.assertEqual(sum(t.startswith('실습 ') for t in titles), practice_count)
                self.assertEqual(len(titles[pivot + 1:]), extension_count)
                self.assertTrue(all(t.startswith('응용 ') for t in titles[pivot + 1:]))
                self.assertFalse(any(t.startswith('응용 ') for t in titles[:pivot]))
                for title, path in zip(titles, paths):
                    if title.startswith(('실습 ', '응용 ')):
                        body = ''.join(p['html'] for p in markdown_pages(path))
                        self.assertEqual(body.count('<details class="exercise-answer">'), 1, title)


if __name__ == '__main__':
    unittest.main()
