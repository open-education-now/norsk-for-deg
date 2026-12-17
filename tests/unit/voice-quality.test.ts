/** 0.21.0: „automatic“ takes the best Norwegian device voice – e.g. a downloaded „Nora (Erweitert)“ on the iPhone. */
import '../../src/course/use-norwegian.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { voiceQuality } from '../../src/client/lib/tts.ts';

const v = (name: string, voiceURI: string) => ({ name, voiceURI });

test('Enhanced and premium voices rank before the plain voice', () => {
  const plain = voiceQuality(v('Nora', 'com.apple.voice.compact.nb-NO.Nora'));
  const enhancedDe = voiceQuality(v('Nora (Erweitert)', 'com.apple.voice.enhanced.nb-NO.Nora'));
  const enhancedEn = voiceQuality(v('Nora (Enhanced)', 'com.apple.voice.enhanced.nb-NO.Nora'));
  const premium = voiceQuality(v('Nora (Premium)', 'com.apple.voice.premium.nb-NO.Nora'));
  const other = voiceQuality(v('Microsoft Pernille - Norwegian (Bokmål)', 'Microsoft Pernille - Norwegian (Bokmål)'));
  assert.ok(premium > enhancedDe && enhancedDe === enhancedEn && enhancedDe > other && other > plain);
  assert.equal(voiceQuality(v('Microsoft Finn Online (Natural) - Norwegian', 'x')), 2);
});
