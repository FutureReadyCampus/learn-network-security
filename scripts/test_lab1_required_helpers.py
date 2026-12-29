"""Check that the core grant helper works before any elective exercises."""
import ast
import re
import unittest
from pathlib import Path

from build_course import markdown_pages

ROOT = Path(__file__).resolve().parents[1] / 'exercises/lab/1/unit'


class RequiredHelpers(unittest.TestCase):
    def test_file_roles_on_intro_page(self):
        for path, names in [
            ('01/lesson/04', ('config/exceptions.json', 'find_exception', 'load_json')),
            ('02/lesson/05', ('req_grant.py', 'check_permission', 'EXCEPTIONS', 'granted')),
        ]:
            intro = markdown_pages(ROOT / path / 'lesson.md')[0]['html']
            self.assertIn('복사', intro)
            self.assertIn('access_control', intro)
            for name in names:
                self.assertIn(name, intro)

    def test_grant_requires_approval_and_cannot_run_twice(self):
        source = (ROOT / '02/lesson/05/lesson.md').read_text(encoding='utf-8')
        code, = [block for block in re.findall(r'```python\n(.*?)\n```', source, re.S)
                 if 'def grant_request(' in block]
        tree = ast.parse(code)
        modules = {node.module for node in tree.body if isinstance(node, ast.ImportFrom)}
        self.assertEqual(modules, {'rbac', 'exception_policy'})
        # Run only the learner helper with the two prerequisite modules stubbed.
        functions = [node for node in tree.body if isinstance(node, ast.FunctionDef)]
        self.assertEqual([node.name for node in functions], ['grant_request'])
        exceptions = []
        scope = {'EXCEPTIONS': exceptions, 'check_permission': lambda *_: (False, '권한 없음')}
        exec(compile(ast.Module(body=functions, type_ignores=[]), 'req_grant.py', 'exec'), scope)
        grant = scope['grant_request']
        request = dict(status='reviewing', user='demo', resource='TEST', action='READ',
                       permission='TEST:READ', until='2027-01-01 12:00', reason='test')
        self.assertFalse(grant(request)[0])
        self.assertEqual(exceptions, [])
        request['status'] = 'approved'
        self.assertTrue(grant(request)[0])
        self.assertEqual(request['status'], 'granted')
        self.assertFalse(grant(request)[0])
        self.assertEqual(len(exceptions), 1)
        self.assertEqual(exceptions[0]['id'], request['exception_id'])


if __name__ == '__main__':
    unittest.main()
