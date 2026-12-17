/**
 * Error texts of zod 4 (0.32.0). `import * as z` keeps the bundle small (no 50 unused languages), but the bundler then also
 * drops the registration of the English texts – every message would only be „Invalid input“. The AI repair round
 * (`generateExercises`) needs the exact reason, so the texts are registered here explicitly.
 */
import { config } from 'zod';
import en from 'zod/v4/locales/en.js';

config(en());
