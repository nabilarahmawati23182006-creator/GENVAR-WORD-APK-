import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BIRTHDAY_NARRATION,
  DEFAULT_BIRTHDAY_PREFS,
  buildCelebrationShareText,
  normalizeBirthdayPrefs,
  pickPreferredVoice,
  splitNarrationSentences,
} from './birthdayCelebration.ts';

test('default narration script matches PDF sentences cleanly', () => {
  const sentences = splitNarrationSentences(DEFAULT_BIRTHDAY_NARRATION);
  assert.ok(sentences.length >= 8);
  assert.ok(sentences[0].includes('Halo, sahabat GENVAR WORD!'));
  assert.ok(sentences.some((s) => s.includes('23 Desember 2026')));
  assert.ok(sentences[sentences.length - 1].includes('Salam hangat dari GENVAR WORD!'));
});

test('normalizeBirthdayPrefs clamps volume/duration and falls back safely', () => {
  const prefs = normalizeBirthdayPrefs({
    volume: 99,
    durationSec: 2,
    narrationText: '   ',
    narrationLang: 'en-US',
    frequency: 'sekali_sehari',
  });
  assert.equal(prefs.volume, 1);
  assert.equal(prefs.durationSec, 10);
  assert.equal(prefs.narrationText, DEFAULT_BIRTHDAY_PREFS.narrationText);
  assert.equal(prefs.narrationLang, 'en-US');
  assert.equal(prefs.frequency, 'sekali_sehari');
});

test('pickPreferredVoice prefers exact Indonesian voice, then prefix, then first available', () => {
  const voices = [
    { lang: 'en-US', name: 'English US' },
    { lang: 'id', name: 'Indo Generic' },
    { lang: 'id-ID', name: 'Indo Exact' },
  ];
  assert.equal(pickPreferredVoice(voices, 'id-ID')?.name, 'Indo Exact');
  assert.equal(pickPreferredVoice(voices, 'en-US')?.name, 'English US');
  assert.equal(pickPreferredVoice([], 'id-ID'), null);
});

test('buildCelebrationShareText includes both birthday and new year dates', () => {
  const msg = buildCelebrationShareText();
  assert.ok(msg.includes('23 DESEMBER 2026'));
  assert.ok(msg.includes('TAHUN BARU 2026'));
});
