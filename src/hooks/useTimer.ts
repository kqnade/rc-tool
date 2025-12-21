import { useState, useRef, useCallback } from 'react';

export const useTimer = () => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const startTimeRef = useRef<number>(0);
  const requestRef = useRef<number>(0);

  const updateTimer = useCallback(() => {
    const now = Date.now();
    setTime(now - startTimeRef.current);
    requestRef.current = requestAnimationFrame(updateTimer);
  }, []);

  const start = useCallback(() => {
    setIsRunning(true);
    startTimeRef.current = Date.now() - 0; // Start from 0
    requestRef.current = requestAnimationFrame(updateTimer);
  }, [updateTimer]);

  const stop = useCallback(() => {
    setIsRunning(false);
    cancelAnimationFrame(requestRef.current);
    return Date.now() - startTimeRef.current;
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    cancelAnimationFrame(requestRef.current);
    setTime(0);
  }, []);

  return { time, isRunning, start, stop, reset };
};
