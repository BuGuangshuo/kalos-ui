export function TaskRing({ step, total }: { step: number; total: number }) {
  const done = step === total;
  return (
    <svg className="at-ring" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" data-done={done}>
      <circle cx="7" cy="7" r="6" fill={done ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" />
      {done ? (
        <path
          d="m4.5 7 1.7 1.7 3.4-4"
          stroke="var(--ac-panel)"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ) : (
        <circle
          cx="7"
          cy="7"
          r="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          pathLength="100"
          strokeDasharray={`${(step / total) * 100} 100`}
          transform="rotate(-90 7 7)"
        />
      )}
    </svg>
  );
}
