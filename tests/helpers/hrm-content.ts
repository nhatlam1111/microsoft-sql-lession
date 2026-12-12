import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import type { ExerciseFile } from '../../src/lib/exercise-types';
import { exerciseFileSchema } from '../../src/lib/exercises';
import { lessonSchema } from '../../src/lib/lesson-schema';

/** Read the staged pair when present, or the site's pair after the move. */
export function hrmLesson(num: string): { body: string; file: ExerciseFile } {
  const [level, index] = num.split('.');
  const roots = [join('docs', 'superpowers', 'staging', 'hrm', `phan-${level}`), join('src', 'content')];
  for (const root of roots) {
    const lessons = join(root, 'lessons');
    if (!existsSync(lessons)) continue;
    const candidates = readdirSync(lessons).filter(name => name.startsWith(`${level}-${index}-`) && name.endsWith('.mdx'));
    if (candidates.length === 0) continue;
    if (candidates.length > 1) throw new Error(`${root}: nhiều bài mang số ${num}`);

    const [name] = candidates;
    const slug = name.slice(0, -4);
    const source = readFileSync(join(lessons, name), 'utf8');
    const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!frontmatter) throw new Error(`${slug}: thiếu đầu file MDX`);
    const lesson = lessonSchema.parse(parse(frontmatter[1]));
    if (lesson.num !== num) throw new Error(`${slug}: đầu file ghi ${lesson.num}, cần ${num}`);
    const file = exerciseFileSchema.parse(parse(readFileSync(join(root, 'exercises', `${slug}.yaml`), 'utf8')));
    if (file.lesson !== slug) throw new Error(`${slug}: YAML trỏ đến ${file.lesson}`);
    return { body: frontmatter[2], file };
  }
  throw new Error(`Thiếu bài ${num}`);
}
