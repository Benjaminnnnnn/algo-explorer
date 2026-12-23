import type { Item } from './draw.ts';

const NS = 'http://www.w3.org/2000/svg';
const make = (tag: string, parent?: Element, className?: string) => {
  const node = document.createElementNS(NS, tag);
  if (className) node.setAttribute('class', className);
  parent?.append(node);
  return node;
};
const set = (node: Element, values: Record<string, string | number>) => {
  for (const key in values) {
    const v = values[key];
    node.setAttribute(key, typeof v === 'number' ? String(+v.toFixed(2)) : v);
  }
};

/** Any item with every number filled in part-way between two steps. */
type Frame = Record<string, any>;
interface Shape {
  type: Item['t'];
  group: Element;
  body?: Element;
  head?: Element;
  label?: Element;
  text?: string | number;
  from: Frame;
  to?: Frame;
  now: Frame;
  start: number;
  ms: number;
  leaving?: boolean;
}

const NUMBERS = ['x', 'y', 'w', 'h', 'r', 'o', 'fs', 'x1', 'y1', 'x2', 'y2', 's'];
const BEHIND = new Set(['frame', 'frame-ans', 'tray', 'water', 'ghost']);
const easeOut = (t: number) => 1 - (1 - t) ** 3.4;

/** Draws keyed items as SVG and glides them from wherever they are now to where the next step puts them. */
export class Stage {
  private svg = make('svg', undefined, 'stage') as SVGSVGElement;
  private layers = [0, 1, 2].map(() => make('g', this.svg));
  private shapes = new Map<string, Shape>();
  private request = 0;
  private calm = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(
    host: Element,
    readonly width: number,
    readonly height: number,
  ) {
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.svg.setAttribute('aria-hidden', 'true');
    host.replaceChildren(this.svg);
  }

  draw(items: Item[], ms = 480) {
    if (this.calm.matches) ms = 0;
    const start = performance.now(),
      keep = new Set<string>();
    for (const item of items) {
      const to: Frame = { o: 1, ...item };
      keep.add(item.k);
      let shape = this.shapes.get(item.k);
      if (!shape || shape.type !== item.t) {
        shape?.group.remove();
        shape = this.create(item);
        this.shapes.set(item.k, shape);
        shape.now = { ...to, o: 0 };
        if (item.from)
          Object.assign(shape.now, {
            x: item.from[0] - (to.w ?? 0) / 2,
            y: item.from[1] - (to.h ?? 0) / 2,
            o: 1,
          });
      }
      Object.assign(shape, { from: { ...shape.now }, to, start, ms, leaving: false });
      const { tone, hue, dim, bold, solid, bare } = item;
      shape.group.setAttribute(
        'class',
        [
          'it',
          item.t,
          tone && `t-${tone}`,
          hue && `h-${hue}`,
          dim && 'dim',
          bold && 'bold',
          solid && 'solid',
          bare && 'bare',
        ]
          .filter(Boolean)
          .join(' '),
      );
      if (shape.label && shape.text !== item.label) {
        shape.text = item.label;
        shape.label.textContent = String(item.label ?? '');
      }
    }
    for (const [key, shape] of this.shapes) {
      if (!keep.has(key) && !shape.leaving)
        Object.assign(shape, {
          from: { ...shape.now },
          to: { ...shape.now, o: 0 },
          start,
          ms: ms / 2,
          leaving: true,
        });
    }
    cancelAnimationFrame(this.request);
    this.tick(start);
  }

  stop() {
    cancelAnimationFrame(this.request);
  }

  private create(item: Item): Shape {
    const layer = item.top
      ? 2
      : item.t === 'box'
        ? BEHIND.has(item.tone ?? '')
          ? 0
          : 1
        : item.t === 'line' || item.t === 'cup'
          ? 0
          : 2;
    const group = make('g', this.layers[layer]),
      shape: Shape = { type: item.t, group, from: {}, now: {}, start: 0, ms: 0 };
    if (item.t !== 'text' && item.t !== 'pin') shape.body = make(item.t === 'box' ? 'rect' : 'path', group);
    if (item.t === 'line' || item.t === 'arc' || item.t === 'pin') shape.head = make('path', group, 'head');
    if (item.t === 'box' || item.t === 'text' || item.t === 'arc' || item.t === 'pin') {
      shape.label = make('text', group);
      set(shape.label, { dy: '.35em', 'text-anchor': 'middle' });
    }
    return shape;
  }

  private tick = (now: number) => {
    let moving = false;
    for (const [key, shape] of this.shapes) {
      const { from, to } = shape;
      if (!to) continue;
      const progress = shape.ms ? Math.max(0, Math.min(1, (now - shape.start) / shape.ms)) : 1,
        eased = easeOut(progress);
      shape.now = { ...to };
      for (const n of NUMBERS)
        if (typeof to[n] === 'number' && typeof from[n] === 'number')
          shape.now[n] = from[n] + (to[n] - from[n]) * eased;
      this.place(shape, shape.now);
      if (progress < 1) {
        moving = true;
        continue;
      }
      shape.to = undefined;
      if (shape.leaving) {
        shape.group.remove();
        this.shapes.delete(key);
      }
    }
    if (moving) this.request = requestAnimationFrame(this.tick);
  };

  private place({ type, group, body, head, label }: Shape, f: Frame) {
    const arrow = (x: number, y: number, angle: number, size = 7) =>
      set(head!, {
        d: `M${-size} ${-size * 0.72}L${size * 0.5} 0L${-size} ${size * 0.72}z`,
        transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`,
      });
    set(group, { opacity: f.o });
    switch (type) {
      case 'box':
        set(body!, {
          x: f.x,
          y: f.y,
          width: Math.max(0, f.w),
          height: Math.max(0, f.h),
          rx: Math.min(f.r ?? 0, Math.max(0, f.w) / 2),
        });
        set(label!, { x: f.x + f.w / 2, y: f.y + f.h / 2, 'font-size': f.fs ?? 16 });
        break;
      case 'text':
        set(label!, { x: f.x, y: f.y, 'font-size': f.fs, 'text-anchor': f.anchor ?? 'middle' });
        break;
      case 'line': {
        const width = f.w ?? 2;
        set(body!, { d: `M${f.x1} ${f.y1}L${f.x2} ${f.y2}`, 'stroke-width': width });
        if (f.arrow) arrow(f.x2, f.y2, (Math.atan2(f.y2 - f.y1, f.x2 - f.x1) * 180) / Math.PI, 6 + width);
        break;
      }
      case 'arc': {
        const top = f.y - f.h * 1.33;
        set(body!, { d: `M${f.x1} ${f.y}C${f.x1} ${top} ${f.x2} ${top} ${f.x2} ${f.y}` });
        if (f.label) {
          arrow(f.x2, f.y - 1, 90);
          set(label!, { x: (f.x1 + f.x2) / 2, y: f.y - f.h - 11, 'font-size': 14 });
        }
        break;
      }
      case 'pin':
        arrow(f.x, f.y, f.side ? 0 : -90, 8);
        set(
          label!,
          f.side
            ? { x: f.x - 16, y: f.y, 'text-anchor': 'end', 'font-size': 15 }
            : { x: f.x, y: f.y + 21, 'font-size': 15 },
        );
        break;
      case 'cup':
        set(body!, { d: `M${f.x} ${f.y}v${f.h - 14}q0 14 14 14h${f.w - 28}q14 0 14 -14v${14 - f.h}` });
        break;
      case 'queen':
        set(body!, {
          d: 'M5 19.5h14l1.900-11.500-4.900 4L12 4.500l-4 7.500L3.100 8z',
          transform: `translate(${(f.x - f.s / 2).toFixed(1)} ${(f.y - f.s / 2).toFixed(1)}) scale(${(f.s / 24).toFixed(3)})`,
        });
    }
  }
}
