import { useState } from 'react';
import { ProblemList } from '../components/ProblemList.tsx';
import { tally, useProgress } from '../hooks/useProgress.ts';
import { CURRICULUM } from '../lib/curriculum.ts';

export const Problems = () => {
  const { done } = useProgress(),
    [mustKnow, setMustKnow] = useState(false);
  const steps = CURRICULUM.map(({ name, topics }) => ({
    name,
    topics: topics
      .map((t) => ({
        ...t,
        lesson: t.problems[0].number,
        problems: t.problems.filter((p) => !mustKnow || p.mustKnow),
      }))
      .filter((t) => t.problems.length),
  })).filter((s) => s.topics.length);
  const all = steps.flatMap((s) => s.topics.flatMap((t) => t.problems)),
    finished = all.filter((p) => done.has(p.number)).length;

  return (
    <>
      <div className="phead">
        <h1 tabIndex={-1}>Problems</h1>
        <div className="pick" role="group" aria-label="Show">
          <button aria-pressed={!mustKnow} onClick={() => setMustKnow(false)}>
            All
          </button>
          <button aria-pressed={mustKnow} onClick={() => setMustKnow(true)}>
            Must know
          </button>
        </div>
        <p>
          {finished} of {all.length} done
        </p>
        <progress value={finished} max={all.length} aria-label="Problems done" />
      </div>
      {steps.map(({ name, topics }) => (
        <section className="step" key={name}>
          <div>
            <h2>{name}</h2>
            <p>
              {tally(
                topics.flatMap((t) => t.problems),
                done,
              )}
            </p>
          </div>
          <div className="lists">
            {topics.map((t) => (
              <div key={t.id}>
                <h3>
                  <a href={`#/${t.id}`}>{t.name}</a>
                </h3>
                <p>{t.clue}</p>
                <ProblemList
                  problems={t.problems}
                  label={t.name}
                  lesson={{ number: t.lesson, href: `#/${t.id}` }}
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
};
