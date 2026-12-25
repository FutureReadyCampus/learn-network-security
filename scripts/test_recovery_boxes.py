"""Validate copyable recovery code against the current three five-unit labs."""
import ast
import html
import json
import re
import unittest
from pathlib import Path

from build_course import markdown_pages

ROOT = Path(__file__).resolve().parents[1] / 'exercises/lab'


def blocks(lab, unit, lesson):
    path = ROOT / str(lab) / 'unit' / unit / 'lesson' / lesson / 'lesson.md'
    text = '\n'.join(page['html'] for page in markdown_pages(path))
    for code in re.findall(r'<pre[^>]*><code[^>]*>(.*?)</code></pre>', text, re.S):
        yield html.unescape(re.sub(r'<[^>]+>', '', code))


class RecoveryFiles(unittest.TestCase):
    def test_one_copyable_exception_list(self):
        candidates = [json.loads(c) for c in blocks(1, '01', '04') if c.strip().startswith('[')]
        self.assertEqual(len(candidates), 1)
        self.assertEqual([item['id'] for item in candidates[0]], [1, 2, 3, 4, 5])

    def test_helpers_available_without_an_external_archive(self):
        for lab, unit, lesson, names in [
            (2, '03', '01', {'check_permission'}),
            (2, '04', '02', {'load_events', 'pick_server_failures', 'judge_failure'}),
            (2, '05', '01', {'call_llm', 'read_api_key', 'find_env'}),
            (3, '03', '04', {'notify'}),
            (3, '03', '07', {'alert'}),
            (3, '04', '01', {'load_json', 'save_json'}),
            (3, '05', '01', {'load_json', 'save_json', 'match_playbooks'}),
            (3, '05', '01', {'decide_gate'}),
        ]:
            with self.subTest(lab=lab, unit=unit, lesson=lesson, functions=names):
                found = []
                for code in blocks(lab, unit, lesson):
                    if any('def ' + name + '(' in code for name in names):
                        found.append({node.name for node in ast.parse(code).body
                                      if isinstance(node, ast.FunctionDef)})
                self.assertTrue(any(names <= functions for functions in found), found)


if __name__ == '__main__':
    unittest.main()
