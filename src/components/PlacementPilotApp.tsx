"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { analyzeJdAndResume } from "@/lib/skills/extractor";
import { generateWeeklyPlan } from "@/lib/planner/weeklyPlan";
import { computeReadinessScore } from "@/lib/scoring/readiness";
import { DEMO_DATA } from "@/lib/demoData";
import type {
  AnswerScoreResponse,
  GapAnalysis,
  PrepTask,
  SprintInterviewResponse,
  TargetRole,
} from "@/lib/types";
import { HeroSection } from "./HeroSection";
import { ProgressStepper, type PilotStep } from "./ProgressStepper";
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

export function PlacementPilotApp() {
  const [darkMode, setDarkMode] = useState(true);
  const [currentStep, setCurrentStep] = useState<PilotStep>(1);
  const [targetRole, setTargetRole] = useState<TargetRole>("Full-Stack Engineer");
  const [jdText, setJdText] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState<GapAnalysis | null>(null);
  const [tasks, setTasks] = useState<PrepTask[]>([]);
  const [checkedSprintDays, setCheckedSprintDays] = useState<number[]>([]);
  const [sprintData, setSprintData] = useState<SprintInterviewResponse | null>(null);
  const [loadingSprint, setLoadingSprint] = useState(false);
  const [sprintError, setSprintError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [mockScores, setMockScores] = useState<Record<string, AnswerScoreResponse>>({});

  const workspaceRef = useRef<HTMLDivElement>(null);

  // Restore theme & saved progress from localStorage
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

  function scrollToWorkspace() {
    workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
    setCheckedSprintDays([]);
    setMockScores({});
    setCurrentStep(2);
    persistState(role, trimmedJd, trimmedResume, nextTasks, []);
    scrollToWorkspace();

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

  function handleFillDemoOnly() {
    setTargetRole(DEMO_DATA.targetRole);
    setJdText(DEMO_DATA.jdText);
    setResumeText(DEMO_DATA.resumeText);
    setFormError(null);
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
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#060911]/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="gradient-bg flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-bold text-white shadow-sm">
              PP
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              PlacementPilot
            </span>
            <span className="hidden rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-700 sm:inline-block dark:text-violet-300">
              Campus Pilot
            </span>
          </div>

          <div className="flex items-center gap-2">
            {analysis && (
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                Readiness: {readiness.totalScore}%
              </button>
            )}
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
      </header>

      <main
        id="main-content"
        className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8"
      >
        <HeroSection
          onTryDemo={handleLoadDemoAndRun}
          onStartOwn={() => {
            setCurrentStep(1);
            scrollToWorkspace();
          }}
        />

        <div ref={workspaceRef} className="scroll-mt-20 space-y-5">
          <ProgressStepper
            currentStep={currentStep}
            hasAnalysis={Boolean(analysis)}
            onSelectStep={setCurrentStep}
          />

          {/* Step 1: Input */}
          {currentStep === 1 && (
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
              onLoadDemo={handleFillDemoOnly}
            />
          )}

          {/* Step 2: Gap Analysis */}
          {currentStep === 2 && analysis && (
            <div className="space-y-4">
              <GapChipsCard analysis={analysis} jdText={jdText} />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="rounded-xl border border-slate-300 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  ← Edit JD / Resume
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="gradient-bg rounded-xl px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                >
                  Next: 7-Day Sprint &amp; Weekly Plan →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Bridge Sprint + Weekly Plan */}
          {currentStep === 3 && analysis && (
            <div className="space-y-5">
              <BridgeSprintCard
                data={sprintData}
                loading={loadingSprint}
                error={sprintError}
                checkedDays={checkedSprintDays}
                onToggleDay={handleToggleSprintDay}
                resumeSampleLine={firstResumeBullet}
              />
              <WeeklyPlanCard tasks={tasks} onToggleTask={handleToggleTask} />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="rounded-xl border border-slate-300 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  ← Back to Gap Analysis
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="gradient-bg rounded-xl px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                >
                  Next: Mock Panel &amp; Readiness →
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Mock Panel + Readiness */}
          {currentStep === 4 && analysis && (
            <div className="space-y-5">
              <ReadinessGauge readiness={readiness} />
              <MockPanelCard
                questions={sprintData?.questions ?? []}
                loadingQuestions={loadingSprint}
                scores={mockScores}
                onScoreSaved={(qId, score) =>
                  setMockScores((prev) => ({ ...prev, [qId]: score }))
                }
              />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="rounded-xl border border-slate-300 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  ← Back to Sprint &amp; Plan
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-500/20 dark:text-violet-300"
                >
                  Start New Simulation
                </button>
              </div>
            </div>
          )}
        </div>

        <ResponsibleAiPanel />
      </main>
    </div>
  );
}
