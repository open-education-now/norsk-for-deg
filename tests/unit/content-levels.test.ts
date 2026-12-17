/**
 * Scope per lesson according to public level standards (src/content/standards.ts, docs/NIVEAUSTANDARDS.md).
 */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadContent } from '../../src/content/index.ts';
import { LEVEL_STANDARDS, wordCount } from '../../src/content/standards.ts';

const content = loadContent();

for (const l of content.lessons) {
  test(`Lektion ${l.id} (${l.level}) erfüllt den Mindestumfang`, () => {
    const std = LEVEL_STANDARDS[l.level];
    assert.ok(l.vocabularyIds.length >= std.vocab, `Wortschatz ${l.vocabularyIds.length} < ${std.vocab}`);
    assert.ok(l.exercises.length >= std.exercises, `Übungen ${l.exercises.length} < ${std.exercises}`);
    assert.ok(l.reading, 'Lesetext fehlt');
    const words = wordCount(l.reading.text);
    assert.ok(words >= std.readingWords[0] && words <= std.readingWords[1], `Lesetext ${words} Wörter, Ziel ${std.readingWords.join('–')}`);
    const questions = l.exercises.filter((e) => e.area === 'reading' && e.type === 'multiple_choice' && /Lies/.test(JSON.stringify(e.payload)));
    assert.ok(questions.length >= std.readingQuestions, `Leseverstehen ${questions.length} < ${std.readingQuestions}`);
    // every vocabulary item of the lesson belongs to the same level
    const vocab = content.vocabulary.filter((v) => l.vocabularyIds.includes(v.id));
    assert.ok(vocab.every((v) => v.level === l.level), 'Vokabel mit abweichendem Niveau');
  });
}
