# Language review of the Norwegian course „Norsk for Deg“ (0.30.1)

As of 2026-12-15. Goal of the owner: check all content at native-speaker level.

**This document covers the Norwegian course only.** It was written before the German course existed; the column „German“ below means
the German explanations and translations of the Norwegian course. **The German course „Deutsch für Dich“ (50 lessons, explanations in
English and Norwegian) has had no such complete reading pass** – it is checked by the automatic tests only, and neither a teacher of German
nor a native Norwegian speaker has read its content or the Norwegian interface (see „Not tested“ in `docs/BACKLOG.md` and „Honest notes“ in
the README).

**What this review is – and is not.** Every text was read completely once by the AI assistant that also helps to build the app, with a
native speaker's standard in mind. **No native speaker was involved.** The review finds mistakes and unidiomatic wording, but it cannot
replace the judgement of a Norwegian.

## Scope

| Read completely | Norwegian | German | English |
| --- | --- | --- | --- |
| 46 lessons A0–C1 (introduction, examples, reading texts, exercises, summaries) | yes | yes | yes |
| Grammar topics with exercises | yes | yes | yes |
| Dictionary | yes | yes | yes |
| Listening, speaking, Norskprøve, writing models, guided dialogues, stories, Advent calendar, culture | yes | yes | yes |
| Translations of the solution sentences | – | yes | yes |

Not checked: the recordings by ear (only length and completeness), the interface texts of the app, texts the AI tutor writes itself.

A second reading covered the reading texts and example sentences of B1–C1 and of the eight new everyday lessons (7 more corrections).
With the English interface, 102 pages were opened and searched for German text: none left.

## What was found (types, with examples)

- **Norwegian:** missing „det“ („I stua står det en sofa“), habits with the wrong form („på mandager“), comma before the closing quotation
  mark, „passe som hånd i hanske“ instead of „gå som“, „beklaget“ instead of „beklaget seg“, „60 prosents stilling“, outdated
  „fritt behandlingsvalg“ → „fritt sykehusvalg“.
- **Grammar explanations** that were wrong or too absolute (reflexive verbs, „vil“ for the future, adjectives in -sk).
- **German:** wrong translations of solution sentences („ei søster“ as „keine Schwester“, „sin“ as „kein“), missing commas, floors
  (tredje etasje = zweiter Stock).
- **English:** explanations that compared with German although the reader speaks English („exactly like in German“, „ch“ as in „ich“),
  German words left in the text, wrong meanings („cannot come“ where „ikke“ was meant), about 750 entries corrected (some of them only superfluous quotation marks).
- **Program error:** texts with several paragraphs, dialogues and grammar tables were looked up line by line, so their English version was
  not found and the German one was shown. Answer options such as „80 Kronen“ or „Nur Bokmål darf gesprochen werden.“ had no English at all, and about 45 word meanings
  („Käse“, „Familie“, „er“) were shown in German because they look Norwegian to the detection.

## Guards

`tests/unit/language-review.test.ts` keeps the found mistakes from coming back: punctuation and grammar traps, „ei“ ≠ „kein“, no code or
German words in the English texts, every reading translation and every answer option is English in the English interface.

## Recommended for a native speaker

1. Reading texts and dialogues B1–C1 (idiom and tone), 2. the eight new everyday lessons, 3. the recordings by ear, 4. the idioms lesson.
