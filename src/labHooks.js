import { useEffect, useRef, useState } from 'react';

export const TIME_OPTIONS = [
  [0, 'Без ограничений'],
  [60, '1 мин.'],
  [120, '2 мин.'],
  [180, '3 мин.'],
];

/**
 * Per-question countdown hook that resets cleanly on task change and pauses once checked.
 */
export function useQuestionTimer(taskLimit, resetKey, paused, onTimeout) {
  const [state, setState] = useState(() => ({ key: resetKey, limit: taskLimit, value: taskLimit }));
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;
  const firedRef = useRef(null);

  const synced = state.key === resetKey && state.limit === taskLimit;
  const timeLeft = synced ? state.value : taskLimit;

  useEffect(() => {
    firedRef.current = null;
    setState({ key: resetKey, limit: taskLimit, value: taskLimit });
  }, [resetKey, taskLimit]);

  useEffect(() => {
    if (!taskLimit || paused || !synced || state.value <= 0) return;
    const id = setInterval(() => {
      setState((prev) => {
        if (prev.key !== resetKey || prev.limit !== taskLimit || prev.value <= 0) return prev;
        return { ...prev, value: prev.value - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [taskLimit, paused, synced, state.value > 0, resetKey]);

  useEffect(() => {
    if (!taskLimit || paused || !synced || state.value !== 0) return;
    const token = `${resetKey}:${taskLimit}`;
    if (firedRef.current === token) return;
    firedRef.current = token;
    onTimeoutRef.current?.();
  }, [taskLimit, paused, synced, state.value, resetKey]);

  return timeLeft;
}

/**
 * Registers lab navigation handlers for the shared topbar controls.
 */
export function useLabControls(controlRef, handlers) {
  const latest = useRef(handlers);
  latest.current = handlers;

  useEffect(() => {
    if (!controlRef) return;
    controlRef.current = {
      back: () => latest.current.back?.(),
      redo: () => latest.current.redo?.(),
      settings: () => latest.current.settings?.(),
      confirmLeave: () => latest.current.confirmLeave ? latest.current.confirmLeave() : Promise.resolve(true),
    };
    return () => {
      if (controlRef.current) controlRef.current = null;
    };
  }, [controlRef]);
}
