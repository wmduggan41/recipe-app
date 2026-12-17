"use client";

import { useCallback, useEffect, useState } from "react";

interface CookModeProps {
  title: string;
  steps: string[];
  onClose: () => void;
}

/** First "N minutes" / "N-M mins" in a step, in minutes (uses the upper bound of a range). */
export function minutesIn(step: string): number | null {
  const m = step.match(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?\s*(?:minutes?|mins?)\b/i);
  if (!m) return null;
  return Number(m[2] ?? m[1]);
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * Full-screen, one-step-at-a-time view for cooking: large text, big buttons,
 * arrow keys, a timer when a step mentions minutes, and the screen kept awake.
 */
export default function CookMode({ title, steps, onClose }: CookModeProps) {
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const step = steps[index];
  const minutes = minutesIn(step);
  const last = index === steps.length - 1;

  const go = useCallback(
    (delta: number) => setIndex((i) => Math.min(steps.length - 1, Math.max(0, i + delta))),
    [steps.length]
  );

  // Keep the screen on while cooking, where the browser supports it.
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    navigator.wakeLock
      ?.request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
    return () => {
      lock?.release().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  // Countdown; the timer keeps running if you move to another step.
  useEffect(() => {
    if (remaining === null || remaining <= 0) return;
    const t = setTimeout(() => setRemaining((r) => (r === null ? r : r - 1)), 1000);
    return () => clearTimeout(t);
  }, [remaining]);

  useEffect(() => {
    if (remaining === 0) navigator.vibrate?.([300, 150, 300]);
  }, [remaining]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`Cook mode: ${title}`} className="fixed inset-0 z-[60] flex flex-col bg-yankees text-ghost">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-kelly">Cook mode</p>
          <p className="font-display text-xl text-gold">{title}</p>
        </div>
        <button onClick={onClose} className="rounded-full bg-white/10 px-4 py-2 font-semibold hover:bg-white/20">
          ✕ Close
        </button>
      </div>

      {/* Progress */}
      <div className="mx-5 flex gap-1" aria-hidden>
        {steps.map((_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-gold" : "bg-white/15"}`} />
        ))}
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="text-lg font-semibold text-kelly">
          Step {index + 1} of {steps.length}
        </p>
        <p className="mt-4 max-w-3xl text-2xl leading-relaxed sm:text-4xl sm:leading-snug" aria-live="polite">
          {step}
        </p>

        {minutes !== null && remaining === null && (
          <button onClick={() => setRemaining(minutes * 60)} className="btn-primary mt-8 text-lg">
            ⏱ Start {minutes}-minute timer
          </button>
        )}
      </div>

      {remaining !== null && (
        <div
          className={`mx-auto mb-4 flex items-center gap-3 rounded-full px-5 py-2 font-mono text-2xl font-bold ${
            remaining === 0 ? "animate-pulse bg-gold text-smoky" : "bg-white/10 text-gold"
          }`}
          role="timer"
        >
          {remaining === 0 ? "⏰ Time's up!" : fmt(remaining)}
          <button onClick={() => setRemaining(null)} className="text-sm font-sans font-semibold underline">
            {remaining === 0 ? "Dismiss" : "Cancel"}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 px-5 pb-8">
        <button onClick={() => go(-1)} disabled={index === 0} className="btn-ghost py-4 text-lg disabled:opacity-40">
          ← Back
        </button>
        {last ? (
          <button onClick={onClose} className="btn-primary py-4 text-lg">
            🎉 Done!
          </button>
        ) : (
          <button onClick={() => go(1)} className="btn-primary py-4 text-lg">
            Next →
          </button>
        )}
      </div>
    </div>
  );
}
