/**
 * Entry point of the PC version (1.1.0): the same app, but the learning data, the accounts and the AI are on the PC
 * (src/server). Loaded by main.tsx after the choice of the course; the front door of the server passes the requests on to
 * the course the cookie names.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { course } from '../course/current.ts';
import { App } from './App.tsx';
import { initialLang, setLangValue } from './i18n/index.ts';
import { loadPack } from './i18n/registry.ts';
import { loadPrerender } from './lib/tts.ts';

async function boot(): Promise<void> {
  const el = document.getElementById('root');
  if (!el) return;
  setLangValue(initialLang());
  await loadPack(initialLang()).catch(() => undefined);
  createRoot(el).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void boot();
// Recordings of the phone app are on the PC too (dist/public/app): used where Piper has no voice for the course
void loadPrerender(`/app/${course().audioBase.replace(/^\.\//, '')}`);
