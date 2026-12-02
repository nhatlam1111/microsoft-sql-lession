import type { FlowCell, FlowStep } from '../../../src/lib/run-flow.ts';

export type Ref = ['left' | 'right', number, number | 'all', (number | number[])?];

export interface Table {
  title: string;
  scope?: string;
  columns: string[];
  rows: FlowCell[][];
  weights?: number[];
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
  marks?: Ref[];
  rejected?: Ref[];
  links?: [Ref, Ref][];
  reveal?: Ref[];
  reorder?: { table: number; from: number; to: number };
  move?: Move;
  moves?: Move[];
  leadMs?: number;
  holdMs?: number;
}

export interface Story {
  alt: string;
  caption: string;
  scenes: Scene[];
}

export type Lesson = { query: string; steps: FlowStep[] };
