import { useEffect, useRef } from 'react';

const TOKENS = /("[^"]*")|\b(def|for|in|while|if|elif|else|return|and|or|not|is|True|False|None)\b/g;
const tint = (source: string) => {
  const out: React.ReactNode[] = [];
  let from = 0;
  for (const m of source.matchAll(TOKENS)) {
    out.push(source.slice(from, m.index), m[1] ? <i key={m.index}>{m[0]}</i> : <b key={m.index}>{m[0]}</b>);
    from = m.index + m[0].length;
  }
  return [...out, source.slice(from) || (out.length ? '' : ' ')];
};

/** The solution, with the line that is running lit up. `line` counts from 1. */
export const Code = ({ source, line }: { source: string; line: number }) => {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!,
      row = el.querySelector<HTMLElement>('[aria-current]');
    if (
      row &&
      (row.offsetTop < el.scrollTop || row.offsetTop + row.offsetHeight > el.scrollTop + el.clientHeight)
    )
      el.scrollTop = row.offsetTop - el.clientHeight / 2;
  }, [line]);
  return (
    <div className="code" ref={box} tabIndex={0} role="region" aria-label="Python code">
      <ol>
        {source.split('\n').map((s, i) => (
          <li key={i} aria-current={i + 1 === line ? 'step' : undefined}>
            <code>{tint(s)}</code>
          </li>
        ))}
      </ol>
    </div>
  );
};
