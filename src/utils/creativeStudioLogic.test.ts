import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PHOTO_ADJUSTMENTS,
  LICENSED_STUDIO_AUDIO,
  STUDIO_EFFECTS_PRESETS,
  buildCssFilter,
  formatTimeMMSS,
  getClipEffectiveDuration,
  getResolutionDimensions,
  getTotalTimelineDuration,
  moveStudioClip,
  splitStudioClip,
  trimStudioClip,
  type StudioClip,
} from './creativeStudioLogic';

const sampleClips: StudioClip[] = [
  {
    id: 'c1',
    label: 'Clip Satu',
    mediaType: 'video',
    sourceDurationSec: 12,
    trimStartSec: 0,
    trimEndSec: 10,
    speed: 1,
    volume: 80,
    muted: false,
    transition: 'none',
    gradient: ['#064e3b', '#1d4ed8', '#020617'],
  },
  {
    id: 'c2',
    label: 'Clip Dua',
    mediaType: 'video',
    sourceDurationSec: 8,
    trimStartSec: 0,
    trimEndSec: 8,
    speed: 2,
    volume: 100,
    muted: false,
    transition: 'fade',
    gradient: ['#0f766e', '#be123c', '#0f172a'],
  },
];

test('timeline duration accurately accounts for trim and speed', () => {
  assert.equal(getClipEffectiveDuration(sampleClips[0]), 10);
  assert.equal(getClipEffectiveDuration(sampleClips[1]), 4);
  assert.equal(getTotalTimelineDuration(sampleClips), 14);
});

test('splitStudioClip splits clip into two valid segments preserving total duration', () => {
  const after = splitStudioClip(sampleClips, 'c1', 4);
  assert.equal(after.length, 3);
  assert.equal(after[0].trimStartSec, 0);
  assert.equal(after[0].trimEndSec, 4);
  assert.equal(after[1].trimStartSec, 4);
  assert.equal(after[1].trimEndSec, 10);
  assert.equal(getTotalTimelineDuration(after), 14);
});

test('trimStudioClip clamps boundaries and prevents zero/negative length', () => {
  const trimmed = trimStudioClip(sampleClips, 'c1', -5, 99);
  assert.equal(trimmed[0].trimStartSec, 0);
  assert.equal(trimmed[0].trimEndSec, 12);

  const narrow = trimStudioClip(sampleClips, 'c1', 5, 5.1);
  assert.ok(narrow[0].trimEndSec - narrow[0].trimStartSec >= 0.5);
});

test('moveStudioClip reorders clips safely within bounds', () => {
  const moved = moveStudioClip(sampleClips, 'c1', 1);
  assert.equal(moved[0].id, 'c2');
  assert.equal(moved[1].id, 'c1');
  const clamped = moveStudioClip(sampleClips, 'c1', -1);
  assert.equal(clamped[0].id, 'c1');
});

test('buildCssFilter includes adjustments and preset CSS cleanly', () => {
  const css = buildCssFilter(
    { ...DEFAULT_PHOTO_ADJUSTMENTS, brightness: 120, contrast: 115, temperature: 20, blur: 2 },
    'sepia(0.2)',
    80
  );
  assert.match(css, /brightness\(/);
  assert.match(css, /contrast\(/);
  assert.match(css, /saturate\(/);
  assert.match(css, /blur\(2\.0px\)/);
  assert.match(css, /sepia\(0\.2\)/);
});

test('all default studio audio tracks carry explicit free/CC0 license types', () => {
  for (const track of LICENSED_STUDIO_AUDIO) {
    assert.ok(
      track.licenseType === 'bebas_royalti_genvar' || track.licenseType === 'lisensi_cc0',
      `Track ${track.title} must carry explicit safe license`
    );
  }
});

test('unsupported AR/chroma presets are honestly marked supportedInBrowser=false with note', () => {
  const ar = STUDIO_EFFECTS_PRESETS.filter((p) => p.group === 'ar');
  assert.ok(ar.length >= 2);
  for (const item of ar) {
    assert.equal(item.supportedInBrowser, false);
    assert.ok(item.supportNote && item.supportNote.length > 10);
  }
});

test('resolution helper and MM:SS formatter behave deterministically', () => {
  assert.equal(getResolutionDimensions('480p').width, 480);
  assert.equal(getResolutionDimensions('720p').width, 720);
  assert.equal(getResolutionDimensions('1080p').width, 1080);
  assert.equal(formatTimeMMSS(65), '01:05');
  assert.equal(formatTimeMMSS(-3), '00:00');
});
