import type {
  AnswerScoreResponse,
  GapAnalysis,
  SprintInterviewResponse,
} from "../types";

export function buildFallbackSprintInterview(
  analysis: GapAnalysis,
  warning = "Showing template fallback (LLM unavailable or quota reached)."
): SprintInterviewResponse {
  const topSkill =
    analysis.missingMustHaves[0] ??
    analysis.missingNiceToHaves[0] ??
    "System Design";
  const secondSkill =
    analysis.missingMustHaves[1] ??
    analysis.missingNiceToHaves[1] ??
    "Unit Testing";
  const thirdSkill =
    analysis.missingMustHaves[2] ??
    analysis.missingNiceToHaves[0] ??
    topSkill;

  return {
    sprint: {
      focusSkill: topSkill,
      microProjectTitle: `${topSkill} Mini-Service for ${analysis.targetRole}`,
      microProjectDescription: `Build a focused, deployable micro-project demonstrating ${topSkill} with clean error handling, README architecture notes, and automated tests.`,
      dailyPlan: [
        `Day 1: Set up repo, core ${topSkill} environment, and schema/interface contract.`,
        `Day 2: Implement primary ${topSkill} workflow and happy-path integration.`,
        `Day 3: Add input validation, edge-case handling, and structured logging.`,
        `Day 4: Integrate ${secondSkill} or persistence layer and benchmark latency.`,
        `Day 5: Write unit tests covering core logic and failure modes.`,
        `Day 6: Deploy live demo, add architecture diagram, and polish README.`,
        `Day 7: Practice a 2-minute walkthrough and update 3 resume bullets.`,
      ],
      resumeBulletRewrites: [
        `Engineered a ${analysis.targetRole} module using ${topSkill}, reducing manual workflow steps and improving reliability with automated validation.`,
        `Designed modular APIs and integrated ${secondSkill} with structured error handling and unit test coverage.`,
        `Diagnosed bottlenecks and documented system trade-offs in a production-ready repository tailored to ${analysis.targetRole} requirements.`,
      ],
    },
    questions: [
      {
        id: "q1",
        targetGap: topSkill,
        question: `Your resume does not highlight ${topSkill}. How would you design and validate a production feature using ${topSkill} for a ${analysis.targetRole} role?`,
      },
      {
        id: "q2",
        targetGap: secondSkill,
        question: `What common pitfalls occur when adopting ${secondSkill} in a team codebase, and how would you test or monitor for them?`,
      },
      {
        id: "q3",
        targetGap: thirdSkill,
        question: `Walk through how you would debug a failing request or performance bottleneck involving ${thirdSkill} under campus-scale traffic.`,
      },
    ],
    source: "fallback",
    warning,
  };
}

export function buildFallbackAnswerScore(
  answer: string,
  targetGap: string,
  warning = "Scored with deterministic fallback (LLM unavailable)."
): AnswerScoreResponse {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const mentionsGap = answer.toLowerCase().includes(targetGap.toLowerCase());
  const hasStructure =
    /(because|therefore|first|second|trade-off|latency|error|test|index|cache)/i.test(
      answer
    );

  const clarity = Math.min(
    9,
    Math.max(2, Math.round(words / 12) + (hasStructure ? 2 : 0))
  );
  const depth = Math.min(
    9,
    Math.max(
      2,
      Math.round(words / 15) + (mentionsGap ? 2 : 0) + (hasStructure ? 2 : 0)
    )
  );

  return {
    clarity,
    depth,
    feedback:
      words < 20
        ? `Your answer is brief (${words} words). Add concrete implementation details, trade-offs, and how you would validate ${targetGap}.`
        : `Good baseline explanation. To score higher on ${targetGap}, include specific failure modes, metrics, or a concrete example from a project.`,
    source: "fallback",
    warning,
  };
}
