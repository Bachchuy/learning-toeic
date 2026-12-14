"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { formatExamTime, getExamTimerColorClass } from "@/core/examTimer";

interface UseExamTimerOptions {
  durationMinutes: number;
  onTimeUp: () => void;
  isPaused?: boolean;
  deadlineMs?: number;
}

export function useExamTimer({ durationMinutes, onTimeUp, isPaused = false, deadlineMs }: UseExamTimerOptions) {
  const [timeLeft, setTimeLeft] = useState(() => deadlineMs === undefined
    ? durationMinutes * 60
    : Math.max(0, Math.min(durationMinutes * 60, Math.ceil((deadlineMs - Date.now()) / 1000))));
  const [generation, setGeneration] = useState(0);
  const generationRef = useRef(0);
  const remainingMs = useRef(durationMinutes * 60000);
  const expired = useRef(false);
  const callback = useRef(onTimeUp);
  useEffect(() => { callback.current = onTimeUp; }, [onTimeUp]);

  useEffect(() => {
    if (isPaused || expired.current) return;
    // For restored exams, the original deadline also counts reloads, sleep and network pauses.
    const deadline = performance.now() + remainingMs.current;
    const remaining = () => Math.max(0, Math.min(deadline - performance.now(),
      deadlineMs === undefined ? Infinity : deadlineMs - Date.now()));
    const tick = () => {
      if (generationRef.current !== generation || expired.current) return;
      remainingMs.current = remaining();
      setTimeLeft(Math.ceil(remainingMs.current / 1000));
      if (remainingMs.current === 0) {
        expired.current = true;
        clearInterval(timer);
        callback.current();
      }
    };
    const timer = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      // Compare the latest reset generation deliberately: a reset invalidates this cleanup.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      if (generationRef.current === generation && !expired.current) {
        remainingMs.current = remaining();
      }
    };
  }, [isPaused, generation, deadlineMs]);

  const timerColorClass = useMemo(() => getExamTimerColorClass(timeLeft), [timeLeft]);
  const resetTimer = () => {
    generationRef.current++;
    remainingMs.current = durationMinutes * 60000;
    expired.current = false;
    setTimeLeft(durationMinutes * 60);
    setGeneration(generationRef.current);
  };
  return { timeLeft, formattedTime: formatExamTime(timeLeft), timerColorClass, resetTimer };
}
