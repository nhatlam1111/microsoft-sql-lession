import type { FlowCell, FlowStep } from '../../../src/lib/run-flow.ts';

export type Ref = ['left' | 'right', number, number | 'all', (number | number[])?];

export interface Table {
  title: string;
  scope?: string;
  columns: string[];
  rows: FlowCell[][];
  weights?: number[];
  /** Show one group key across consecutive member rows. */
  mergeColumn?: number;
  compactRows?: boolean;
}

interface Move {
  from: Ref;
  to: Ref;
  text?: string;
}

export interface Scene {
  step: number;
  note: string;
  focus?: string;
  left: Table[];
  right: Table[];
  /** Both panels show independent groups. */
  parallelTables?: boolean;
  /** Keep a still of this scene too; the last scene of a step always gets one. */
  still?: boolean;
  /** Each outlined range contributes to its own result in the same animation. */
  aggregates?: { keyword: string; from: Ref[]; to: Ref }[];
  accepted?: Ref[];
  marks?: Ref[];
  rejected?: Ref[];
  links?: [Ref, Ref][];
  reveal?: Ref[];
  reorder?: { side?: 'left' | 'right'; table: number; from: number; to: number };
  move?: Move;
  moves?: Move[];
  leadMs?: number;
  holdMs?: number;
}

export interface Story {
  height?: number;
  alt: string;
  caption: string;
  scenes: Scene[];
}

export type Lesson = { query: string; steps: FlowStep[] };
