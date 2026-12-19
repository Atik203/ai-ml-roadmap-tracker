export type QuizMode = "idle" | "running" | "done";

/**
 * Whether leaving a quiz needs a confirmation. Only an attempt that could lose
 * work is guarded: a running attempt with at least one answered question, or a
 * finished attempt whose result was just saved. Idle never needs a guard.
 * Pure and stateless — no persisted "discarded" flag is involved.
 */
export function shouldGuardQuizExit(mode: QuizMode, answered: number): boolean {
  if (mode === "idle") return false;
  if (mode === "done") return true;
  return answered > 0;
}
