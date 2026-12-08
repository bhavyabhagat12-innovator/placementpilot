"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { analyzeJdAndResume } from "@/lib/skills/extractor";
import { generateWeeklyPlan } from "@/lib/planner/weeklyPlan";
import { computeReadinessScore } from "@/lib/scoring/readiness";
import { buildFallbackSprintInterview } from "@/lib/llm/fallback";
import { DEMO_DATA } from "@/lib/demoData";
import type {
  AnswerScoreResponse,
  GapAnalysis,
  PrepTask,
  SprintInterviewResponse,
  TargetRole,
} from "@/lib/types";
import { HeroSection } from "./HeroSection";
import { StepInputCard } from "./StepInputCard";
import { GapChipsCard } from "./GapChipsCard";
import { BridgeSprintCard } from "./BridgeSprintCard";
import { WeeklyPlanCard } from "./WeeklyPlanCard";
import { MockPanelCard } from "./MockPanelCard";
import { ReadinessGauge } from "./ReadinessGauge";
import { ResponsibleAiPanel } from "./ResponsibleAiPanel";

const STORAGE_KEY = "placementpilot.state.v2";
const THEME_KEY = "placementpilot.theme";

interface PersistedState {
  targetRole: TargetRole;
  jdText: string;
  resumeText: string;
  completedTaskIds: string[];
  checkedSprintDays: number[];
}

function categoryProgress(
  tasks: PrepTask[],
  category: PrepTask["category"]
): number {
  const subset = tasks.filter((t) => t.category === category);
  if (subset.length === 0) return 0;
  const done = subset.filter((t) => t.completed).length;
  return Math.round((done / subset.length) * 100);
}

const NAV_LINKS = [
  { href: "#input-section", label: "Input" },
  { href: "#gaps-section", label: "Gaps" },
  { href: "#sprint-section", label: "Sprint & Plan" },
  { href: "#mock-section", label: "Mock Interview" },
  { href: "#score-section", label: "Score" },
];

export function PlacementPilotApp() {
  const [darkMode, setDarkMode] = useState(true);
  const [targetRole, setTargetRole] = useState<TargetRole>("Full-Stack Engineer");
  const [jdText, setJdText] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState<GapAnalysis | null>(null);
  const [tasks, setTasks] = useState<PrepTask[]>([]);
  const [checkedSprintDays, setCheckedSprintDays] = useState<number[]>([]);
  const [sprintData, setSprintData] = useState<SprintInterviewResponse | null>(null);
  const [loadingSprint, setLoadingSprint] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [mockScores, setMockScores] = useState<Record<string, AnswerScoreResponse>>({});

  const gapsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const savedTheme = localStorage.getItem(THEME_KEY);
        const isDark = savedTheme ? savedTheme === "dark" : true;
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
            setCheckedSprintDays(parsed.checkedSprintDays ?? []);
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
    nextTasks: PrepTask[],
    nextDays: number[]
  ) {
    try {
      const payload: PersistedState = {
        targetRole: role,
        jdText: jd,
        resumeText: resume,
        completedTaskIds: nextTasks.filter((t) => t.completed).map((t) => t.id),
        checkedSprintDays: nextDays,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }

  async function runSimulation(
    role = targetRole,
    jd = jdText,
    resume = resumeText,
    forceTemplate = false
  ) {
    setFormError(null);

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
    setCheckedSprintDays([]);
    setMockScores({});
    persistState(role, trimmedJd, trimmedResume, nextTasks, []);

    gapsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

    if (forceTemplate) {
      setSprintData(
        buildFallbackSprintInterview(nextAnalysis, "Template mode selected.")
      );
      return;
    }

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
      if (!res.ok) {
        setSprintData(
          buildFallbackSprintInterview(
            nextAnalysis,
            "AI rate-limited or unavailable — showing template."
          )
        );
        return;
      }
      const json = (await res.json()) as SprintInterviewResponse;
      setSprintData(json);
    } catch {
      setSprintData(
        buildFallbackSprintInterview(
          nextAnalysis,
          "Network unavailable — showing template."
        )
      );
    } finally {
      setLoadingSprint(false);
    }
  }

  function handleLoadDemoAndRun() {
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
      persistState(targetRole, jdText, resumeText, updated, checkedSprintDays);
      return updated;
    });
  }

  function handleToggleSprintDay(dayIndex: number) {
    setCheckedSprintDays((prev) => {
      const updated = prev.includes(dayIndex)
        ? prev.filter((d) => d !== dayIndex)
        : [...prev, dayIndex];
      persistState(targetRole, jdText, resumeText, tasks, updated);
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

  const firstResumeBullet = useMemo(() => {
    const line = resumeText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.startsWith("- ") || l.startsWith("• "));
    return line ? line.replace(/^[-•]\s*/, "") : undefined;
  }, [resumeText]);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors">
      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#060911]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <a
            href="#main-content"
            aria-label="PlacementPilot home"
            className="flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
          >
            <div className="gradient-bg flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-bold text-white shadow-sm">
              PP
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              PlacementPilot
            </span>
          </a>

          <nav
            aria-label="Section navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-label={`Jump to ${link.label} section`}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#score-section"
              aria-label={`Jump to Readiness Score (${readiness.totalScore}%)`}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:text-emerald-300"
            >
              Score: {readiness.totalScore}%
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {darkMode ? "☀ Light" : "🌙 Dark"}
            </button>
          </div>
        </div>

        {/* Mobile anchor bar */}
        <nav
          aria-label="Mobile section navigation"
          className="flex items-center gap-1 overflow-x-auto border-t border-slate-200/60 px-4 py-1.5 md:hidden dark:border-slate-800/60"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-label={`Jump to ${link.label} section`}
              className="shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main
        id="main-content"
        className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-6"
      >
        <HeroSection
          onTryDemo={handleLoadDemoAndRun}
          onUseOwnJd={() =>
            inputRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        />

        <div ref={inputRef}>
          <StepInputCard
            targetRole={targetRole}
            jdText={jdText}
            resumeText={resumeText}
            formError={formError}
            loading={loadingSprint}
            onChangeRole={setTargetRole}
            onChangeJd={setJdText}
            onChangeResume={setResumeText}
            onRun={() => void runSimulation()}
            onLoadDemo={handleLoadDemoAndRun}
          />
        </div>

        <div ref={gapsRef}>
          <GapChipsCard
            analysis={analysis}
            jdText={jdText}
            onRunDemo={handleLoadDemoAndRun}
          />
        </div>

        <div className="space-y-6">
          <BridgeSprintCard
            data={sprintData}
            loading={loadingSprint}
            checkedDays={checkedSprintDays}
            onToggleDay={handleToggleSprintDay}
            onRunDemo={handleLoadDemoAndRun}
            onRetry={() => void runSimulation(targetRole, jdText, resumeText, false)}
            onUseTemplate={() =>
              void runSimulation(targetRole, jdText, resumeText, true)
            }
            resumeSampleLine={firstResumeBullet}
          />
          <WeeklyPlanCard
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onRunDemo={handleLoadDemoAndRun}
          />
        </div>

        <MockPanelCard
          questions={sprintData?.questions ?? []}
          loadingQuestions={loadingSprint}
          scores={mockScores}
          onScoreSaved={(qId, score) =>
            setMockScores((prev) => ({ ...prev, [qId]: score }))
          }
          onRunDemo={handleLoadDemoAndRun}
        />

        <ReadinessGauge
          readiness={readiness}
          hasAnalysis={Boolean(analysis)}
          onRunDemo={handleLoadDemoAndRun}
        />

        <ResponsibleAiPanel />
      </main>
    </div>
  );
}
