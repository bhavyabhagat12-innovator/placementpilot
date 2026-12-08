import { describe, it, expect } from "vitest";
import { analyzeJdAndResume } from "../skills/extractor";
import { generateWeeklyPlan } from "../planner/weeklyPlan";

describe("weekly prep planner", () => {
  it("generates DSA, aptitude, and project tasks prioritized by gaps", () => {
    const analysis = analyzeJdAndResume(
      "Required: TypeScript, PostgreSQL, Data Structures & Algorithms, Docker",
      "HTML, CSS, JavaScript",
      "Backend Engineer"
    );
    const plan = generateWeeklyPlan(analysis, "Backend Engineer");

    const categories = new Set(plan.map((t) => t.category));
    expect(categories.has("dsa")).toBe(true);
    expect(categories.has("aptitude")).toBe(true);
    expect(categories.has("projects")).toBe(true);
    expect(plan.every((t) => t.completed === false)).toBe(true);
    expect(plan.some((t) => t.title.includes("TypeScript"))).toBe(true);
  });
});
