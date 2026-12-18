import type { Phase, Step, Trace } from "./types";

export function replay(trace: Trace, phases: readonly Phase[], onStep: (step: Step) => void) {
  let delay = 0;
  let previous: number | undefined;
  const timers = trace.steps.filter(step => phases.includes(step.phase)).map(step => {
    if (previous !== undefined) {
      delay += Math.max(700, Math.min(1500, (step.atMs - previous) / 2));
    }
    previous = step.atMs;
    return setTimeout(() => onStep(step), delay);
  });
  return () => timers.forEach(timer => clearTimeout(timer));
}
