import unittest
from pathlib import Path

from build_course import attach_anatomy


class TestAnatomy(unittest.TestCase):
    def setUp(self):
        self.page = {"title": "전구", "paragraphs": ["비트", "바이트"],
                     "illustrations": [{"src": "/assets/lamp.svg"}]}
        self.spec = {"page": "전구", "device": "bits", "initial": 178,
                     "after_paragraph": 1, "replaces": ["lamp.svg"]}

    def apply(self, *specs):
        attach_anatomy([self.page], {"anatomy": list(specs)}, Path("lesson.md"))

    def test_preserve_original_and_omit_empty(self):
        self.apply()
        self.assertNotIn("anatomy", self.page)
        self.apply(self.spec)
        self.assertEqual(self.page["anatomy"][0]["initial"], 178)
        self.assertEqual(self.page["illustrations"][0]["src"], "/assets/lamp.svg")

    def test_exercise_html_stays_intact(self):
        html = '<figure><img src="/a/lamp.svg"></figure><p>비트</p><p>바이트</p>'
        self.page = {"title": "전구", "html": html, "paragraphs": []}
        self.apply(self.spec)
        self.assertEqual(self.page["html"], html)
        self.assertEqual(self.page["anatomy"][0]["after_paragraph"], 1)

    def test_reject_broken_annotation(self):
        for overrides in ({"device": "../code"}, {"page": "unknown"}, {"after_paragraph": 2},
                          {"after_paragraph": False}, {"initial": -1}, {"initial": 256},
                          {"replaces": ["other.svg"]}, {"script": "anything"}):
            with self.subTest(overrides=overrides), self.assertRaises(ValueError):
                self.apply({**self.spec, **overrides})
        with self.assertRaises(ValueError):
            self.apply(self.spec, self.spec)


if __name__ == "__main__":
    unittest.main()
