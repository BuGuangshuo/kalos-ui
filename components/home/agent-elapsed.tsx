"use client";

import { useEffect, useState } from "react";

export function AgentElapsed() {
  const [seconds, setSeconds] = useState(48);

  useEffect(() => {
    const started = performance.now();
    const timer = window.setInterval(() => {
      setSeconds(48 + Math.floor((performance.now() - started) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}
