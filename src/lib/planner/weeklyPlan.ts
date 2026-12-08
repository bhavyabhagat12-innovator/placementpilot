import type { GapAnalysis, PrepTask, TargetRole } from "../types";

/**
 * Deterministically builds a weekly prep plan across DSA, Aptitude, and Projects
 * prioritized by the student's JD-vs-resume gaps and target role.
 */
export function generateWeeklyPlan(
  analysis: GapAnalysis,
  targetRole: TargetRole
): PrepTask[] {
  const topMissing = analysis.missingMustHaves[0] ?? analysis.missingNiceToHaves[0];
  const secondMissing =
    analysis.missingMustHaves[1] ?? analysis.missingNiceToHaves[1];

  const tasks: PrepTask[] = [];

  // DSA tasks (prioritized by role & core CS gaps)
  const hasDsaGap = analysis.missingMustHaves.includes(
    "Data Structures & Algorithms"
  );
  tasks.push(
    {
      id: "dsa-1",
      category: "dsa",
      title: "Arrays, HashMaps & Two Pointers (8 timed problems)",
      reason: hasDsaGap
        ? "DSA is a must-have in the JD and missing from your resume."
        : `Core screening round filter for ${targetRole} drives.`,
      priority: hasDsaGap ? "high" : "medium",
      estimatedMins: 90,
      completed: false,
    },
    {
      id: "dsa-2",
      category: "dsa",
      title: "Trees, Graphs & BFS/DFS (6 medium problems)",
      reason: "Frequently tested in campus technical rounds.",
      priority: hasDsaGap ? "high" : "medium",
      estimatedMins: 90,
      completed: false,
    },
    {
      id: "dsa-3",
      category: "dsa",
      title: "SQL Joins, Indexing & Query Optimization (5 drills)",
      reason:
        analysis.missingMustHaves.includes("PostgreSQL") ||
        analysis.missingMustHaves.includes("MySQL")
          ? "Addresses database gap flagged in JD requirements."
          : "Essential for backend & full-stack OA rounds.",
      priority:
        analysis.missingMustHaves.includes("PostgreSQL") ||
        analysis.missingMustHaves.includes("MySQL")
          ? "high"
          : "medium",
      estimatedMins: 60,
      completed: false,
    }
  );

  // Aptitude tasks
  tasks.push(
    {
      id: "apt-1",
      category: "aptitude",
      title: "Quantitative Aptitude: Time, Work, Probability & P&C",
      reason: "Eliminates early-stage campus OA cutoffs.",
      priority: "high",
      estimatedMins: 45,
      completed: false,
    },
    {
      id: "apt-2",
      category: "aptitude",
      title: "Logical Reasoning & Data Interpretation (2 timed sets)",
      reason: "Improves speed under 30-minute OA pressure.",
      priority: "medium",
      estimatedMins: 45,
      completed: false,
    },
    {
      id: "apt-3",
      category: "aptitude",
      title: "CS Fundamentals Sprint: OS, DBMS & Computer Networks",
      reason:
        analysis.missingMustHaves.some((s) =>
          ["DBMS", "Operating Systems", "Computer Networks"].includes(s)
        )
          ? "Directly closes core CS gaps in the JD."
          : "Standard MCQ section in campus placement tests.",
      priority: "medium",
      estimatedMins: 60,
      completed: false,
    }
  );

  // Project tasks (directly driven by top missing skills)
  tasks.push(
    {
      id: "proj-1",
      category: "projects",
      title: topMissing
        ? `Build & deploy a micro-feature using ${topMissing}`
        : `Polish flagship ${targetRole} project with live demo`,
      reason: topMissing
        ? `Closes your #1 missing skill (${topMissing}) with verifiable proof.`
        : "Demonstrates production readiness during resume shortlisting.",
      priority: "high",
      estimatedMins: 120,
      completed: false,
    },
    {
      id: "proj-2",
      category: "projects",
      title: secondMissing
        ? `Integrate ${secondMissing} + write README architecture notes`
        : "Add unit tests & CI check to your top repository",
      reason: secondMissing
        ? `Addresses secondary JD gap (${secondMissing}).`
        : "Signals engineering rigor to campus recruiters.",
      priority: secondMissing ? "high" : "medium",
      estimatedMins: 90,
      completed: false,
    },
    {
      id: "proj-3",
      category: "projects",
      title: "Rewrite 3 resume bullets with quantified impact & JD keywords",
      reason: `Boosts ATS keyword hit rate (currently ${analysis.ats.hitRate}%).`,
      priority: analysis.ats.hitRate < 60 ? "high" : "medium",
      estimatedMins: 30,
      completed: false,
    }
  );

  return tasks;
}
