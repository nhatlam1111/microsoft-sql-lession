/** Order and visibility of Arcade challenges; shared by the site and the API, so no Astro imports here. */
import type { ArcadeChapter, ArcadeLevel, LevelId } from '../data/arcade';
import type { Challenge, ChallengeTest, PublicChallenge, PublicTest } from './arcade-types';

type Placed = { id: string; chapter: string; order: number };

/** Play order: chapter by chapter, then the order inside the chapter. */
export function sortChallenges<T extends { chapter: string; order: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => a.chapter.localeCompare(b.chapter, undefined, { numeric: true }) || a.order - b.order);
}

/** `ids` is the play order. A completed challenge stays open even if one before it was added later. */
export function isUnlocked(ids: string[], completed: ReadonlySet<string>, id: string): boolean {
  const i = ids.indexOf(id);
  if (i < 0) return false;
  return i === 0 || completed.has(id) || completed.has(ids[i - 1]);
}

/** The play order of the level that holds `id`; empty when `id` or its chapter is unknown. */
export function levelPlayOrder<T extends Placed>(chapters: ArcadeChapter[], list: T[], id: string): string[] {
  const levelOf = (chapter: string) => chapters.find(c => c.id === chapter)?.level;
  const own = list.find(c => c.id === id);
  const level = own && levelOf(own.chapter);
  if (!level) return [];
  return sortChallenges(list.filter(c => levelOf(c.chapter) === level)).map(c => c.id);
}

/** Where a challenge sits inside its level: the level, its chapter number there, and its place in the level's play order. */
export interface ChallengePlace { level: LevelId; levelName: string; chapterNumber: number; n: number; total: number; nextId: string | null }

export function challengePlaces<T extends Placed>(levels: ArcadeLevel[], chapters: ArcadeChapter[], list: T[]): Record<string, ChallengePlace> {
  const places: Record<string, ChallengePlace> = {};
  for (const level of levels) {
    const own = chapters.filter(c => c.level === level.id);
    const ids = sortChallenges(list.filter(c => own.some(ch => ch.id === c.chapter)));
    ids.forEach((c, i) => {
      places[c.id] = {
        level: level.id, levelName: level.name, chapterNumber: own.findIndex(ch => ch.id === c.chapter) + 1,
        n: i + 1, total: ids.length, nextId: ids[i + 1]?.id ?? null,
      };
    });
  }
  return places;
}

export function publicTest({ id, rows, expected }: ChallengeTest): PublicTest {
  return { id, rows, expected };
}

export function publicChallenge({ answer: _answer, tests, ...rest }: Challenge): PublicChallenge {
  return {
    ...rest,
    tests: tests.filter(t => t.visible).map(publicTest),
    hiddenTests: tests.filter(t => !t.visible).map(t => t.id),
  };
}
