import { useCallback, useEffect, useMemo, useState } from 'react';
import { Code } from '../components/Code.tsx';
import { Diagram } from '../components/Diagram.tsx';
import { Icon } from '../components/Icon.tsx';
import { InputForm } from '../components/InputForm.tsx';
import { ProblemList } from '../components/ProblemList.tsx';
import { Tutor } from '../components/Tutor.tsx';
import { usePlayer } from '../hooks/usePlayer.ts';
import { TOPIC_LIST, type TopicInfo } from '../lib/curriculum.ts';
import type { Topic } from '../lib/topic.ts';
import { TOPICS } from '../topics/index.ts';

const small = () => innerWidth < 640;
/** A new random input, kept short enough to read on a phone. */
const randomInput = (topic: Topic) => {
  let input = topic.random();
  for (let tries = 0; tries < 40 && small() && (input.nums ?? input.s ?? '').length > 9; tries++)
    input = topic.random();
  return input;
};

export const TopicPage = ({ info }: { info: TopicInfo }) => {
  const topic: Topic = TOPICS[info.id];
  const [input, setInput] = useState(() => (small() && topic.thumb) || topic.first),
    [editing, setEditing] = useState(false);
  const run = useMemo(() => topic.run(input), [topic, input]);
  const { step, last, playing, seek, toggle, speed, nextSpeed } = usePlayer(run.steps.length);
  // A new input can be shorter than the old one, and `seek(0)` lands in the same render.
  const now = run.steps[Math.min(step, last)],
    caption = topic.caption(now, input, run);
  const load = (next: unknown) => {
    seek(0);
    setInput(next);
  };
  const draw = useCallback(
    (w: number, h: number) => topic.draw(input, now, run, w, h),
    [topic, input, now, run],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest('input, button, a')) return;
      if (e.key === ' ') {
        e.preventDefault();
        toggle();
      }
      if (e.key === 'ArrowRight') seek(step + 1);
      if (e.key === 'ArrowLeft') seek(step - 1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [toggle, seek, step]);

  const context = [
    `Problem: ${topic.title} (LeetCode ${topic.leetcode}). ${topic.goal}. Topic: ${info.name}. Time ${topic.time}, space ${topic.space}.`,
    `Code:\n${topic.code}`,
    `Input: ${JSON.stringify(input)}`,
    `On screen: step ${step + 1} of ${last + 1}, "${caption}". Highlighted line: ${topic.code.split('\n')[now.line - 1].trim()}`,
    `Step data: ${JSON.stringify(now)}`,
  ]
    .join('\n')
    .slice(0, 4000);
  const at = TOPIC_LIST.indexOf(info),
    near = (d: number) => TOPIC_LIST[(at + d + TOPIC_LIST.length) % TOPIC_LIST.length];

  return (
    <>
      <div className="top">
        <div>
          <h1 tabIndex={-1}>{topic.title}</h1>
          <p>{topic.goal}</p>
        </div>
        <dl>
          <div>
            <dt>Time</dt>
            <dd>{topic.time}</dd>
          </div>
          <div>
            <dt>Space</dt>
            <dd>{topic.space}</dd>
          </div>
        </dl>
      </div>

      <div className="work">
        <div className="player">
          <div className="screen">
            <Diagram draw={draw} />
          </div>
          <p className="caption" aria-live={playing ? 'off' : 'polite'}>
            {caption}
          </p>
          <div className="controls">
            <button className="play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
              <Icon name={playing ? 'pause' : 'play'} />
            </button>
            <button onClick={() => seek(step - 1)} disabled={!step} aria-label="Step back">
              <Icon name="back" />
            </button>
            <button onClick={() => seek(step + 1)} disabled={step === last} aria-label="Step forward">
              <Icon name="forward" />
            </button>
            <input
              type="range"
              min={0}
              max={last}
              value={step}
              onChange={(e) => seek(+e.target.value)}
              aria-label="Step"
              aria-valuetext={`Step ${step + 1} of ${last + 1}. ${caption}`}
              style={{ '--p': `${(100 * step) / (last || 1)}%` } as React.CSSProperties}
            />
            <button onClick={nextSpeed} aria-label={`Speed ${speed}`}>
              {speed}
            </button>
            <button
              onClick={() => load(randomInput(topic))}
              aria-label="New random input"
              title="New random input"
            >
              <Icon name="shuffle" />
            </button>
            {topic.fields && (
              <button
                onClick={() => setEditing(!editing)}
                aria-expanded={editing}
                aria-label="Use your own input"
                title="Use your own input"
              >
                <Icon name="edit" />
              </button>
            )}
          </div>
          {editing && <InputForm key={JSON.stringify(input)} topic={topic} input={input} onRun={load} />}
        </div>
        <aside>
          <div>
            <Code source={topic.code} line={now.line} />
            <Tutor context={context} />
          </div>
        </aside>
      </div>

      <div className="after">
        <div>
          <h2>{info.name}</h2>
          <p>{info.clue}</p>
        </div>
        <ProblemList problems={info.problems} label="Practice problems" />
      </div>
      <nav className="pager" aria-label="Topics">
        <a href={`#/${near(-1).id}`}>
          <Icon name="back" size={18} />
          {near(-1).name}
        </a>
        <a href={`#/${near(1).id}`}>
          {near(1).name}
          <Icon name="forward" size={18} />
        </a>
      </nav>
    </>
  );
};
