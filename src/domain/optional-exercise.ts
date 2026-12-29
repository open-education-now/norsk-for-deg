/**
 * Exercises that are an extra of a lesson (0.30.0): listening, speaking and dictation exercises added to lessons
 * (ids `<lesson>.h1`, `.s1`, `.d1`). A lesson can be finished without them – who cannot listen or speak right now
 * is not held up. A pure rule about the id, used by the lesson evaluation on the server and in the phone app;
 * it lives here so that the client does not load course content for it (CLAUDE.md, rule 1).
 */
export const isOptionalExercise = (id: string): boolean => /^[abc][0-9]-[0-9]{2}\.(h|s|d)[0-9]+$/.test(id);
