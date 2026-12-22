/**
 * Versioned SQL migrations (DATA-01). Only append new migrations,
 * never change existing ones. Content and user data are separate.
 */
export interface Migration {
  id: number;
  name: string;
  sql: string;
}

export const migrations: Migration[] = [
  {
    id: 1,
    name: 'init',
    sql: `
-- ───────────── Nutzer & Authentifizierung ─────────────
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE auth_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX idx_auth_sessions_user ON auth_sessions(user_id);

CREATE TABLE profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'de',
  target_level TEXT NOT NULL DEFAULT 'B2',
  start_level TEXT NOT NULL DEFAULT 'A0',
  goal TEXT NOT NULL DEFAULT '',
  interests TEXT NOT NULL DEFAULT '[]',
  profession TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE user_settings (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  ai_mode TEXT NOT NULL DEFAULT 'balanced' CHECK (ai_mode IN ('economy','balanced','intensive')),
  correction_mode TEXT NOT NULL DEFAULT 'immediate' CHECK (correction_mode IN ('immediate','end','on_request')),
  monthly_budget_usd REAL NOT NULL DEFAULT 5,
  default_minutes INTEGER NOT NULL DEFAULT 15,
  max_new_cards INTEGER NOT NULL DEFAULT 15,
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light','dark','system')),
  font_scale REAL NOT NULL DEFAULT 1,
  reduced_motion INTEGER NOT NULL DEFAULT 0,
  tts_enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

-- ───────────── Inhalte (redaktionell, versioniert) ─────────────
CREATE TABLE content_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE skills (
  id TEXT PRIMARY KEY,
  level TEXT NOT NULL,
  area TEXT NOT NULL,
  title TEXT NOT NULL,
  prerequisite_ids TEXT NOT NULL DEFAULT '[]'
);
CREATE TABLE lessons (
  id TEXT PRIMARY KEY,
  level TEXT NOT NULL,
  sort INTEGER NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  topic TEXT NOT NULL,
  skill_ids TEXT NOT NULL,
  objectives TEXT NOT NULL,
  prerequisite_ids TEXT NOT NULL,
  estimated_minutes INTEGER NOT NULL,
  intro TEXT NOT NULL,
  examples TEXT NOT NULL,
  reading TEXT,
  vocabulary_ids TEXT NOT NULL,
  grammar_topic_ids TEXT NOT NULL,
  exercise_ids TEXT NOT NULL,
  summary TEXT NOT NULL,
  content_version INTEGER NOT NULL
);
CREATE TABLE grammar_topics (
  id TEXT PRIMARY KEY,
  level TEXT NOT NULL,
  sort INTEGER NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  skill_id TEXT NOT NULL REFERENCES skills(id),
  unlock_lesson_id TEXT NOT NULL REFERENCES lessons(id),
  rule TEXT NOT NULL,
  explanation TEXT NOT NULL,
  contrast TEXT NOT NULL,
  examples TEXT NOT NULL,
  common_errors TEXT NOT NULL,
  exercise_ids TEXT NOT NULL,
  content_version INTEGER NOT NULL
);
CREATE TABLE exercises (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  level TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  area TEXT NOT NULL,
  objective TEXT NOT NULL,
  instruction TEXT NOT NULL,
  payload TEXT NOT NULL,
  solution TEXT NOT NULL,
  hints TEXT NOT NULL,
  explanation TEXT NOT NULL,
  difficulty INTEGER NOT NULL,
  source TEXT NOT NULL,
  error_category TEXT NOT NULL,
  lesson_id TEXT,
  grammar_topic_id TEXT,
  owner_user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  active INTEGER NOT NULL DEFAULT 1,
  content_version INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_exercises_lesson ON exercises(lesson_id);
CREATE INDEX idx_exercises_grammar ON exercises(grammar_topic_id);
CREATE INDEX idx_exercises_owner ON exercises(owner_user_id);

CREATE TABLE vocabulary (
  id TEXT PRIMARY KEY,
  lemma TEXT NOT NULL,
  pos TEXT NOT NULL,
  gender TEXT,
  meaning_de TEXT NOT NULL,
  forms TEXT NOT NULL DEFAULT '[]',
  examples TEXT NOT NULL DEFAULT '[]',
  topic TEXT NOT NULL,
  level TEXT NOT NULL,
  lesson_id TEXT,
  note TEXT,
  source TEXT NOT NULL DEFAULT 'seed' CHECK (source IN ('seed','user','tutor')),
  owner_user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_vocab_lemma ON vocabulary(lemma);
CREATE INDEX idx_vocab_owner ON vocabulary(owner_user_id);

-- ───────────── Lernfortschritt (Nutzerdaten) ─────────────
CREATE TABLE user_vocabulary (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vocabulary_id TEXT NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
  note TEXT NOT NULL DEFAULT '',
  added_from TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, vocabulary_id)
);
CREATE TABLE lesson_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id),
  status TEXT NOT NULL CHECK (status IN ('in_progress','completed')),
  accuracy REAL,
  completed_at TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
);
CREATE TABLE cards (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vocabulary_id TEXT NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('de_no','no_de')),
  state TEXT NOT NULL,
  stability REAL NOT NULL,
  difficulty REAL NOT NULL,
  due_at TEXT NOT NULL,
  last_review_at TEXT,
  reps INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  scheduled_days INTEGER NOT NULL DEFAULT 0,
  suspended INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  UNIQUE (user_id, vocabulary_id, direction)
);
CREATE INDEX idx_cards_due ON cards(user_id, due_at);
CREATE TABLE reviews (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  session_id TEXT,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 4),
  typed_answer TEXT,
  elapsed_days INTEGER NOT NULL,
  scheduled_days INTEGER NOT NULL,
  state_before TEXT NOT NULL,
  state_after TEXT NOT NULL,
  reviewed_at TEXT NOT NULL,
  UNIQUE (user_id, request_id)
);
CREATE INDEX idx_reviews_card ON reviews(card_id);

CREATE TABLE learning_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('active','paused','completed','abandoned')),
  mode TEXT NOT NULL,
  planned_minutes INTEGER NOT NULL,
  steps TEXT NOT NULL,
  step_results TEXT NOT NULL DEFAULT '{}',
  cursor INTEGER NOT NULL DEFAULT 0,
  active_seconds INTEGER NOT NULL DEFAULT 0,
  reasons TEXT NOT NULL DEFAULT '[]',
  planner_source TEXT NOT NULL DEFAULT 'rules',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  completed_at TEXT
);
CREATE INDEX idx_sessions_user ON learning_sessions(user_id, status);

CREATE TABLE attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id TEXT REFERENCES learning_sessions(id) ON DELETE SET NULL,
  exercise_id TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,
  answer TEXT NOT NULL,
  result TEXT NOT NULL,
  score REAL NOT NULL,
  feedback TEXT NOT NULL,
  graded_by TEXT NOT NULL CHECK (graded_by IN ('rules','ai','user')),
  overridden INTEGER NOT NULL DEFAULT 0,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  UNIQUE (user_id, request_id)
);
CREATE INDEX idx_attempts_user_ex ON attempts(user_id, exercise_id, created_at);

CREATE TABLE mastery (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL,
  area TEXT NOT NULL,
  weighted_correct REAL NOT NULL,
  weighted_total REAL NOT NULL,
  attempts INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, skill_id, area)
);

CREATE TABLE error_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attempt_id TEXT REFERENCES attempts(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('exercise','tutor','writing')),
  category TEXT NOT NULL,
  skill_id TEXT,
  original TEXT NOT NULL,
  correction TEXT NOT NULL,
  explanation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved','dismissed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_errors_user ON error_events(user_id, status, created_at);

-- ───────────── KI ─────────────
CREATE TABLE conversations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'free',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user','assistant','system_note')),
  content TEXT NOT NULL,
  structured TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_messages_conv ON messages(conversation_id, created_at);

CREATE TABLE generated_content (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  cache_key TEXT NOT NULL,
  payload TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  validation_status TEXT NOT NULL CHECK (validation_status IN ('valid','invalid')),
  validation_errors TEXT,
  model TEXT NOT NULL,
  disabled INTEGER NOT NULL DEFAULT 0,
  reported INTEGER NOT NULL DEFAULT 0,
  report_note TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_generated_cache ON generated_content(user_id, kind, cache_key);

CREATE TABLE usage_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  feature TEXT NOT NULL,
  model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  est_cost_usd REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_usage_user ON usage_events(user_id, created_at);
`,
  },
  {
    id: 2,
    name: 'tutor_language',
    sql: `ALTER TABLE user_settings ADD COLUMN tutor_language TEXT NOT NULL DEFAULT 'de' CHECK (tutor_language IN ('de','mixed','no'));`,
  },
  {
    id: 3,
    name: 'user_admin',
    // The first account created becomes admin (user management in the settings)
    sql: `ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0 CHECK (is_admin IN (0,1));
UPDATE users SET is_admin = 1 WHERE id = (SELECT id FROM users ORDER BY created_at, rowid LIMIT 1);`,
  },
  {
    id: 4,
    name: 'practice_sets_and_user_texts',
    // Practice sets for listening/speaking; own reading texts (L-01, import)
    sql: `ALTER TABLE exercises ADD COLUMN practice_id TEXT;
CREATE INDEX idx_exercises_practice ON exercises(practice_id);
CREATE TABLE user_texts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  analysis TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_user_texts_user ON user_texts(user_id, created_at);`,
  },
  {
    id: 5,
    name: 'conversation_scenario',
    // Conversation exercises (role plays, speaking scenarios) with a fixed scenario in the system prompt
    sql: `ALTER TABLE conversations ADD COLUMN scenario TEXT;`,
  },
  {
    id: 6,
    name: 'onboarding_daily_goal_placement',
    // Welcome flow, daily goal, placement test (DID-05). Anyone who has already practised
    // counts as set up and does not see the welcome flow.
    sql: `ALTER TABLE profiles ADD COLUMN onboarded_at TEXT;
UPDATE profiles SET onboarded_at = updated_at
 WHERE user_id IN (SELECT user_id FROM attempts UNION SELECT user_id FROM reviews UNION SELECT user_id FROM learning_sessions);
ALTER TABLE user_settings ADD COLUMN daily_goal_minutes INTEGER NOT NULL DEFAULT 10;
ALTER TABLE lesson_progress ADD COLUMN placed INTEGER NOT NULL DEFAULT 0;
CREATE TABLE placement_tests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('active','finished','applied','cancelled')),
  state TEXT NOT NULL,
  result_level TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_placement_user ON placement_tests(user_id, created_at);`,
  },
  {
    id: 7,
    name: 'ui_language',
    // Default interface language (German/English)
    sql: `ALTER TABLE user_settings ADD COLUMN ui_language TEXT NOT NULL DEFAULT 'de' CHECK (ui_language IN ('de','en'));`,
  },
  {
    id: 8,
    name: 'lesson_check',
    // Competence check a few days after completing a lesson (DID-05). Lessons already completed get it
    // 3 days after their completion; lessons skipped via placement do not.
    sql: `ALTER TABLE lesson_progress ADD COLUMN check_due_at TEXT;
ALTER TABLE lesson_progress ADD COLUMN check_passed_at TEXT;
ALTER TABLE lesson_progress ADD COLUMN check_attempts INTEGER NOT NULL DEFAULT 0;
UPDATE lesson_progress SET check_due_at = strftime('%Y-%m-%dT%H:%M:%fZ', completed_at, '+3 days')
 WHERE status = 'completed' AND placed = 0 AND completed_at IS NOT NULL;`,
  },
  {
    id: 9,
    name: 'vocabulary_relations',
    // Synonyms and antonyms in the dictionary (V-02, 0.14.0); filled from content/relations.ts during the seed
    sql: `ALTER TABLE vocabulary ADD COLUMN synonyms TEXT NOT NULL DEFAULT '[]';
ALTER TABLE vocabulary ADD COLUMN antonyms TEXT NOT NULL DEFAULT '[]';`,
  },
  {
    id: 10,
    name: 'tutor_language_auto',
    // „Automatic by level“ (DID-02, 0.14.0): up to A2 German, B1 bilingual, from B2 Norwegian.
    // Own column because tutor_language is restricted to de/mixed/no by CHECK; the fixed choice is kept.
    sql: `ALTER TABLE user_settings ADD COLUMN tutor_language_auto INTEGER NOT NULL DEFAULT 0;`,
  },
  {
    id: 11,
    name: 'app_tour',
    // Short app tour after the welcome flow (0.17.0). Accounts that already completed the welcome flow have
    // been using the app for a while – they do not get the tour (it can be started again in the settings).
    sql: `ALTER TABLE profiles ADD COLUMN tour_done_at TEXT;
UPDATE profiles SET tour_done_at = onboarded_at WHERE onboarded_at IS NOT NULL;`,
  },
  {
    id: 12,
    name: 'welcome_completed',
    // 0.21.0: welcome flow really completed (not skipped). As long as it is not, the language page and the welcome
    // flow appear again on every start. Accounts that were onboarded before count as completed (no nagging).
    sql: `ALTER TABLE profiles ADD COLUMN welcome_done_at TEXT;
UPDATE profiles SET welcome_done_at = onboarded_at WHERE onboarded_at IS NOT NULL;`,
  },
  {
    id: 13,
    name: 'ui_language_norwegian',
    // 1.1.0: the German course explains in English or Norwegian – „no“ becomes an allowed interface language. SQLite cannot
    // change a CHECK, so the table is copied once (columns and defaults unchanged, nothing references it).
    sql: `CREATE TABLE user_settings_new (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  ai_mode TEXT NOT NULL DEFAULT 'balanced' CHECK (ai_mode IN ('economy','balanced','intensive')),
  correction_mode TEXT NOT NULL DEFAULT 'immediate' CHECK (correction_mode IN ('immediate','end','on_request')),
  monthly_budget_usd REAL NOT NULL DEFAULT 5,
  default_minutes INTEGER NOT NULL DEFAULT 15,
  max_new_cards INTEGER NOT NULL DEFAULT 15,
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light','dark','system')),
  font_scale REAL NOT NULL DEFAULT 1,
  reduced_motion INTEGER NOT NULL DEFAULT 0,
  tts_enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL,
  tutor_language TEXT NOT NULL DEFAULT 'de' CHECK (tutor_language IN ('de','mixed','no')),
  daily_goal_minutes INTEGER NOT NULL DEFAULT 10,
  ui_language TEXT NOT NULL DEFAULT 'de' CHECK (ui_language IN ('de','en','no')),
  tutor_language_auto INTEGER NOT NULL DEFAULT 0
);
INSERT INTO user_settings_new (user_id, ai_mode, correction_mode, monthly_budget_usd, default_minutes, max_new_cards, theme, font_scale, reduced_motion, tts_enabled, updated_at, tutor_language, daily_goal_minutes, ui_language, tutor_language_auto) SELECT user_id, ai_mode, correction_mode, monthly_budget_usd, default_minutes, max_new_cards, theme, font_scale, reduced_motion, tts_enabled, updated_at, tutor_language, daily_goal_minutes, ui_language, tutor_language_auto FROM user_settings;
DROP TABLE user_settings;
ALTER TABLE user_settings_new RENAME TO user_settings;`,
  },
  {
    id: 14,
    name: 'free_practice',
    // 1.5.0 „Freies Üben“: chosen lessons and kind of exercise, so that extending and swapping stay within the choice
    sql: `ALTER TABLE learning_sessions ADD COLUMN selection TEXT;`,
  },
];
