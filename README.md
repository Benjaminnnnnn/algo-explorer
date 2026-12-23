# AlgoExplorer

See how algorithms work. AlgoExplorer plays 26 data structures and coding-interview patterns one step at a time, with the matching line of Python lit up beside the picture.

**[Try it](https://algo-explorer.vercel.app)**

![Container With Most Water, paused halfway, with its code beside it](docs/lesson.png)

- **26 topics in seven steps**, from recursion and sorting to dynamic programming, in the order you'd study them.
- **Play, pause, step or scrub** through every lesson, on random inputs. Many lessons take your own input too.
- **111 LeetCode problems**, 32 marked as must know. Your ticks are saved in your browser.
- **An AI tutor** that knows which step you're looking at.
- Works on phones, by keyboard, in dark mode and with reduced motion.

## Run it

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # checks every lesson
npm run build   # type check and production build
```

The tutor needs an OpenAI key. Put it in `.env.local`, which git ignores. Everything else works without it.

```
OPENAI_API_KEY=your_key_here
```

## How it works

Each lesson is one file in `client/topics`, split into plain functions:

| Part | What it does |
| --- | --- |
| `run(input)` | Runs the algorithm and records every step as data |
| `caption(step)` | Says what happened, in a few words |
| `draw(input, step, run, width, height)` | Returns the shapes for that step, each with a key |

`client/lib/stage.ts` draws those shapes as SVG. When a shape with the same key appears in the next step, it glides there from wherever it is now, so scrubbing, pausing and stepping backwards all work without any extra code in the lessons.

Because lessons are plain functions, `tests/topics.test.ts` can compare each answer with a brute-force solution on random inputs and draw every step at three screen sizes.

`api/tutor.js` keeps the key, model and instructions on the server. It only accepts short conversations about a step, from the site itself. It has no rate limit, so set a monthly budget on the key.

To add a topic, copy a file in `client/topics`, then list it in `client/topics/index.ts` and `client/lib/curriculum.ts`.

## Built with

React 19, TypeScript, Vite and SVG. React is the only runtime dependency.
