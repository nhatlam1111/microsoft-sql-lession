import type { Lesson, Table } from './story-types.mts';
import type { BranchStory } from './branch-story.mts';

export function hrmStages({ steps }: Lesson, caption: string, notes: string[], highlightedRows: number[]): BranchStory {
  const tables = steps.map((step): Table => ({
    title: step.clause,
    scope: step.rows.length === step.total ? `${step.rows.length} dòng` : `Trích ${step.rows.length} trong ${step.total} dòng`,
    columns: step.columns,
    rows: step.rows,
  }));
  return {
    sceneFile: 'scripts/animations/level-three/hrm-stages.html',
    dependencies: ['scripts/animations/level-three/hrm-stages.mts'],
    layout: 'single',
    height: 620,
    alt: caption,
    caption,
    scenes: tables.map((table, step) => ({
      step,
      note: notes[step],
      left: [tables[step - 1] ?? table],
      right: [],
      to: step ? table : undefined,
      marks: [['left', 0, highlightedRows[step]]],
      holdMs: 2900,
    })),
  };
}
