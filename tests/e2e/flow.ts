/** Shared steps of the browser tests. */
import type { Page } from 'playwright';

/** 0.29.0: „Ich fange ganz neu an“ opens the first lesson – leave it, skip the tour that follows on the overview. */
export async function toOverview(page: Page, tour: 'skip' | 'keep' = 'skip'): Promise<void> {
  await page.getByTestId('intro-part').waitFor();
  await page.getByRole('link', { name: /Zur Übersicht|To the overview|Overview/ }).first().click();
  await page.getByText(/Heute lernen|Learn today/).first().waitFor();
  if (tour === 'skip') await page.getByTestId('app-tour').getByRole('button', { name: 'Überspringen', exact: true }).click();
}

/** Page through the introduction to the exercises. */
export async function throughIntro(page: Page): Promise<number> {
  let parts = 1;
  await page.getByTestId('intro-part').waitFor();
  while (await page.getByTestId('intro-next').count()) {
    await page.getByTestId('intro-next').click();
    parts++;
  }
  await page.getByRole('button', { name: 'Zu den Übungen' }).click();
  return parts;
}
