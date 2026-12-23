/** Browser whose people have already finished the guide „first steps“ (1.9.0) – the guide itself: tests/e2e/first-steps.test.ts. */
import { chromium, type Browser, type LaunchOptions } from 'playwright';

const DONE = `try { if (!localStorage.getItem('fordeg.firstSteps')) localStorage.setItem('fordeg.firstSteps', 'done:en'); } catch { /* blank page */ }`;
export async function launch(options?: LaunchOptions): Promise<Browser> {
  const browser = await chromium.launch(options);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (o) => {
    const ctx = await newContext(o);
    await ctx.addInitScript(DONE);
    return ctx;
  };
  const newPage = browser.newPage.bind(browser);
  browser.newPage = async (o) => {
    const page = await newPage(o);
    await page.addInitScript(DONE);
    return page;
  };
  return browser;
}
