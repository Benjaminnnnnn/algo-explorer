import { useEffect, useLayoutEffect, useRef } from 'react';
import type { Item } from '../lib/draw.ts';
import { Stage } from '../lib/stage.ts';

interface Props {
  /** Must keep its identity while the picture stays the same: each new function is a new picture to glide to. */
  draw(width: number, height: number): Item[];
  /** A fixed drawing size that scales to fit. Without it, the drawing follows the size of its box. */
  size?: readonly [number, number];
}

export const Diagram = ({ draw, size }: Props) => {
  const host = useRef<HTMLDivElement>(null),
    stage = useRef<Stage>(null),
    latest = useRef(draw);
  latest.current = draw;

  useLayoutEffect(() => {
    const box = host.current!;
    const build = () => {
      const [w, h] = size ?? [box.clientWidth, box.clientHeight];
      if (!w || !h || (stage.current?.width === w && stage.current.height === h)) return;
      stage.current?.stop();
      stage.current = new Stage(box, w, h);
      stage.current.draw(latest.current(w, h), 0);
    };
    build();
    const observer = new ResizeObserver(build);
    observer.observe(box);
    return () => {
      observer.disconnect();
      stage.current?.stop();
      stage.current = null;
    };
  }, [size]);

  const drawn = useRef(draw);
  useEffect(() => {
    if (drawn.current === draw || !stage.current) return;
    drawn.current = draw;
    stage.current.draw(draw(stage.current.width, stage.current.height));
  }, [draw]);

  return <div className="diagram" ref={host} />;
};
