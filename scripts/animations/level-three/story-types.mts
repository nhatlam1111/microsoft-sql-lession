import type { FlowCell, FlowStep } from '../../../src/lib/run-flow.ts';

export type Ref = ['left' | 'right' | 'working', number, number | 'all', (number | number[])?];

export interface Table {
  title: string;
  scope?: string;
  columns: string[];
  rows: FlowCell[][];
  weights?: number[];
  /** Show one group key across consecutive member rows. */
  mergeColumn?: number;
  compactRows?: boolean;
  /** Stable ids when detail rows and summary rows share the same table. */
  rowKeys?: string[];
  columnKeys?: string[];
  totals?: string[];
  omitted?: string;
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
  /** One table receives cells from both JOIN sources. */
  joinTable?: Table;
  /** Scope of the working table while the arriving values are still hidden. */
  inFlightScope?: string;
  /** Move that entire table into the working position as its sources fade. */
  settleJoin?: boolean;
  /** Settle this state in the same left table, keyed by row and column. */
  to?: Table;
  keptRows?: string[];
  rejectedRows?: string[];
  countedRows?: string[];
  keyColumn?: string;
  movingRow?: string;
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
  layout?: 'single' | 'aggregate' | 'join';
  alt: string;
  caption: string;
  scenes: Scene[];
}

export type Lesson = { query: string; steps: FlowStep[] };
