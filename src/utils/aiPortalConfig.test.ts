import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OFFICIAL_AI_COPILOT_PNG,
  FULL_PORTAL_SCHEDULE,
  SHORT_PORTAL_SCHEDULE,
  PORTAL_SCENE_META,
  getPortalSchedule,
  resolvePortalMode,
} from './aiPortalConfig';

test('official transparent PNG path points to the uploaded asset', () => {
  assert.equal(
    OFFICIAL_AI_COPILOT_PNG,
    '/assets/aistudio/GENVAR-WORD-AI-CoPilot-Transparan_c8a0653a.png'
  );
});

test('resolvePortalMode respects reduced motion, disabled setting, returning user, and replay', () => {
  assert.equal(
    resolvePortalMode({
      isReplay: false,
      animationEnabled: true,
      hasSeenBefore: false,
      prefersReducedMotion: true,
    }),
    'skip'
  );
  assert.equal(
    resolvePortalMode({
      isReplay: true,
      animationEnabled: false,
      hasSeenBefore: true,
      prefersReducedMotion: true,
    }),
    'skip'
  );
  assert.equal(
    resolvePortalMode({
      isReplay: false,
      animationEnabled: false,
      hasSeenBefore: false,
      prefersReducedMotion: false,
    }),
    'skip'
  );
  assert.equal(
    resolvePortalMode({
      isReplay: true,
      animationEnabled: false,
      hasSeenBefore: true,
      prefersReducedMotion: false,
    }),
    'full'
  );
  assert.equal(
    resolvePortalMode({
      isReplay: false,
      animationEnabled: true,
      hasSeenBefore: true,
      prefersReducedMotion: false,
    }),
    'short'
  );
  assert.equal(
    resolvePortalMode({
      isReplay: false,
      animationEnabled: true,
      hasSeenBefore: false,
      prefersReducedMotion: false,
    }),
    'full'
  );
});

test('portal schedules advance strictly across all 5 scenes', () => {
  for (const s of [FULL_PORTAL_SCHEDULE, SHORT_PORTAL_SCHEDULE]) {
    assert.ok(s.scene2AtMs > 0);
    assert.ok(s.scene3AtMs > s.scene2AtMs);
    assert.ok(s.scene4AtMs > s.scene3AtMs);
    assert.ok(s.scene5AtMs > s.scene4AtMs);
    assert.ok(s.doneAtMs > s.scene5AtMs);
  }
  assert.ok(SHORT_PORTAL_SCHEDULE.doneAtMs < FULL_PORTAL_SCHEDULE.doneAtMs);
  assert.equal(getPortalSchedule('short'), SHORT_PORTAL_SCHEDULE);
  assert.equal(getPortalSchedule('full'), FULL_PORTAL_SCHEDULE);
});

test('scene 4 welcome copy matches the official blueprint exactly', () => {
  assert.equal(PORTAL_SCENE_META[4].headline, 'SELAMAT DATANG DI GENVAR AI');
  assert.equal(
    PORTAL_SCENE_META[4].subline,
    'Teman Cerdas untuk Menjelajahi Dunia.'
  );
});
