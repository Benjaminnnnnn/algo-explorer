import { useProgress } from '../hooks/useProgress.ts';
import type { Problem } from '../lib/curriculum.ts';
import { Icon } from './Icon.tsx';

interface Props {
  problems: Problem[];
  label: string;
  /** Opens the lesson for a problem that has one. Everything else goes to LeetCode. */
  lesson?: { number: number; href: string };
}

export const ProblemList = ({ problems, label, lesson }: Props) => {
  const { done, toggle } = useProgress();
  return (
    <ul className="probs" aria-label={label}>
      {problems.map(({ number, name, slug }) => (
        <li key={number}>
          <input
            type="checkbox"
            checked={done.has(number)}
            onChange={() => toggle(number)}
            aria-label={`Done: ${name}`}
          />
          {number === lesson?.number ? (
            <a className="see" href={lesson.href}>
              {name}
              <Icon name="play" size={14} />
            </a>
          ) : (
            <a href={`https://leetcode.com/problems/${slug}/`} target="_blank" rel="noopener">
              {name}
              <Icon name="out" size={14} />
            </a>
          )}
          <small>{number}</small>
        </li>
      ))}
    </ul>
  );
};
