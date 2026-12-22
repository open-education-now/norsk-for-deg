/**
 * All English texts in one file (0.28.0) – loaded on demand via `loadEnglish()` (i18n/registry.ts) and registered on
 * import. Tests import this file directly to have English available.
 */
import { EN } from './en.ts';
import { EN_FIXES, EN_MEANINGS } from './en-korrekturen.ts';
import { EN_LEARNING } from './en-learning.ts';
import { LEXICON_EN } from '../../content/lexicon.ts';
import { GRAMMAR_EN } from '../../content/grammar-more.ts';
import '../../content/grammar-new.ts';
import { EXAMPLES_NO } from '../../content/examples-no.ts';
import { parseExampleLines } from '../../domain/gap-cards.ts';
import '../../content/solution-translations-more.ts';
import type { UiPack } from '../../course/types.ts';

/** English of the example sentences (1.6.0) */
const EXAMPLES_EN = Object.fromEntries(parseExampleLines(EXAMPLES_NO, '').flatMap((l) => (l.en && l.other ? [[l.other, l.en]] : [])));

export const EN_PACK: UiPack = { ui: EN, fixes: EN_FIXES, learning: { ...EXAMPLES_EN, ...LEXICON_EN, ...EN_LEARNING, ...GRAMMAR_EN }, meanings: EN_MEANINGS };
