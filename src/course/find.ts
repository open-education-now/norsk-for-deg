/** Look-ups in the content of the running course. Tasks may arrive in the language of the interface (handed over by a page). */
import type { GuidedDialogue } from '../content/dialogues.ts';
import type { WritingModel } from '../content/writing.ts';
import { course } from './current.ts';
import { loc } from './text.ts';

export const dialogueFor = (scenarioId: string): GuidedDialogue | null => course().dialogues.find((d) => d.scenarioId === scenarioId) ?? null;

export function writingModelFor(task: string): WritingModel | null {
  const t = task.trim();
  return course().writing.find((m) => m.tasks.some((x) => x === t || course().uiLangs.some((l) => loc(x, l) === t))) ?? null;
}
