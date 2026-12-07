import type { Scene, Story } from './story-types.mts';

export interface BranchScene extends Scene {
  /** Draw the working table between the two independent branch positions. */
  center?: boolean;
  /** Keep the two duplicate cases visible across UNION and ORDER BY. */
  duplicates?: boolean;
  /** Outline the whole input on the right and connect COUNT to its destination. */
  counting?: boolean;
  codeList?: boolean;
  pendingScope?: string;
}

export interface BranchStory extends Story {
  sceneFile: string;
  dependencies?: string[];
  scenes: BranchScene[];
}

export const branchSceneFile = 'scripts/animations/level-three/branch-scene.html';
