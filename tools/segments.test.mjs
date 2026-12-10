import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  assertContiguousManifest,
  buildAudioConcatFilter,
  buildConcatList,
  getSegmentStatus,
  resolveSegmentTargets,
  segFilename,
} from './segments.mjs';

const sampleManifest = {
  id: 'demo-ep',
  fps: 60,
  totalFrames: 600,
  segments: [
    {id: 'cold_open', startFrame: 0, durationFrames: 120},
    {id: 'seg1_intro', startFrame: 120, durationFrames: 240},
    {id: 'seg2_core', startFrame: 360, durationFrames: 240},
  ],
};

test('assertContiguousManifest accepts contiguous segments and rejects gaps or sum mismatches', () => {
  assert.doesNotThrow(() => assertContiguousManifest(sampleManifest));

  assert.throws(
    () =>
      assertContiguousManifest({
        ...sampleManifest,
        segments: [
          {id: 'a', startFrame: 0, durationFrames: 100},
          {id: 'b', startFrame: 120, durationFrames: 480},
        ],
      }),
    /Non-contiguous/,
  );

  assert.throws(
    () =>
      assertContiguousManifest({
        ...sampleManifest,
        totalFrames: 599,
      }),
    /sum to 600/,
  );
});

test('getSegmentStatus detects MISSING, STALE (timing/meta/scale), and READY', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tv-seg-test-'));
  try {
    const seg = sampleManifest.segments[1];
    const file = segFilename(1, seg.id, false);
    assert.equal(file, '01_seg1_intro.mp4');

    // Missing file
    assert.equal(getSegmentStatus(seg, 1, 60, {segments: {}}, tmp).status, 'MISSING');

    // File exists without metadata
    fs.writeFileSync(path.join(tmp, file), 'stub');
    assert.equal(getSegmentStatus(seg, 1, 60, {segments: {}}, tmp).status, 'STALE');

    // Matching metadata -> READY
    const validState = {
      segments: {
        seg1_intro: {
          index: 1,
          id: 'seg1_intro',
          file,
          startFrame: 120,
          durationFrames: 240,
          fps: 60,
          scale: 1,
          encoder: 'x264',
        },
      },
    };
    assert.equal(getSegmentStatus(seg, 1, 60, validState, tmp).status, 'READY');

    // Shifted startFrame -> STALE
    const shiftedState = {
      segments: {
        seg1_intro: {...validState.segments.seg1_intro, startFrame: 130},
      },
    };
    const st = getSegmentStatus(seg, 1, 60, shiftedState, tmp);
    assert.equal(st.status, 'STALE');
    assert.match(st.reason, /timing changed/);
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
});

test('resolveSegmentTargets handles indices, IDs, ranges, all, and stale', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tv-seg-target-'));
  try {
    const file0 = segFilename(0, 'cold_open', false);
    fs.writeFileSync(path.join(tmp, file0), 'stub');
    const state = {
      segments: {
        cold_open: {
          index: 0,
          id: 'cold_open',
          file: file0,
          startFrame: 0,
          durationFrames: 120,
          fps: 60,
          scale: 1,
          encoder: 'x264',
        },
      },
    };

    assert.deepEqual(resolveSegmentTargets(sampleManifest, ['2', 'seg1_intro', '2'], state, tmp), [1, 2]);
    assert.deepEqual(resolveSegmentTargets(sampleManifest, ['0-2'], state, tmp), [0, 1, 2]);
    assert.deepEqual(resolveSegmentTargets(sampleManifest, ['1..2'], state, tmp), [1, 2]);
    assert.deepEqual(resolveSegmentTargets(sampleManifest, ['all'], state, tmp), [0, 1, 2]);
    assert.deepEqual(resolveSegmentTargets(sampleManifest, ['stale'], state, tmp), [1, 2]);

    assert.throws(() => resolveSegmentTargets(sampleManifest, ['9'], state, tmp), /out of bounds/);
    assert.throws(() => resolveSegmentTargets(sampleManifest, ['nope'], state, tmp), /Unknown segment/);
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
});

test('buildAudioConcatFilter creates sample-exact trims and handles silent segments', () => {
  const {filter, outLabel} = buildAudioConcatFilter(sampleManifest.segments, 60, [false, true, true]);
  assert.equal(outLabel, '[aout]');
  assert.match(filter, /anullsrc=r=48000:cl=stereo,atrim=end_sample=96000,asetpts=PTS-STARTPTS\[a0\]/);
  assert.match(filter, /\[2:a:0\].*atrim=end_sample=192000,asetpts=PTS-STARTPTS\[a1\]/);
  assert.match(filter, /\[3:a:0\].*atrim=end_sample=192000,asetpts=PTS-STARTPTS\[a2\]/);
  assert.match(filter, /\[a0\]\[a1\]\[a2\]concat=n=3:v=0:a=1\[aout\]$/);

  const single = buildAudioConcatFilter([sampleManifest.segments[0]], 60, [true]);
  assert.equal(single.outLabel, '[a0]');
  assert.doesNotMatch(single.filter, /concat=/);
});

test('buildConcatList emits exact per-segment video duration directives to prevent AAC-padding PTS drift', () => {
  const txt = buildConcatList(
    [
      {fullPath: 'E:\\Workspace\\TechVideo\\out\\demo\\segs\\00_cold_open.mp4', seg: {durationFrames: 192}},
      {fullPath: "E:\\Workspace\\TechVideo\\out\\demo\\segs\\01_a'b.mp4", seg: {durationFrames: 240}},
    ],
    60,
  );
  assert.equal(
    txt,
    "file 'E:/Workspace/TechVideo/out/demo/segs/00_cold_open.mp4'\nduration 3.200000\nfile 'E:/Workspace/TechVideo/out/demo/segs/01_a'\\''b.mp4'\nduration 4.000000\n",
  );
});
