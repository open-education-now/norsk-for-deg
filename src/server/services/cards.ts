/** Flashcards with FSRS (V-01): create, query, rate – idempotent and separated by direction. */
import { defaultUiLang } from '../../course/current.ts';
import type { UiLang } from '../../course/types.ts';
import { endOfDay, startOfDay } from '../../domain/day.ts';
import { fsrsScheduler, RATING_LABELS, type FsrsCard, type Rating } from '../../domain/fsrs.ts';
import { checkCard, gapForCard, type CardCheck } from '../../domain/gap-cards.ts';
import { type Db, json } from '../db/database.ts';
import { HttpError } from '../http.ts';
import { newId, nowIso } from '../util.ts';
import { displayLemma, rowToVocab, type VocabRow } from './content.ts';
import { course } from '../../course/current.ts';

export interface CardRow {
  id: string;
  user_id: string;
  vocabulary_id: string;
  direction: 'de_no' | 'no_de';
  state: string;
  stability: number;
  difficulty: number;
  due_at: string;
  last_review_at: string | null;
  reps: number;
  lapses: number;
  scheduled_days: number;
  suspended: number;
  [k: string]: string | number | null;
}

export function toFsrs(c: CardRow): FsrsCard {
  return {
    state: c.state as FsrsCard['state'],
    stability: c.stability,
    difficulty: c.difficulty,
    due: c.due_at,
    lastReview: c.last_review_at,
    reps: c.reps,
    lapses: c.lapses,
    scheduledDays: c.scheduled_days,
  };
}

/** Adds vocabulary to the personal dictionary and creates cards in both directions. */
export function addVocabularyToUser(db: Db, userId: string, vocabularyIds: string[], from: string): number {
  let created = 0;
  const now = new Date();
  const fresh = fsrsScheduler.newCard(now);
  for (const vid of vocabularyIds) {
    db.run('INSERT OR IGNORE INTO user_vocabulary (user_id, vocabulary_id, note, added_from, created_at) VALUES (?, ?, \'\', ?, ?)', userId, vid, from, nowIso(now));
    for (const direction of ['no_de', 'de_no'] as const) {
      const r = db.run(
        `INSERT OR IGNORE INTO cards (id, user_id, vocabulary_id, direction, state, stability, difficulty, due_at, last_review_at, reps, lapses, scheduled_days, suspended, created_at)
         VALUES (?, ?, ?, ?, 'new', 0, 0, ?, NULL, 0, 0, 0, 0, ?)`,
        newId(), userId, vid, direction, fresh.due, nowIso(now),
      );
      created += r.changes;
    }
  }
  return created;
}

/** Cards due today – by calendar day, not by the time of the last review (1.5.1). */
export function dueCardIds(db: Db, userId: string, now: Date, limit = 500): string[] {
  return db
    .all<{ id: string }>("SELECT id FROM cards WHERE user_id = ? AND suspended = 0 AND state != 'new' AND due_at <= ? ORDER BY due_at LIMIT ?", userId, endOfDay(now), limit)
    .map((r) => r.id);
}

/** 0.27.0: cards that are due next (not due yet, not new) – for „Wiederholen“ when nothing is due. */
export function upcomingCardIds(db: Db, userId: string, now: Date, limit = 60): string[] {
  return db
    .all<{ id: string }>("SELECT id FROM cards WHERE user_id = ? AND suspended = 0 AND state != 'new' AND due_at > ? ORDER BY due_at LIMIT ?", userId, endOfDay(now), limit)
    .map((r) => r.id);
}

/** New cards: the words of the lesson finished last come first (while they are fresh); recognition before writing. */
export function newCardIds(db: Db, userId: string, limit: number): string[] {
  return db
    .all<{ id: string }>(
      "SELECT id FROM cards WHERE user_id = ? AND suspended = 0 AND state = 'new' ORDER BY created_at DESC, CASE direction WHEN 'no_de' THEN 0 ELSE 1 END, id LIMIT ?",
      userId, limit,
    )
    .map((r) => r.id);
}

export function newCardsIntroducedToday(db: Db, userId: string, now: Date): number {
  const r = db.get<{ n: number }>(
    "SELECT COUNT(*) AS n FROM reviews WHERE user_id = ? AND reviewed_at >= ? AND json_extract(state_before, '$.state') = 'new'",
    userId, startOfDay(now),
  );
  return r?.n ?? 0;
}

function getCard(db: Db, userId: string, cardId: string): CardRow {
  const c = db.get<CardRow>('SELECT * FROM cards WHERE id = ? AND user_id = ?', cardId, userId);
  if (!c) throw new HttpError(404, 'Karte nicht gefunden.', 'not_found');
  return c;
}

function acceptedAnswers(direction: 'de_no' | 'no_de', v: ReturnType<typeof rowToVocab>, lang?: UiLang): string[] {
  if (direction === 'de_no') {
    const variants = new Set<string>([v.lemma, displayLemma(v)]);
    for (const part of (v.forms[0] ?? '').split('/')) if (part.trim()) variants.add(part.trim());
    if (v.lemma.startsWith('å ')) variants.add(v.lemma.slice(2));
    return [...variants];
  }
  // in English the English meaning also counts (0.16.1)
  return course().meaningAnswers(v.meaningDe, lang ?? defaultUiLang());
}

/** Front of a card – without solution (UE-03). `reviewed`: already rated in this step (domain/gap-cards.ts). */
export function cardFront(db: Db, userId: string, cardId: string, lang?: UiLang, reviewed = false) {
  const c = getCard(db, userId, cardId);
  const v = rowToVocab(db.get<VocabRow>('SELECT * FROM vocabulary WHERE id = ?', c.vocabulary_id) as VocabRow);
  const gap = gapForCard(c, v.examples, reviewed);
  return {
    cardId: c.id,
    direction: c.direction,
    isNew: c.state === 'new',
    prompt: c.direction === 'no_de' ? displayLemma(v) : v.meaningDe,
    promptLang: c.direction === 'no_de' ? course().tag : (lang ?? defaultUiLang()),
    pos: v.pos,
    hint: c.direction === 'de_no' && v.pos === 'subst' && !gap ? course().nounHint : null,
    gap: gap ? { before: gap.before, after: gap.after, de: gap.de } : null,
  };
}

/** Back + check of an optionally typed answer + interval preview. */
export function cardBack(db: Db, userId: string, cardId: string, typed: string | null, now: Date = new Date(), lang?: UiLang, reviewed = false) {
  const c = getCard(db, userId, cardId);
  const v = rowToVocab(db.get<VocabRow>('SELECT * FROM vocabulary WHERE id = ?', c.vocabulary_id) as VocabRow);
  const preview = fsrsScheduler.previewAll(toFsrs(c), now);
  const gap = gapForCard(c, v.examples, reviewed);
  const check: CardCheck | null = typed?.trim() ? checkCard(typed, acceptedAnswers(c.direction, v, lang), c.direction === 'no_de' ? 'de' : 'no', gap?.word) : null;
  return {
    cardId: c.id,
    answer: gap ? gap.word : c.direction === 'no_de' ? v.meaningDe : displayLemma(v),
    vocabulary: v,
    check,
    intervals: ([1, 2, 3, 4] as Rating[]).map((r) => ({ rating: r, label: RATING_LABELS[r], days: preview[r].ivl })),
  };
}

export interface ReviewResult {
  reviewId: string;
  cardId: string;
  rating: Rating;
  scheduledDays: number;
  dueAt: string;
  duplicate: boolean;
}

/** Rates a card (AC-03): changes FSRS state + due date; same requestId → no second review. */
export function reviewCard(db: Db, userId: string, input: { cardId: string; rating: Rating; requestId: string; sessionId: string | null; typed: string | null }, now: Date = new Date()): ReviewResult {
  const existing = db.get<{ id: string; card_id: string; rating: number; scheduled_days: number; state_after: string }>(
    'SELECT id, card_id, rating, scheduled_days, state_after FROM reviews WHERE user_id = ? AND request_id = ?',
    userId, input.requestId,
  );
  if (existing) {
    const after = json.parse<FsrsCard>(existing.state_after, {} as FsrsCard);
    return { reviewId: existing.id, cardId: existing.card_id, rating: existing.rating as Rating, scheduledDays: existing.scheduled_days, dueAt: after.due, duplicate: true };
  }
  return db.tx(() => {
    const c = getCard(db, userId, input.cardId);
    const before = toFsrs(c);
    const out = fsrsScheduler.review(before, input.rating, now);
    const id = newId();
    db.run(
      `UPDATE cards SET state = ?, stability = ?, difficulty = ?, due_at = ?, last_review_at = ?, reps = ?, lapses = ?, scheduled_days = ? WHERE id = ? AND user_id = ?`,
      out.card.state, out.card.stability, out.card.difficulty, out.card.due, out.card.lastReview, out.card.reps, out.card.lapses, out.card.scheduledDays, c.id, userId,
    );
    db.run(
      `INSERT INTO reviews (id, user_id, card_id, request_id, session_id, rating, typed_answer, elapsed_days, scheduled_days, state_before, state_after, reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, userId, c.id, input.requestId, input.sessionId, input.rating, input.typed?.slice(0, 200) ?? null, out.elapsedDays, out.scheduledDays, json.str(before), json.str(out.card), nowIso(now),
    );
    return { reviewId: id, cardId: c.id, rating: input.rating, scheduledDays: out.scheduledDays, dueAt: out.card.due, duplicate: false };
  });
}
