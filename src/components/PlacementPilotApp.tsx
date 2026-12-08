"use client";

import { useEffect, useMemo, useState } from "react";
import { analyzeJdAndResume } from "@/lib/skills/extractor";
import { generateWeeklyPlan } from "@/lib/planner/weeklyPlan";
import { computeReadinessScore } from "@/lib/scoring/readiness";
import { DEMO_DATA } from "@/lib/demoData";
import { MAX_JD_CHARS, MAX_RESUME_CHARS } from "@/lib/llm/schemas";
import {
  TARGET_ROLES,
  type AnswerScoreResponse,
  type GapAnalysis,
  type PrepTask,
  type SprintInterviewResponse,
  type TargetRole,
} from "@/lib/types";
import { ReadinessGauge } from "./ReadinessGauge";
import { GapChipsCard } from "./GapChipsCard";
import { WeeklyPlanCard } from "./WeeklyPlanCard";
import { BridgeSprintCard } from "./BridgeSprintCard";
import { MockPanelCard } from "./MockPanelCard";
import { ResponsibleAiPanel } from "./ResponsibleAiPanel";

const STORAGE_KEY = "placementpilot.state.v1";
const THEME_KEY = "placementpilot.theme";

interface PersistedState {
  targetRole: TargetRole;
  jdText: string;
  resumeText: string;
  completedTaskIds: string[];
}

function categoryProgress(tasks: PrepTask[], category: PrepTask["category"]): number {
  const subset = tasks.filter((t) => t.category === category);
  if (subset.length === 0) return 0;
  const done = subset.filter((t) => t.completed).length;
  return Math.round((done / subset.length) * 100);
}

export function PlacementPilotApp() {
  const [darkMode, setDarkMode] = useState(false);
  const [targetRole, setTargetRole] = useState<TargetRole>("Full-Stack Engineer");
  const [jdText, setJdText] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState<GapAnalysis | null>(null);
  const [tasks, setTasks] = useState<PrepTask[]>([]);
  const [sprintData, setSprintData] = useState<SprintInterviewResponse | null>(null);
  const [loadingSprint, setLoadingSprint] = useState(false);
  const [sprintError, setSprintError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [mockScores, setMockScores] = useState<Record<string, AnswerScoreResponse>>({});

  // Restore theme & saved progress from localStorage
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const savedTheme = localStorage.getItem(THEME_KEY);
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const isDark = savedTheme ? savedTheme === "dark" : prefersDark;
        setDarkMode(isDark);
        document.documentElement.classList.toggle("dark", isDark);

        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedState;
          if (parsed.jdText && parsed.resumeText) {
            setTargetRole(parsed.targetRole);
            setJdText(parsed.jdText);
            setResumeText(parsed.resumeText);
            const nextAnalysis = analyzeJdAndResume(
              parsed.jdText,
              parsed.resumeText,
              parsed.targetRole
            );
            setAnalysis(nextAnalysis);
            const doneSet = new Set(parsed.completedTaskIds ?? []);
            setTasks(
              generateWeeklyPlan(nextAnalysis, parsed.targetRole).map((t) => ({
                ...t,
                completed: doneSet.has(t.id),
              }))
            );
          }
        }
      } catch {
        // Ignore corrupted localStorage
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // Ignore storage errors
    }
  }

  function persistState(
    role: TargetRole,
    jd: string,
    resume: string,
    nextTasks: PrepTask[]
  ) {
    try {
      const payload: PersistedState = {
        targetRole: role,
        jdText: jd,
        resumeText: resume,
        completedTaskIds: nextTasks.filter((t) => t.completed).map((t) => t.id),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }

  async function runSimulation(
    role = targetRole,
    jd = jdText,
    resume = resumeText
  ) {
    setFormError(null);
    setSprintError(null);

    const trimmedJd = jd.trim();
    const trimmedResume = resume.trim();
    if (trimmedJd.length < 10 || trimmedResume.length < 10) {
      setFormError(
        "Please provide both a Job Description and Resume/Project list (at least 10 characters each)."
      );
      return;
    }

    const nextAnalysis = analyzeJdAndResume(trimmedJd, trimmedResume, role);
    const nextTasks = generateWeeklyPlan(nextAnalysis, role);
    setAnalysis(nextAnalysis);
    setTasks(nextTasks);
    setMockScores({});
    persistState(role, trimmedJd, trimmedResume, nextTasks);

    setLoadingSprint(true);
    try {
      const res = await fetch("/api/sprint-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jdText: trimmedJd,
          resumeText: trimmedResume,
          targetRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSprintError(json.error ?? "Failed to generate 7-day sprint.");
        setSprintData(null);
        return;
      }
      setSprintData(json as SprintInterviewResponse);
    } catch {
      setSprintError("Network error contacting /api/sprint-interview.");
    } finally {
      setLoadingSprint(false);
    }
  }

  function handleLoadDemo() {
    setTargetRole(DEMO_DATA.targetRole);
    setJdText(DEMO_DATA.jdText);
    setResumeText(DEMO_DATA.resumeText);
    void runSimulation(
      DEMO_DATA.targetRole,
      DEMO_DATA.jdText,
      DEMO_DATA.resumeText
    );
  }

  function handleToggleTask(taskId: string) {
    setTasks((prev) => {
      const updated = prev.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      persistState(targetRole, jdText, resumeText, updated);
      return updated;
    });
  }

  const readiness = useMemo(() => {
    const scoreValues = Object.values(mockScores);
    const mockPercent =
      scoreValues.length > 0
        ? Math.round(
            (scoreValues.reduce((acc, s) => acc + (s.clarity + s.depth) / 2, 0) /
              scoreValues.length) *
              10
          )
        : 0;

    return computeReadinessScore({
      jdMatchPercent: analysis?.matchPercent ?? 0,
      dsaProgressPercent: categoryProgress(tasks, "dsa"),
      aptitudeProgressPercent: categoryProgress(tasks, "aptitude"),
      projectsProgressPercent: categoryProgress(tasks, "projects"),
      mockInterviewPercent: mockPercent,
    });
  }, [analysis, tasks, mockScores]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#090d16] dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-[#090d16]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
              PP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  PlacementPilot
                </h1>
                <span className="hidden rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 sm:inline-block dark:bg-indigo-950/60 dark:text-indigo-300">
                  Campus Cockpit
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                JD-Gap Simulator · Bridge Sprint · Mock Technical Panel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadDemo}
              className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
            >
              Load demo data
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {darkMode ? "☀ Light" : "🌙 Dark"}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {/* Input Studio */}
        <section
          aria-labelledby="simulator-input-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="simulator-input-heading"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                1. Configure JD-Gap Simulation
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Paste a campus drive JD and your resume/projects. Emails and phone numbers are automatically redacted before AI calls.
              </p>
            </div>
            <div className="w-full sm:w-60">
              <label
                htmlFor="target-role"
                className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
              >
                Target Role
              </label>
              <select
                id="target-role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value as TargetRole)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {TARGET_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="jd-input"
                  className="text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Job Description (JD)
                </label>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {jdText.length}/{MAX_JD_CHARS}
                </span>
              </div>
              <textarea
                id="jd-input"
                rows={7}
                maxLength={MAX_JD_CHARS}
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste required & nice-to-have skills from the campus drive JD..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="resume-input"
                  className="text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Resume / Project List
                </label>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {resumeText.length}/{MAX_RESUME_CHARS}
                </span>
              </div>
              <textarea
                id="resume-input"
                rows={7}
                maxLength={MAX_RESUME_CHARS}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your skills, projects, and internship bullets..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950"
              />
            </div>
          </div>

          {formError && (
            <p role="alert" className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Instant deterministic skill & ATS scan · Single cached AI call for sprint + 3 mock questions
            </p>
            <button
              type="button"
              disabled={loadingSprint}
              onClick={() => void runSimulation()}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50"
            >
              {loadingSprint ? "Analyzing & Generating Sprint..." : "Run JD-Gap Simulation"}
            </button>
          </div>
        </section>

        {analysis ? (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
              <ReadinessGauge readiness={readiness} />
              <GapChipsCard analysis={analysis} />
            </div>

            <WeeklyPlanCard tasks={tasks} onToggleTask={handleToggleTask} />

            <BridgeSprintCard
              data={sprintData}
              loading={loadingSprint}
              error={sprintError}
            />

            <MockPanelCard
              questions={sprintData?.questions ?? []}
              loadingQuestions={loadingSprint}
              scores={mockScores}
              onScoreSaved={(qId, score) =>
                setMockScores((prev) => ({ ...prev, [qId]: score }))
              }
            />
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-slate-800 dark:bg-slate-900/40">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Paste a JD and Resume above, or click{" "}
              <button
                type="button"
                onClick={handleLoadDemo}
                className="font-semibold text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-400"
              >
                Load demo data
              </button>{" "}
              to see a full campus drive simulation in seconds.
            </p>
          </div>
        )}

        <ResponsibleAiPanel />
      </main>
    </div>
  );
}
