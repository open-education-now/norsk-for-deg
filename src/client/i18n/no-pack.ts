/** Norwegian interface of the German course – loaded on demand (course().loadPack). */
import type { UiPack } from '../../course/types.ts';
import { NO } from './no.ts';

export const NO_PACK: UiPack = { ui: NO, fixes: {}, learning: {}, meanings: {} };
