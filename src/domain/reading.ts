/** Reading text of a lesson. `more` = a second part of another text type (reply, minutes, …) with its own title and recording (1.14.0). */
export interface ReadingPart {
  title: string;
  text: string;
  translation: string;
}
export interface LessonReading extends ReadingPart {
  more?: ReadingPart | undefined;
}

/** All parts of a reading text in the order in which they are read. */
export function readingParts(reading: LessonReading): ReadingPart[] {
  return reading.more ? [reading, reading.more] : [reading];
}

/** Both parts as one text, for places that show the text without look-up and translation (placement test). */
export function wholeReading(reading: { title: string; text: string; more?: { title: string; text: string } | undefined }): { title: string; text: string } {
  return { title: reading.title, text: reading.more ? `${reading.text}\n\n${reading.more.title}\n${reading.more.text}` : reading.text };
}
