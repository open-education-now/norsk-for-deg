/**
 * Conversation exercises for the AI tutor (KI-04, S-02): role plays from „Norwegen“ and
 * scenarios from „Sprechen“. The scenario is resolved from the content on the server when the conversation
 * is created and stored with the conversation – it is then in the system prompt for every
 * answer instead of only being the first chat message in the history.
 */
import * as z from 'zod';
import { levelSchema } from '../../domain/exercise-schema.ts';
import { loadContent } from '../../content/index.ts';

export const scenarioSchema = z.object({
  id: z.string(),
  kind: z.enum(['roleplay', 'free', 'exam']),
  title: z.string(),
  level: levelSchema,
  prompt: z.string(),
});
export type Scenario = z.infer<typeof scenarioSchema>;

/** IDs: `no:<roleplay>` (Norway page) or `sp:<scenario>` (speaking page). */
export function findScenario(id: string): Scenario | null {
  const content = loadContent();
  const [source, key] = id.split(':', 2);
  if (source === 'no') {
    for (const w of content.norway) {
      const r = w.roleplays.find((x) => x.id === key);
      if (r) return { id, kind: 'roleplay', title: r.title, level: r.level, prompt: r.prompt };
    }
  }
  if (source === 'sp') {
    const s = content.speakingScenarios.find((x) => x.id === key);
    if (s) return { id, kind: s.kind === 'guided' ? 'roleplay' : s.kind, title: s.title, level: s.level, prompt: s.prompt };
  }
  return null;
}

export function parseScenario(raw: string | null | undefined): Scenario | null {
  if (!raw) return null;
  try {
    const r = scenarioSchema.safeParse(JSON.parse(raw));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}
