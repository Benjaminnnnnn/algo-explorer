import type { Item } from './draw.ts';
import type { FieldType } from './fields.ts';

export type Run<S, X = {}> = { steps: S[]; answer: unknown } & X;

/** Everything one lesson needs. `run` is pure: the same input always gives the same list of steps. */
export interface Topic<I = any, S extends { line: number } = any, X = {}> {
  title: string;
  leetcode: number;
  goal: string;
  time: string;
  space: string;
  code: string;
  /** Inputs people can type themselves. */
  fields?: Partial<Record<keyof I, FieldType>>;
  /** Extra validation across fields. Returns a message, or nothing if all is well. */
  check?(input: I): string;
  first: I;
  /** A smaller input for cards and phones. */
  thumb?: I;
  thumbWidth?: number;
  /** How far into the run the card's still picture is taken, from 0 to 1. */
  preview: number;
  random(): I;
  run(input: I): Run<S, X>;
  caption(step: S, input: I, run: Run<S, X>): string;
  draw(input: I, step: S, run: Run<S, X>, width: number, height: number): Item[];
}

export const defineTopic = <I, S extends { line: number }, X = {}>(topic: Topic<I, S, X>) =>
  topic as unknown as Topic;
