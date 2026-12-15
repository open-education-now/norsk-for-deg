/**
 * All English texts in one file (0.28.0) – loaded on demand via `loadEnglish()` (i18n/registry.ts) and registered on
 * import. Tests import this file directly to have English available.
 */
import { EN } from './en.ts';
import { EN_FIXES, EN_MEANINGS } from './en-korrekturen.ts';
import { EN_LEARNING } from './en-learning.ts';
import { registerEnglish } from './registry.ts';

registerEnglish({ ui: EN, fixes: EN_FIXES, learning: EN_LEARNING, meanings: EN_MEANINGS });
