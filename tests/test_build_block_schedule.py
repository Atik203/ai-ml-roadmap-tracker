import contextlib
import copy
import importlib.util
import io
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_SPEC = importlib.util.spec_from_file_location(
    "build_block_schedule", ROOT / "scripts" / "build_block_schedule.py"
)
assert _SPEC and _SPEC.loader
m = importlib.util.module_from_spec(_SPEC)
_SPEC.loader.exec_module(m)


class BuildBlockScheduleTests(unittest.TestCase):
    def test_solve_week_rejects_unsupported_skill_to_skill_prerequisite(self):
        week = copy.deepcopy(m.load_weeks()[0])
        tasks = sorted(week["tasks"], key=lambda t: (t["day"], t.get("order", 0)))
        skills = [t for t in tasks if t["type"] in ("dsa", "ielts")]
        earlier, later = skills[0], skills[-1]
        later["prerequisites"] = list(later.get("prerequisites") or [])
        if earlier["id"] not in later["prerequisites"]:
            later["prerequisites"].append(earlier["id"])
        with self.assertRaises(ValueError) as ctx:
            m.solve_week(week)
        self.assertIn("unsupported prerequisite", str(ctx.exception).lower())

    def test_main_check_reports_malformed_committed_json_without_traceback(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            tmp = Path(tmpdir) / "block-schedule.json"
            tmp.write_text("{not valid json", encoding="utf-8")
            old = m.SCHEDULE_PATHS[5]
            m.SCHEDULE_PATHS[5] = tmp
            try:
                err = io.StringIO()
                with contextlib.redirect_stderr(err):
                    rc = m.main(["--check"])
            finally:
                m.SCHEDULE_PATHS[5] = old
            self.assertEqual(rc, 1)
            self.assertIn("ERROR:", err.getvalue())
            self.assertNotIn("Traceback", err.getvalue())


if __name__ == "__main__":
    unittest.main()
