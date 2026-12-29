/** Review of 29 December 2026, interface (German course): German praise, Norwegian interface texts as whole sentences. */
import '../../src/course/use-german.ts';
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { NO_PACK } from '../../src/client/i18n/no-pack.ts';
import { EN_DE_PACK } from '../../src/client/i18n/en-de-pack.ts';
import { registerPack } from '../../src/client/i18n/registry.ts';
import { setLangValue, t } from '../../src/client/i18n/index.ts';
import { praise } from '../../src/client/lib/combo.ts';
import { german } from '../../src/course/german.ts';
import { norwegian } from '../../src/course/norwegian.ts';

registerPack('no', NO_PACK);
registerPack('en', EN_DE_PACK);
after(() => setLangValue('en'));

test('the German course praises in German', () => {
  assert.equal(praise(2), null);
  assert.equal(praise(3), 'Gut gemacht!');
  assert.deepEqual([3, 5, 7, 10].map(praise), german.praise.series);
  assert.equal(new Set(german.praise.series).size, 4);
  const norwegianWords = [...norwegian.praise.series, norwegian.praise.done, norwegian.praise.sorry];
  for (const word of [...german.praise.series, german.praise.done, german.praise.sorry]) {
    assert.ok(!norwegianWords.includes(word), word);
    assert.doesNotMatch(word, /[æøåÆØÅ]|jobba|bra\b/i);
    assert.match(word, /^[A-ZÄÖÜ][a-zäöüß]+( [a-zäöüß]+)?!$/);
  }
  assert.equal(german.praise.done, 'Gut gemacht!');
  assert.equal(german.praise.sorry, 'Entschuldigung!');
});

test('Norwegian interface: the button for the same card again and its hint agree', () => {
  setLangValue('no');
  assert.equal(t('Noch einmal versuchen'), 'Prøv igjen');
  assert.match(t('„Noch einmal versuchen“ zeigt dieselbe Karte noch einmal. Die Karte kommt bald wieder dran.'), /^«Prøv igjen» viser samme kort/);
});

test('Norwegian interface: placement in whole sentences with singular and plural', () => {
  setLangValue('no');
  assert.equal(t('Zurzeit sind **{0} Lektionen** per Einstufung übersprungen.', { 0: 3 }), 'Akkurat nå er **3 leksjoner** hoppet over via nivåtest.');
  assert.equal(t('Zurzeit ist **1 Lektion** per Einstufung übersprungen.'), 'Akkurat nå er **1 leksjon** hoppet over via nivåtest.');
  assert.match(t('Die {0} übersprungenen Lektionen werden wieder gesperrt bzw. offen. Deine Antworten, Karten und selbst abgeschlossenen Lektionen bleiben erhalten.', { 0: 3 }), /^De 3 leksjonene du hoppet over, blir låst eller åpne igjen\./);
  assert.match(t('Die übersprungene Lektion wird wieder gesperrt bzw. offen. Deine Antworten, Karten und selbst abgeschlossenen Lektionen bleiben erhalten.'), /^Leksjonen du hoppet over, blir låst eller åpen igjen\./);
  assert.equal(
    t('Wenn du das Ergebnis übernimmst, werden **{0} Lektionen** bis einschließlich {1} als „per Einstufung übersprungen“ markiert und die nächste Lektion wird freigeschaltet.', { 0: 3, 1: 'A2' }),
    'Hvis du bruker resultatet, blir **3 leksjoner** til og med A2 markert som «hoppet over via nivåtest», og neste leksjon låses opp.',
  );
  assert.equal(t('Niveau {0} sitzt', { 0: 'A2' }), 'Nivå A2 sitter');
});

test('English interface of the German course keeps its own wording for the language pair', () => {
  setLangValue('en');
  assert.equal(t('Bedeutung (Deutsch)'), 'Meaning (English)');
  assert.equal(t('Suchen (Norwegisch oder Deutsch) …'), 'Search (German or English) …');
  assert.match(t('Wörter, deren Karte Deutsch → Norwegisch zuletzt mindestens mit „Schwer“ abgerufen wurde.'), /English → German card/);
});
