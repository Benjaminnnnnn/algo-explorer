import { useEffect, useRef } from 'react';
import { useHash } from './hooks/useHash.ts';
import { TOPIC_LIST } from './lib/curriculum.ts';
import { Home } from './pages/Home.tsx';
import { Problems } from './pages/Problems.tsx';
import { TopicPage } from './pages/TopicPage.tsx';

const switchTheme = () => {
  const root = document.documentElement,
    dark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try {
    localStorage.setItem('algo-explorer:theme', root.dataset.theme);
  } catch {
    /* Not remembered in private browsing. */
  }
};

export const App = () => {
  const route = useHash(),
    info = TOPIC_LIST.find((t) => t.id === route),
    onProblems = route === 'problems',
    main = useRef<HTMLElement>(null),
    first = useRef(route);

  useEffect(() => {
    document.title = info
      ? `${info.name} – AlgoExplorer`
      : onProblems
        ? 'Problems – AlgoExplorer'
        : 'AlgoExplorer';
    if (first.current === route) return;
    first.current = '-';
    scrollTo(0, 0);
    main.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }, [route, info, onProblems]);

  return (
    <>
      <header className="wrap">
        <a className="logo" href="#/">
          AlgoExplorer
        </a>
        <nav aria-label="Main">
          <a href="#/" aria-current={!info && !onProblems ? 'page' : undefined}>
            Topics
          </a>
          <a href="#/problems" aria-current={onProblems ? 'page' : undefined}>
            Problems
          </a>
        </nav>
        <button className="theme" onClick={switchTheme} aria-label="Switch between light and dark">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="M10 3a7 7 0 0 1 0 14z" fill="currentColor" />
          </svg>
        </button>
      </header>
      <main className="wrap" ref={main}>
        {info ? <TopicPage key={info.id} info={info} /> : onProblems ? <Problems /> : <Home />}
      </main>
    </>
  );
};
