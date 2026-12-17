/** Practice id of the form training the client asks for; resolved to the sets per lesson. */
export const FORMS_PRACTICE = 'forms';
export const formsPracticeId = (lessonId: string): string => `${FORMS_PRACTICE}.${lessonId}`;
