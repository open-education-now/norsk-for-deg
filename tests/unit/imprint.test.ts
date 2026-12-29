/** Imprint from the settings of the build (1.9.1): only complete details, nothing in the source code. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { imprintFrom } from '../../scripts/build-lib.ts';

const from = (v: Record<string, string>) => imprintFrom((k) => v[k]);

test('imprint: name, address lines and e-mail are taken over', () => {
  assert.deepEqual(from({ IMPRESSUM_NAME: ' Erika Beispiel ', IMPRESSUM_ADDRESS: 'Beispielweg 1; 12345 Beispielstadt', IMPRESSUM_EMAIL: 'kontakt@example.org' }), {
    name: 'Erika Beispiel', address: ['Beispielweg 1', '12345 Beispielstadt'], email: 'kontakt@example.org',
  });
});

test('imprint: nothing set → none; incomplete or without a real e-mail → none (no half imprint)', () => {
  const quiet = process.stderr.write;
  process.stderr.write = (() => true) as typeof process.stderr.write;
  try {
    assert.equal(from({}), null);
    assert.equal(from({ IMPRESSUM_NAME: 'Erika Beispiel' }), null);
    assert.equal(from({ IMPRESSUM_NAME: 'Erika Beispiel', IMPRESSUM_ADDRESS: 'Beispielweg 1', IMPRESSUM_EMAIL: 'keine-adresse' }), null);
  } finally {
    process.stderr.write = quiet;
  }
});

test('imprint: no personal details in the source code, the workflow passes the three variables on', () => {
  const read = (f: string): string => fs.readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  assert.match(read('src/client/lib/imprint.ts'), /__IMPRINT__/);
  assert.doesNotMatch(read('src/client/pages/Privacy.tsx'), /@[a-z0-9-]+\.(de|com|org|no)/i);
  const workflow = read('.github/workflows/phone-app-pages.yml');
  for (const key of ['IMPRESSUM_NAME', 'IMPRESSUM_ADDRESS', 'IMPRESSUM_EMAIL']) assert.ok(workflow.includes(`${key}: \${{ vars.${key} }}`), key);
  assert.match(read('.env.example'), /^IMPRESSUM_NAME=$/m);
});
