import { createContext, useContext } from 'react';

export interface Settings {
  aiMode: 'economy' | 'balanced' | 'intensive';
  correctionMode: 'immediate' | 'end' | 'on_request';
  /** Language of the AI tutor: explain in German, bilingual or practise Norwegian. */
  tutorLanguage?: 'de' | 'mixed' | 'no' | 'auto';
  /** for „automatic“: estimated level and the resulting language */
  tutorLanguageAuto?: { level: string; language: 'de' | 'mixed' | 'no' } | null;
  monthlyBudgetUsd: number;
  defaultMinutes: number;
  maxNewCards: number;
  theme: 'light' | 'dark' | 'system';
  fontScale: number;
  reducedMotion: boolean;
  ttsEnabled: boolean;
  /** Daily goal in minutes (overview: daily goal and streak). */
  dailyGoalMinutes?: number;
  /** Default interface language (settings). */
  uiLanguage?: 'de' | 'en' | 'no';
}

export interface Me {
  user: { id: string; username: string; isAdmin?: boolean };
  profile: { displayName: string; targetLevel: string; goal: string; profession: string; interests: string[]; /** false = welcome flow not completed yet */ onboarded?: boolean; /** false = welcome flow skipped or not finished (0.21.0) */ welcomeDone?: boolean; /** false = show the app tour (0.17.0) */ tourDone?: boolean } | null;
  settings: Settings | null;
  ai: { configured: boolean };
  /** Speech output via the server (Piper); missing in the HTML version */
  tts?: { server: boolean; voices: string[] };
  content: { version: number; source: string };
  /** Phone app (0.16.0): addresses in the Wi-Fi; missing in the HTML version */
  phoneApp?: { lan: boolean; https: boolean; urls: string[] };
  mode?: 'local' | 'server';
}

export interface AppCtx {
  me: Me;
  refreshMe: () => Promise<void>;
  logout: () => Promise<void>;
}

export const AppContext = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('AppContext fehlt');
  return ctx;
}

/**
 * Everything the AI can do on the PC (0.31.0). The phone app with the person's own key has tutor, role plays, writing
 * feedback and explanations – but no AI-made exercises, no tutor inside the session and no specialist vocabulary.
 */
export const fullAi = (me: Me): boolean => me.ai.configured && me.mode !== 'local';
