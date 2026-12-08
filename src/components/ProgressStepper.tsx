"use client";

export type PilotStep = 1 | 2 | 3 | 4;

interface StepDef {
  id: PilotStep;
  label: string;
  shortLabel: string;
}

const STEPS: StepDef[] = [
  { id: 1, label: "Input", shortLabel: "Input" },
  { id: 2, label: "Gap Analysis", shortLabel: "Gaps" },
  { id: 3, label: "Bridge Sprint + Plan", shortLabel: "Sprint & Plan" },
  { id: 4, label: "Mock Panel + Readiness", shortLabel: "Mock & Score" },
];

interface ProgressStepperProps {
  currentStep: PilotStep;
  hasAnalysis: boolean;
  onSelectStep: (step: PilotStep) => void;
}

export function ProgressStepper({
  currentStep,
  hasAnalysis,
  onSelectStep,
}: ProgressStepperProps) {
  return (
    <nav
      aria-label="Simulation progress steps"
      className="sticky top-[57px] z-20 rounded-2xl border border-slate-200/80 bg-white/90 p-2 shadow-sm backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090e1a]/90"
    >
      <ol className="grid grid-cols-4 gap-1.5">
        {STEPS.map((step) => {
          const isActive = currentStep === step.id;
          const isCompleted = hasAnalysis && currentStep > step.id;
          const isUnlocked = step.id === 1 || hasAnalysis;

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!isUnlocked}
                onClick={() => onSelectStep(step.id)}
                aria-current={isActive ? "step" : undefined}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 sm:px-3 ${
                  isActive
                    ? "gradient-bg text-white shadow-sm"
                    : isUnlocked
                      ? "bg-slate-100/80 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
                      : "cursor-not-allowed bg-transparent text-slate-400 dark:text-slate-600"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] ${
                    isActive
                      ? "bg-white/20 text-white"
                      : isCompleted
                        ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                  }`}
                >
                  {isCompleted ? "✓" : step.id}
                </span>
                <span className="hidden truncate md:inline">{step.label}</span>
                <span className="truncate md:hidden">{step.shortLabel}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
