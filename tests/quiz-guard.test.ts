import test from "node:test";
import assert from "node:assert/strict";
import { shouldGuardQuizExit } from "../lib/quiz-guard";

test("running quiz with no answered questions exits without a guard", () => {
  assert.equal(shouldGuardQuizExit("running", 0), false);
});

test("running quiz with answered questions needs a guard", () => {
  assert.equal(shouldGuardQuizExit("running", 1), true);
  assert.equal(shouldGuardQuizExit("running", 7), true);
});

test("done quiz with a saved result needs a guard", () => {
  assert.equal(shouldGuardQuizExit("done", 3), true);
});

test("idle quiz never needs a guard", () => {
  assert.equal(shouldGuardQuizExit("idle", 0), false);
  assert.equal(shouldGuardQuizExit("idle", 5), false);
});
