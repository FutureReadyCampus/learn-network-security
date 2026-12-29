"""Validate the command as copied from the rendered student page."""
import ast
import html
import re
import shlex
import unittest
from pathlib import Path

from build_course import markdown_pages

ROOT = Path(__file__).resolve().parents[1] / 'exercises/lab/1/unit'


class CopyCommands(unittest.TestCase):
    def test_multi_line_payloads_survive_shell_tokenization(self):
        for unit, lesson, expected in [
            ('01', '04', '준비 완료'), ('02', '02', '이전 파일 정상'),
            ('02', '05', '준비 완료'), ('02', '08', '앞 파일 정상'),
        ]:
            with self.subTest(unit=unit, lesson=lesson):
                pages = markdown_pages(ROOT / unit / 'lesson' / lesson / 'lesson.md')
                blocks = re.findall(r'<pre[^>]*><code[^>]*>(.*?)</code></pre>',
                                    '\n'.join(p['html'] for p in pages), re.S)
                commands = [html.unescape(re.sub('<[^>]+>', '', b)) for b in blocks]
                payloads = [s[s.index('python -c "'):] for s in commands if 'python -c "' in s]
                self.assertEqual(len(payloads), 1)
                command, flag, script = shlex.split(payloads[0])
                self.assertEqual((command, flag), ('python', '-c'))
                self.assertIn(expected, script)
                self.assertGreater(len(script.strip().splitlines()), 1)
                self.assertTrue(all(len(line) <= 100 for line in script.splitlines()))
                self.assertTrue(any(isinstance(node, (ast.ImportFrom, ast.Import))
                                    for node in ast.parse(script).body))


if __name__ == '__main__':
    unittest.main()
