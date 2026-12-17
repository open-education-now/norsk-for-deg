/** English interface of the German course: the general texts plus those that name the language – loaded on demand. */
import type { UiPack } from '../../course/types.ts';
import { EN } from './en.ts';
import { EN_DE } from './en-de.ts';

export const EN_DE_PACK: UiPack = { ui: EN, fixes: EN_DE, learning: {}, meanings: {} };
