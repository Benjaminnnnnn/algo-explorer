import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TopicInfo } from '../lib/curriculum.ts';
import { TOPICS } from '../topics/index.ts';
import { Diagram } from './Diagram.tsx';

/** A still from the lesson that plays while you hover or focus it. */
export const TopicCard = ({ id, name }: TopicInfo) => {
  const topic = TOPICS[id],
    width = topic.thumbWidth ?? 420;
  const size = useMemo(() => [width, width * 0.643] as const, [width]);
  const input = topic.thumb ?? topic.first,
    run = useMemo(() => topic.run(input), [topic, input]);
  const count = run.steps.length,
    still = Math.min(count - 1, Math.round(count * topic.preview));
  const [step, setStep] = useState(still),
    [active, setActive] = useState(false);

  useEffect(() => {
    if (!active) {
      setStep(still);
      return;
    }
    setStep(0);
    const timer = setInterval(() => setStep((s) => (s + 1) % count), 720);
    return () => clearInterval(timer);
  }, [active, still, count]);

  const draw = useCallback(
    (w: number, h: number) => topic.draw(input, run.steps[step], run, w, h),
    [topic, input, run, step],
  );
  return (
    <a
      className="card"
      href={`#/${id}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setActive(true)}
      onBlur={() => setActive(false)}
    >
      <div className="thumb">
        <Diagram draw={draw} size={size} />
      </div>
      <h3>{name}</h3>
    </a>
  );
};
