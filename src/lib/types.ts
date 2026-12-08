export type TargetRole =
  | "Full-Stack Engineer"
  | "Backend Engineer"
  | "Frontend Engineer"
  | "Data / ML Engineer"
  | "DevOps / Cloud Engineer";

export const TARGET_ROLES: TargetRole[] = [
  "Full-Stack Engineer",
  "Backend Engineer",
  "Frontend Engineer",
  "Data / ML Engineer",
  "DevOps / Cloud Engineer",
];

export type SkillCategory =
  | "frontend"
  | "backend"
  | "database"
  | "devops"
  | "core-cs"
  | "data-ai"
  | "testing";

export interface TaxonomySkill {
  name: string;
  category: SkillCategory;
  aliases: string[];
}

export interface AtsKeywordResult {
  hitKeywords: string[];
  missedKeywords: string[];
  hitRate: number; // 0-100
}

export interface GapAnalysis {
  targetRole: TargetRole;
  jdSkills: {
    mustHave: string[];
    niceToHave: string[];
  };
  resumeSkills: string[];
  matchedSkills: string[];
  missingMustHaves: string[];
  missingNiceToHaves: string[];
  matchPercent: number; // 0-100
  noKnownSkillsInJd: boolean;
  ats: AtsKeywordResult;
  resumeSummary: string;
}

export type PrepCategory = "dsa" | "aptitude" | "projects";

export interface PrepTask {
  id: string;
  category: PrepCategory;
  title: string;
  reason: string;
  priority: "high" | "medium";
  estimatedMins: number;
  completed: boolean;
}

export interface ReadinessInput {
  jdMatchPercent: number; // 0-100
  dsaProgressPercent: number; // 0-100
  aptitudeProgressPercent: number; // 0-100
  projectsProgressPercent: number; // 0-100
  mockInterviewPercent: number; // 0-100
}

export interface ReadinessBreakdownItem {
  key: "jdMatch" | "dsa" | "aptitude" | "projects" | "mock";
  label: string;
  score: number;
  weight: number;
  weightedContribution: number;
}

export interface ReadinessResult {
  totalScore: number;
  breakdown: ReadinessBreakdownItem[];
}

export interface BridgeSprint {
  focusSkill: string;
  microProjectTitle: string;
  microProjectDescription: string;
  dailyPlan: string[]; // 7 concise day steps
  resumeBulletRewrites: string[]; // exactly 3
}

export interface InterviewQuestion {
  id: string;
  targetGap: string;
  question: string;
}

export interface SprintInterviewResponse {
  sprint: BridgeSprint;
  questions: InterviewQuestion[]; // exactly 3
  source: "llm" | "fallback";
  cached?: boolean;
  warning?: string;
}

export interface AnswerScoreResponse {
  clarity: number; // 0-10
  depth: number; // 0-10
  feedback: string;
  source: "llm" | "fallback";
  warning?: string;
}
