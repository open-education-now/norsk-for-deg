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
import '../../content/solution-translations-more.ts';
import type { UiPack } from '../../course/types.ts';

export const EN_PACK: UiPack = { ui: EN, fixes: EN_FIXES, learning: { ...LEXICON_EN, ...EN_LEARNING, ...GRAMMAR_EN }, meanings: EN_MEANINGS };
