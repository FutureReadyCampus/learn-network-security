"""Keep blog guidance tied to actual core exercise evidence."""
import unittest
from pathlib import Path

from build_course import markdown_pages

ROOT = Path(__file__).resolve().parents[1] / 'exercises/lab/1/unit'


class BlogEvidence(unittest.TestCase):
    def test_hints_match_exercise_and_publish_checks_come_first(self):
        for unit, source, post, tokens in [
            ('01', '03', '15', ('seoyeon', '영업', '정산')),
            ('02', '04', '13', ('approved', 'rejected', 'status')),
        ]:
            with self.subTest(unit=unit):
                lessons = ROOT / unit / 'lesson'
                practice = (lessons / source / 'lesson.md').read_text(encoding='utf-8')
                pages = markdown_pages(lessons / post / 'lesson.md')
                hint = pages[1]['html'].split('근거를 찾는 힌트')[-1]
                for token in tokens:
                    self.assertIn(token, hint)
                    self.assertIn(token, practice)
                self.assertIn('AI', pages[3]['html'])
                publish = pages[-1]['html']
                self.assertLess(publish.index('python check_publish.py'), publish.index('git add'))
                self.assertLess(publish.index('git add'), publish.index('git push'))
                self.assertIn('_posts/', publish)


if __name__ == '__main__':
    unittest.main()
