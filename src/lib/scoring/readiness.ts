import type {
  ReadinessBreakdownItem,
  ReadinessInput,
  ReadinessResult,
} from "../types";

export const READINESS_WEIGHTS = {
  jdMatch: 0.4,
  dsa: 0.2,
  aptitude: 0.15,
  projects: 0.15,
  mock: 0.1,
} as const;

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Transparent readiness score formula:
 * JD match 40% + DSA 20% + Aptitude 15% + Projects 15% + Mock 10%
 */
export function computeReadinessScore(input: ReadinessInput): ReadinessResult {
  const jd = clampPercent(input.jdMatchPercent);
  const dsa = clampPercent(input.dsaProgressPercent);
  const apt = clampPercent(input.aptitudeProgressPercent);
  const proj = clampPercent(input.projectsProgressPercent);
  const mock = clampPercent(input.mockInterviewPercent);

  const breakdown: ReadinessBreakdownItem[] = [
    {
      key: "jdMatch",
      label: "JD Skill Match",
      score: jd,
      weight: READINESS_WEIGHTS.jdMatch,
      weightedContribution: Number((jd * READINESS_WEIGHTS.jdMatch).toFixed(1)),
    },
    {
      key: "dsa",
      label: "DSA Prep",
      score: dsa,
      weight: READINESS_WEIGHTS.dsa,
      weightedContribution: Number((dsa * READINESS_WEIGHTS.dsa).toFixed(1)),
    },
    {
      key: "aptitude",
      label: "Aptitude",
      score: apt,
      weight: READINESS_WEIGHTS.aptitude,
      weightedContribution: Number((apt * READINESS_WEIGHTS.aptitude).toFixed(1)),
    },
    {
      key: "projects",
      label: "Projects",
      score: proj,
      weight: READINESS_WEIGHTS.projects,
      weightedContribution: Number(
        (proj * READINESS_WEIGHTS.projects).toFixed(1)
      ),
    },
    {
      key: "mock",
      label: "Mock Panel",
      score: mock,
      weight: READINESS_WEIGHTS.mock,
      weightedContribution: Number((mock * READINESS_WEIGHTS.mock).toFixed(1)),
    },
  ];

  const rawTotal = breakdown.reduce(
    (sum, item) => sum + item.score * item.weight,
    0
  );

  return {
    totalScore: Math.max(0, Math.min(100, Math.round(rawTotal))),
    breakdown,
  };
}
