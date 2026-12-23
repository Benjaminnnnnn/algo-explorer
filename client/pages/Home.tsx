import { TopicCard } from '../components/TopicCard.tsx';
import { tally, useProgress } from '../hooks/useProgress.ts';
import { CURRICULUM } from '../lib/curriculum.ts';

export const Home = () => {
  const { done } = useProgress();
  return (
    <>
      <h1 tabIndex={-1}>See how algorithms work</h1>
      {CURRICULUM.map(({ name, topics }) => (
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
          <div className="cards">
            {topics.map((t) => (
              <TopicCard key={t.id} {...t} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
};
