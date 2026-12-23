import { useCallback, useEffect, useState } from 'react';

export const SPEEDS = [
  { label: '1×', ms: 900 },
  { label: '2×', ms: 450 },
  { label: '½×', ms: 1800 },
];

/** Playback over `count` steps: play, pause, step and seek. */
export const usePlayer = (count: number) => {
  const [step, setStep] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(0),
    last = count - 1;

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep(step + 1), SPEEDS[speed].ms);
    return () => clearTimeout(timer);
  }, [playing, step, last, speed]);

  const seek = useCallback(
    (to: number) => {
      setPlaying(false);
      setStep(Math.max(0, Math.min(last, to)));
    },
    [last],
  );
  const toggle = useCallback(() => {
    if (!playing) setStep(step >= last ? 0 : step + 1);
    setPlaying(!playing);
  }, [playing, step, last]);
  const nextSpeed = () => setSpeed((speed + 1) % SPEEDS.length);

  return { step, last, playing, seek, toggle, speed: SPEEDS[speed].label, nextSpeed };
};
