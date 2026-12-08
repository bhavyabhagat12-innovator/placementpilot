import { describe, it, expect } from "vitest";
import {
  extractSkills,
  extractJdSkillBuckets,
  analyzeJdAndResume,
  checkAtsKeywords,
} from "../skills/extractor";

describe("skills extractor", () => {
  it("maps aliases like JS, TS, k8s, postgres to canonical names", () => {
    const skills = extractSkills(
      "Built apps with JS, TS, postgres, k8s, and reactjs."
    );
    expect(skills).toContain("JavaScript");
    expect(skills).toContain("TypeScript");
    expect(skills).toContain("PostgreSQL");
    expect(skills).toContain("Kubernetes");
    expect(skills).toContain("React");
  });

  it("handles special characters like C++, Node.js, Next.js, CI/CD", () => {
    const skills = extractSkills(
      "Experience with C++, Node.js, Next.js, and CI/CD pipelines."
    );
    expect(skills).toContain("C++");
    expect(skills).toContain("Node.js");
    expect(skills).toContain("Next.js");
    expect(skills).toContain("CI/CD");
  });

  it("deduplicates repeated skills and aliases", () => {
    const skills = extractSkills(
      "JavaScript JS ES6 JavaScript React React.js reactjs"
    );
    expect(skills.filter((s) => s === "JavaScript")).toHaveLength(1);
    expect(skills.filter((s) => s === "React")).toHaveLength(1);
  });

  it("handles empty and whitespace-only input cleanly", () => {
    expect(extractSkills("")).toEqual([]);
    expect(extractSkills("   \n\t  ")).toEqual([]);
    const analysis = analyzeJdAndResume("", "", "Full-Stack Engineer");
    expect(analysis.matchPercent).toBe(0);
    expect(analysis.noKnownSkillsInJd).toBe(true);
    expect(analysis.matchedSkills).toEqual([]);
  });

  it("handles huge input without crashing or hanging", () => {
    const huge = "JavaScript React ".repeat(10_000);
    const skills = extractSkills(huge);
    expect(skills).toContain("JavaScript");
    expect(skills).toContain("React");
  });

  it("handles JD with no known skills gracefully", () => {
    const analysis = analyzeJdAndResume(
      "Looking for someone with great energy and campus spirit.",
      "JavaScript, React",
      "Frontend Engineer"
    );
    expect(analysis.noKnownSkillsInJd).toBe(true);
    expect(analysis.matchPercent).toBe(0);
    expect(analysis.missingMustHaves).toEqual([]);
  });

  it("separates must-have and nice-to-have skills", () => {
    const jd = `
      Required:
      - TypeScript, React, PostgreSQL
      Nice to have:
      - Docker, Redis
    `;
    const buckets = extractJdSkillBuckets(jd);
    expect(buckets.mustHave).toEqual(
      expect.arrayContaining(["TypeScript", "React", "PostgreSQL"])
    );
    expect(buckets.niceToHave).toEqual(
      expect.arrayContaining(["Docker", "Redis"])
    );
    expect(buckets.niceToHave).not.toContain("TypeScript");
  });

  it("computes ATS keyword hits and misses", () => {
    const ats = checkAtsKeywords(
      "Required: TypeScript, React, Docker, PostgreSQL",
      "Built frontend dashboards with React and TypeScript."
    );
    expect(ats.hitKeywords).toContain("TypeScript");
    expect(ats.hitKeywords).toContain("React");
    expect(ats.missedKeywords).toContain("Docker");
    expect(ats.missedKeywords).toContain("PostgreSQL");
    expect(ats.hitRate).toBeGreaterThan(0);
    expect(ats.hitRate).toBeLessThan(100);
  });
});
