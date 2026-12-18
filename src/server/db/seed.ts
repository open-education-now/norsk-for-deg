/**
 * Seed of the editorial content (idempotent). User data is never changed.
 * With a new CONTENT_VERSION the content is updated via upsert; removed
 * seed exercises are deactivated instead of deleted (history is kept).
 */
import { course } from '../../course/current.ts';
import { type Db, json } from './database.ts';

export function seedContent(db: Db, force = false): { seeded: boolean; version: number } {
  const CONTENT_VERSION = course().contentVersion;
  const current = db.get<{ value: string }>("SELECT value FROM content_meta WHERE key = 'content_version'");
  if (!force && current && Number(current.value) >= CONTENT_VERSION) return { seeded: false, version: Number(current.value) };
  const c = course().loadContent();
  const now = new Date().toISOString();
  db.tx(() => {
    for (const s of c.skills) {
      db.run(
        `INSERT INTO skills (id, level, area, title, prerequisite_ids) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET level=excluded.level, area=excluded.area, title=excluded.title, prerequisite_ids=excluded.prerequisite_ids`,
        s.id, s.level, s.area, s.title, json.str(s.prerequisiteIds),
      );
    }
    for (const l of c.lessons) {
      db.run(
        `INSERT INTO lessons (id, level, sort, title, subtitle, topic, skill_ids, objectives, prerequisite_ids, estimated_minutes, intro, examples, reading, vocabulary_ids, grammar_topic_ids, exercise_ids, summary, content_version)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET level=excluded.level, sort=excluded.sort, title=excluded.title, subtitle=excluded.subtitle, topic=excluded.topic,
           skill_ids=excluded.skill_ids, objectives=excluded.objectives, prerequisite_ids=excluded.prerequisite_ids, estimated_minutes=excluded.estimated_minutes,
           intro=excluded.intro, examples=excluded.examples, reading=excluded.reading, vocabulary_ids=excluded.vocabulary_ids,
           grammar_topic_ids=excluded.grammar_topic_ids, exercise_ids=excluded.exercise_ids, summary=excluded.summary, content_version=excluded.content_version`,
        l.id, l.level, l.order, l.title, l.subtitle, l.topic, json.str(l.skillIds), json.str(l.objectives), json.str(l.prerequisiteIds), l.estimatedMinutes,
        json.str(l.intro), json.str(l.examples), l.reading ? json.str(l.reading) : null, json.str(l.vocabularyIds), json.str(l.grammarTopicIds),
        json.str(l.exercises.map((e) => e.id)), l.summary, CONTENT_VERSION,
      );
    }
    for (const g of c.grammar) {
      db.run(
        `INSERT INTO grammar_topics (id, level, sort, title, category, skill_id, unlock_lesson_id, rule, explanation, contrast, examples, common_errors, exercise_ids, content_version)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET level=excluded.level, sort=excluded.sort, title=excluded.title, category=excluded.category, skill_id=excluded.skill_id,
           unlock_lesson_id=excluded.unlock_lesson_id, rule=excluded.rule, explanation=excluded.explanation, contrast=excluded.contrast,
           examples=excluded.examples, common_errors=excluded.common_errors, exercise_ids=excluded.exercise_ids, content_version=excluded.content_version`,
        g.id, g.level, g.order, g.title, g.category, g.skillId, g.unlockLessonId, g.rule, json.str(g.explanation), g.contrast,
        json.str(g.examples), json.str(g.commonErrors), json.str(g.exercises.map((e) => e.id)), CONTENT_VERSION,
      );
    }
    const seedIds = new Set<string>();
    for (const e of c.exercises) {
      seedIds.add(e.id);
      db.run(
        `INSERT INTO exercises (id, type, level, skill_id, area, objective, instruction, payload, solution, hints, explanation, difficulty, source, error_category, lesson_id, grammar_topic_id, practice_id, owner_user_id, active, content_version, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'seed', ?, ?, ?, ?, NULL, 1, ?, ?)
         ON CONFLICT(id) DO UPDATE SET type=excluded.type, level=excluded.level, skill_id=excluded.skill_id, area=excluded.area, objective=excluded.objective,
           instruction=excluded.instruction, payload=excluded.payload, solution=excluded.solution, hints=excluded.hints, explanation=excluded.explanation,
           difficulty=excluded.difficulty, error_category=excluded.error_category, lesson_id=excluded.lesson_id, grammar_topic_id=excluded.grammar_topic_id, practice_id=excluded.practice_id,
           active=1, content_version=excluded.content_version`,
        e.id, e.type, e.level, e.skillId, e.area, e.objective, e.instruction, json.str(e.payload), json.str(e.solution), json.str(e.hints),
        e.explanation, e.difficulty, e.errorCategory, e.lessonId, e.grammarTopicId, e.practiceId, CONTENT_VERSION, now,
      );
    }
    for (const row of db.all<{ id: string }>("SELECT id FROM exercises WHERE source = 'seed'")) {
      if (!seedIds.has(row.id)) db.run('UPDATE exercises SET active = 0 WHERE id = ?', row.id);
    }
    for (const v of c.vocabulary) {
      db.run(
        `INSERT INTO vocabulary (id, lemma, pos, gender, meaning_de, forms, examples, topic, level, lesson_id, note, source, owner_user_id, created_at, synonyms, antonyms)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'seed', NULL, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET lemma=excluded.lemma, pos=excluded.pos, gender=excluded.gender, meaning_de=excluded.meaning_de, forms=excluded.forms,
           examples=excluded.examples, topic=excluded.topic, level=excluded.level, lesson_id=excluded.lesson_id, note=excluded.note,
           synonyms=excluded.synonyms, antonyms=excluded.antonyms`,
        v.id, v.lemma, v.pos, v.gender, v.meaningDe, json.str(v.forms), json.str(v.examples), v.topic, v.level, v.lessonId, v.note ?? null, now, json.str(v.synonyms ?? []), json.str(v.antonyms ?? []),
      );
    }
    db.run(
      "INSERT INTO content_meta (key, value) VALUES ('content_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      String(CONTENT_VERSION),
    );
  });
  return { seeded: true, version: CONTENT_VERSION };
}
