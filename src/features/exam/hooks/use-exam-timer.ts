"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { formatExamTime, getExamTimerColorClass } from "@/core/examTimer";

interface UseExamTimerOptions {
  durationMinutes: number;
  onTimeUp: () => void;
  isPaused?: boolean;
}

export function useExamTimer({ durationMinutes, onTimeUp, isPaused = false }: UseExamTimerOptions) {
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const [generation, setGeneration] = useState(0);
  const generationRef = useRef(0);
  const remainingMs = useRef(durationMinutes * 60000);
  const expired = useRef(false);
  const callback = useRef(onTimeUp);
  useEffect(() => { callback.current = onTimeUp; }, [onTimeUp]);

  useEffect(() => {
    if (isPaused || expired.current) return;
    const deadline = performance.now() + remainingMs.current;
    const tick = () => {
      if (generationRef.current !== generation || expired.current) return;
      remainingMs.current = Math.max(0, deadline - performance.now());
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
        remainingMs.current = Math.max(0, deadline - performance.now());
      }
    };
  }, [isPaused, generation]);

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
