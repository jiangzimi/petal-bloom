import { describe, expect, it } from "vitest";
import {
  bumpTutorial,
  currentStep,
  emptyTutorial,
  TUTORIAL_STEPS,
} from "./tutorial";

describe("tutorial", () => {
  it("has 5 steps", () => {
    expect(TUTORIAL_STEPS.length).toBe(5);
  });

  it("advances through kill step with progress", () => {
    const t = emptyTutorial();
    // skip to kill
    t.stepIndex = 2;
    expect(currentStep(t)?.id).toBe("kill");
    expect(bumpTutorial(t, "kill").advanced).toBe(false);
    expect(bumpTutorial(t, "kill").advanced).toBe(false);
    const r = bumpTutorial(t, "kill");
    expect(r.advanced).toBe(true);
    expect(currentStep(t)?.id).toBe("inventory");
  });

  it("finishes after last step", () => {
    const t = emptyTutorial();
    t.stepIndex = TUTORIAL_STEPS.length - 1;
    const r = bumpTutorial(t, "portal");
    expect(r.finished).toBe(true);
    expect(t.complete).toBe(true);
  });
});
