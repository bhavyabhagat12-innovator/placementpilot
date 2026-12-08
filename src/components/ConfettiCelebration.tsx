"use client";

const CONFETTI_PIECES = [
  { left: "8%", delay: "0ms", color: "bg-violet-500" },
  { left: "16%", delay: "120ms", color: "bg-cyan-400" },
  { left: "24%", delay: "60ms", color: "bg-emerald-400" },
  { left: "34%", delay: "180ms", color: "bg-amber-400" },
  { left: "44%", delay: "90ms", color: "bg-violet-400" },
  { left: "54%", delay: "40ms", color: "bg-cyan-500" },
  { left: "64%", delay: "150ms", color: "bg-emerald-500" },
  { left: "74%", delay: "80ms", color: "bg-pink-400" },
  { left: "84%", delay: "130ms", color: "bg-violet-500" },
  { left: "92%", delay: "30ms", color: "bg-cyan-400" },
];

interface ConfettiCelebrationProps {
  active: boolean;
}

export function ConfettiCelebration({ active }: ConfettiCelebrationProps) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden"
    >
      {CONFETTI_PIECES.map((piece, idx) => (
        <span
          key={idx}
          style={{ left: piece.left, animationDelay: piece.delay }}
          className={`confetti-piece absolute top-0 h-2.5 w-2.5 rounded-sm ${piece.color}`}
        />
      ))}
    </div>
  );
}
