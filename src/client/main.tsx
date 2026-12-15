import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { initialLang } from './i18n/index.ts';
import { loadEnglish } from './i18n/registry.ts';

const el = document.getElementById('root');
// 0.28.0: English texts are a separate file – load them first if the app starts in English
if (el) void (initialLang() === 'en' ? loadEnglish().catch(() => undefined) : Promise.resolve()).then(() => {
  createRoot(el).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
