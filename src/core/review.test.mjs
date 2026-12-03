import test from 'node:test';
import assert from 'node:assert/strict';
import {
  beatSignature,
  formatFrameTag,
  formatPageTag,
  formatTimecode,
  normalizeBeats,
  resolveActiveAnchor,
  resolvePage,
} from './review.ts';

test('normalizeBeats sorts chronologically and deduplicates identical start frames', () => {
  const beats = normalizeBeats([
    {id: 'seg2', startFrame: 600, endFrame: 1200},
    {id: 'cold_open', startFrame: 0, endFrame: 180},
    {id: 'seg1_short', startFrame: 180, endFrame: 400},
    {id: 'seg1_full', startFrame: 180, endFrame: 600},
  ]);
  assert.deepEqual(
    beats.map((b) => [b.id, b.startFrame, b.endFrame]),
    [
      ['cold_open', 0, 180],
      ['seg1_full', 180, 600],
      ['seg2', 600, 1200],
    ],
  );
  assert.equal(beatSignature(beats), 'cold_open@0-180|seg1_full@180-600|seg2@600-1200');
});

test('resolvePage maps frames cleanly across beat boundaries with zero gap', () => {
  const beats = normalizeBeats([
    {id: 'cold_open', startFrame: 0, endFrame: 192},
    {id: 'seg1_question', startFrame: 192, endFrame: 1440},
    {id: 'seg2_address', startFrame: 1440, endFrame: 2822},
  ]);
  const segs = [
    {id: 'cold_open', startFrame: 0},
    {id: 'seg1_question', startFrame: 192},
  ];
  assert.equal(formatPageTag(resolvePage(0, beats, segs)), 'P01/03');
  assert.equal(formatPageTag(resolvePage(191, beats, segs)), 'P01/03');
  assert.equal(formatPageTag(resolvePage(192, beats, segs)), 'P02/03');
  assert.equal(formatPageTag(resolvePage(1440, beats, segs)), 'P03/03');
  assert.equal(formatPageTag(resolvePage(1440, beats, segs), false), '03 / 03');
});

test('resolvePage falls back to manifest segments when no StageBeat is registered', () => {
  const segs = [
    {id: 'intro', startFrame: 0},
    {id: 'main', startFrame: 300},
  ];
  assert.equal(formatPageTag(resolvePage(350, [], segs)), 'S02/02');
});

test('resolveActiveAnchor deduplicates matching segment and cue ids', () => {
  const segs = [
    {id: 'cold_open', startFrame: 0},
    {id: 'seg5_crossbar', startFrame: 5940},
  ];
  const cues = {
    cold_open: 0,
    seg5_crossbar: 5940,
    col_funnel: 6705,
  };
  assert.equal(resolveActiveAnchor(120, segs, cues), 'cold_open');
  assert.equal(resolveActiveAnchor(6000, segs, cues), 'seg5_crossbar');
  assert.equal(resolveActiveAnchor(6705, segs, cues), 'seg5_crossbar · col_funnel');
});

test('formatTimecode and formatFrameTag produce fixed-width tabular strings', () => {
  assert.equal(formatTimecode(0, 60), '00:00.00');
  assert.equal(formatTimecode(6705, 60), '01:51.75');
  assert.equal(formatFrameTag(120, 13114), 'F00120');
  assert.equal(formatFrameTag(6705, 13114), 'F06705');
});
