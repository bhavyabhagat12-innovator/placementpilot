import { describe, it, expect } from "vitest";
import { computeReadinessScore } from "../scoring/readiness";

describe("readiness scoring", () => {
  it("computes weighted score accurately (40/20/15/15/10)", () => {
    const result = computeReadinessScore({
      jdMatchPercent: 50, // 20
      dsaProgressPercent: 100, // 20
      aptitudeProgressPercent: 100, // 15
      projectsProgressPercent: 0, // 0
      mockInterviewPercent: 50, // 5
    });
    expect(result.totalScore).toBe(60);
    expect(result.breakdown).toHaveLength(5);
    expect(result.breakdown[0].weightedContribution).toBe(20);
  });

  it("clamps out-of-range and NaN inputs safely", () => {
    const result = computeReadinessScore({
      jdMatchPercent: 150,
      dsaProgressPercent: -20,
      aptitudeProgressPercent: Number.NaN,
      projectsProgressPercent: 100,
      mockInterviewPercent: 100,
    });
    // 100*0.4 + 0*0.2 + 0*0.15 + 100*0.15 + 100*0.1 = 40 + 15 + 10 = 65
    expect(result.totalScore).toBe(65);
  });
});
