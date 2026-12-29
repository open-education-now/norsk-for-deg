/** When a lesson counts as completed – the same on the PC server and in the phone app. */
export const LESSON_PASS_ACCURACY = 0.6;
/** From here on a lesson is firm. Below, the person is advised (never forced) to repeat the open exercises first (1.11.0). */
export const LESSON_FIRM_ACCURACY = 0.8;

/** Completed, but with gaps: the open exercises are offered again. */
export const isShaky = (accuracy: number | null, open: number): boolean => open > 0 && accuracy !== null && accuracy < LESSON_FIRM_ACCURACY;

/** Sentence for the summary of a completed lesson, with a leading space; empty if the lesson is firm. */
export const firmNote = (accuracy: number | null, open: number): string =>
  isShaky(accuracy, open) ? ' Sicher sitzt eine Lektion erst ab etwa 80 % – übe die offenen Aufgaben am besten noch einmal, bevor du weitergehst.' : '';
