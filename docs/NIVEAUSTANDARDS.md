# Level standards for the lessons

As of 2026-12-02 · applies from version 0.7.0

Since 1.14.0 the length of the reading texts is checked for the German course as well (`tests/unit/german-course.test.ts`); a text may have two parts, both count.

The target values for the scope of every lesson are in `src/content/standards.ts` and are checked for all lessons by
`tests/unit/content-levels.test.ts`. This document explains where they come from.

## Sources

1. **Common European Framework of Reference for Languages (CEFR), Companion Volume 2020**, Council of Europe.
   Describes the levels Pre-A1 to C2 with „can do“ descriptors for reading, listening, speaking, writing and mediation.
   <https://rm.coe.int/16809ea0d4>
2. **Læreplan i norsk for voksne innvandrere**, adopted by the Norwegian Ministry of Education on 2021-06-20
   (curriculum for Norwegian for adult immigrants, levels A1–B2, structured into lytte, lese, skrive, muntlig).
   <https://cdn.sanity.io/files/dc7vqrwe/production/cd00af972130453b1cb9ee655e64ac4a16923d49.pdf>
3. **Cambridge English: Guided learning hours** – guideline values for study hours per level (A1 approx. 90–100,
   A2 approx. 180–200, B1 approx. 350–400, B2 approx. 500–600, C1 approx. 700–800 hours).
   <https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours>
4. **Milton & Alexiou (2009): Vocabulary size and the Common European Framework of Reference for Languages** –
   measured vocabulary sizes of learners per CEFR level (e.g. French: A1 < 1,160, A2 ≈ 1,650, B1 ≈ 2,400 words).
   <https://www.enl.auth.gr/gala/14th/Papers/English%20papers/Milton&Alexiou.pdf>

## What the standards say about texts (reading)

| Level | Norwegian curriculum 2021 (paraphrased) | Target length of the reading text per lesson |
| --- | --- | --- |
| A0 (Pre-A1) | – (CEFR: single words, signs, very short messages) | 25–60 words |
| A1 | short, very simple texts about familiar everyday topics; short messages and notes | 60–110 words |
| A2 | short, simple texts about oneself, surroundings, education, working and social life | 120–190 words |
| B1 | relatively simple texts with satisfactory understanding, also work, society, own interests | 200–300 words |
| B2 | complex texts of different text types on general topics and one's own field | 300–420 words |
| C1 | (CEFR) long, demanding texts, including implicit meanings | 400–560 words |

The lengths are our own interpretation: the curriculum gives no word counts but describes text types and
complexity. The ranges follow typical exam and textbook texts of each level and fit into a lesson of 15–35 minutes.

## Target values per lesson

| Level | Vocabulary | Exercises | Questions about the reading text |
| --- | --- | --- | --- |
| A0 | ≥ 15 | ≥ 12 | ≥ 1 |
| A1 | ≥ 20 | ≥ 12 | ≥ 2 |
| A2 | ≥ 22 | ≥ 12 | ≥ 2 |
| B1 | ≥ 24 | ≥ 12 | ≥ 3 |
| B2 | ≥ 24 | ≥ 12 | ≥ 3 |
| C1 | ≥ 24 | ≥ 12 | ≥ 3 |

## What this honestly means

- **Vocabulary:** with around 1,030 words across all 46 lessons the app covers a core vocabulary. According to Milton
  that is enough for A1; higher levels need a multiple of it – which requires own reading, listening, own words in the
  dictionary and **more lessons per level** (open point in the backlog).
- **Study time:** together with reviews, the lessons make up only part of the study hours Cambridge gives per level.
  The app is a building block, not a complete course up to C1.
- **Curriculum:** the topics follow the areas of the Norwegian curriculum (everyday life, housing, health, work,
  authorities, society). A formal coverage of all competence goals has not been checked.
- **Language quality:** all texts were created editorially and **not proofread by a native speaker**.
