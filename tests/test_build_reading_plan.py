import importlib.util
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_SPEC = importlib.util.spec_from_file_location(
    "build_reading_plan", ROOT / "scripts" / "build_reading_plan.py"
)
assert _SPEC and _SPEC.loader
m = importlib.util.module_from_spec(_SPEC)
_SPEC.loader.exec_module(m)


class BuildReadingPlanTests(unittest.TestCase):
    def test_committed_reading_plan_matches_generator(self):
        committed = json.loads(
            (ROOT / "content" / "reading-plan.json").read_text(encoding="utf-8")
        )
        self.assertEqual(committed, m.build())

    def test_extras_never_overlap_task_chapters(self):
        books = {
            b["slug"]: b
            for b in json.loads((ROOT / "content" / "books.json").read_text(encoding="utf-8"))
        }
        core, _ = m.load_core()
        plan = m.build()
        scheduled: dict[str, list[str]] = {}
        for entries in plan["weeks"].values():
            for entry in entries:
                scheduled.setdefault(entry["slug"], []).extend(entry["chapters"])
        for slug in m.TARGET_BOOKS:
            assigned = set(core.get(slug, {}))
            extra = scheduled.get(slug, [])
            self.assertEqual(len(extra), len(set(extra)), slug)
            self.assertFalse(assigned & set(extra), slug)
            chapters = {str(c["number"]) for c in books[slug]["chapters"]}
            self.assertEqual(assigned | set(extra), chapters, slug)


if __name__ == "__main__":
    unittest.main()
