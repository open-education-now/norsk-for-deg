/**
 * Old answers, card reviews and sessions of the phone app are put away in pieces that are written once (1.7.0).
 * Before, every single answer saved the whole learning history again – 23 MB after three years of daily practice.
 *
 * Nothing is thrown away or summarised: in memory the learning data stay complete, so all rules, statistics and backups work as before.
 * Only the saved form is split: `data` keeps what is recent plus a list (`archive`) of the pieces, each piece has its own key.
 * A piece is never changed. If something old does change (an old answer graded differently), all pieces are written anew under new keys.
 * This file is pure calculation without IndexedDB; storage.ts reads and writes in one transaction.
 */

/** Lists that only grow at the end, with the number of recent entries that stay in `data`. */
export const RECENT = { attempts: 250, reviews: 250, sessions: 25 } as const;
type ListName = keyof typeof RECENT;
const NAMES = Object.keys(RECENT) as ListName[];
/** Entries per piece when a long history is put away at once. */
const PIECE = 500;

export const PIECE_PREFIX = 'old:';
export interface Piece {
  key: string;
  list: ListName;
  count: number;
}
type State = Record<string, unknown> & { archive?: Piece[] };

export interface Packed {
  /** What is saved under `data`. */
  data: State;
  /** New pieces. */
  write: { key: string; items: unknown[] }[];
  /** All pieces that belong to this state – every other one can go. */
  pieces: Piece[];
}

const list = (s: State, name: ListName): unknown[] => (Array.isArray(s[name]) ? (s[name] as unknown[]) : []);
/** Only finished sessions are put away; an open one still changes with every step. */
const closed = (name: ListName, x: unknown): boolean => name !== 'sessions' || ['completed', 'abandoned'].includes((x as { status: string }).status);
const newKey = (name: ListName): string => `${PIECE_PREFIX}${name}:${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/** Splits the complete state. `pieces` = what is already put away of exactly this state ([] = write everything anew). */
export function pack(full: State, pieces: Piece[]): Packed {
  const data: State = { ...full };
  const write: Packed['write'] = [];
  const all = [...pieces];
  for (const name of NAMES) {
    const items = list(full, name);
    const keep = RECENT[name];
    let from = pieces.filter((p) => p.list === name).reduce((n, p) => n + p.count, 0);
    // Put away in groups, not entry by entry: otherwise every answer would create its own small piece
    if (items.length - from >= 2 * keep) {
      let end = from;
      while (end < items.length - keep && closed(name, items[end])) end++;
      while (from < end) {
        const part = items.slice(from, Math.min(end, from + PIECE));
        const key = newKey(name);
        write.push({ key, items: part });
        all.push({ key, list: name, count: part.length });
        from += part.length;
      }
    }
    if (from > 0) data[name] = items.slice(from);
  }
  if (all.length) data.archive = all;
  else delete data.archive;
  return { data, write, pieces: all };
}

/** The pieces a saved state refers to (none in data from before 1.7.0). */
export const piecesOf = (stored: unknown): Piece[] => {
  const a = (stored as State | null)?.archive;
  return Array.isArray(a) ? a : [];
};

/** Complete state from the saved form. A missing piece is an error – going on without it would look like lost progress. */
export function unpack(stored: unknown, read: (key: string) => unknown[] | undefined): State {
  const { archive: _archive, ...full } = stored as State;
  void _archive;
  const pieces = piecesOf(stored);
  for (const name of NAMES) {
    const own = pieces.filter((p) => p.list === name);
    if (!own.length) continue;
    const old: unknown[] = [];
    for (const p of own) {
      const items = read(p.key);
      if (!Array.isArray(items) || items.length !== p.count) throw new Error(`Archiv unvollständig (${p.key})`);
      for (const x of items) old.push(x);
    }
    full[name] = [...old, ...list(full, name)];
  }
  return full;
}
