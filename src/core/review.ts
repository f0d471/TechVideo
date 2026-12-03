// Pure helpers for automatic StageBeat page numbering and Review Burn-in HUD formatting.
// Uses erasable TypeScript syntax so Node 24+ can test it directly without compilation.

export type BeatEntry = {
  id: string;
  startFrame: number;
  endFrame: number;
};

export type SegmentRef = {
  id: string;
  startFrame: number;
};

export type PageResolution = {
  prefix: 'P' | 'S';
  index: number;
  total: number;
  id: string;
};

/**
 * Deduplicate registered StageBeat entries by startFrame (keeping the widest span)
 * and sort chronologically.
 */
export const normalizeBeats = (entries: Iterable<BeatEntry>): BeatEntry[] => {
  const byStart = new Map<number, BeatEntry>();
  for (const e of entries) {
    const prev = byStart.get(e.startFrame);
    if (!prev || e.endFrame > prev.endFrame) {
      byStart.set(e.startFrame, e);
    }
  }
  return Array.from(byStart.values()).sort((a, b) => a.startFrame - b.startFrame);
};

export const beatSignature = (beats: readonly BeatEntry[]): string =>
  beats.map((b) => `${b.id}@${b.startFrame}-${b.endFrame}`).join('|');

/**
 * Resolve 1-based page index at frame `f`.
 * Prefers registered StageBeats (`P07/14`); falls back to manifest segments (`S05/09`).
 */
export const resolvePage = (
  frame: number,
  beats: readonly BeatEntry[],
  segments: readonly SegmentRef[],
): PageResolution => {
  if (beats.length > 0) {
    let idx = 0;
    for (let i = 0; i < beats.length; i++) {
      if (beats[i].startFrame <= frame) idx = i;
      else break;
    }
    return {
      prefix: 'P',
      index: idx + 1,
      total: beats.length,
      id: beats[idx].id,
    };
  }
  if (segments.length > 0) {
    let idx = 0;
    for (let i = 0; i < segments.length; i++) {
      if (segments[i].startFrame <= frame) idx = i;
      else break;
    }
    return {
      prefix: 'S',
      index: idx + 1,
      total: segments.length,
      id: segments[idx].id,
    };
  }
  return {prefix: 'P', index: 1, total: 1, id: 'start'};
};

/**
 * Resolve the active segment id and latest cue name at frame `f`.
 */
export const resolveActiveAnchor = (
  frame: number,
  segments: readonly SegmentRef[],
  cues: Readonly<Record<string, number>>,
): string => {
  let segId = '';
  for (const s of segments) {
    if (s.startFrame <= frame) segId = s.id;
    else break;
  }

  let cueName = '';
  let bestFrame = -1;
  for (const [name, cueFrame] of Object.entries(cues)) {
    if (cueFrame <= frame && cueFrame >= bestFrame) {
      bestFrame = cueFrame;
      cueName = name;
    }
  }

  if (segId && cueName && cueName !== segId) {
    return `${segId} · ${cueName}`;
  }
  return cueName || segId || 'start';
};

export const formatPageTag = (page: PageResolution, includePrefix = true): string => {
  const digits = Math.max(2, String(page.total).length);
  const cur = String(page.index).padStart(digits, '0');
  const tot = String(page.total).padStart(digits, '0');
  return includePrefix ? `${page.prefix}${cur}/${tot}` : `${cur} / ${tot}`;
};

export const formatTimecode = (frame: number, fps: number): string => {
  const safeFrame = Math.max(0, frame);
  const totalSec = safeFrame / Math.max(1, fps);
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  const centis = Math.floor((totalSec - Math.floor(totalSec)) * 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
};

export const formatFrameTag = (frame: number, totalFrames: number): string => {
  const digits = Math.max(4, String(Math.max(0, totalFrames)).length);
  return `F${String(Math.max(0, Math.round(frame))).padStart(digits, '0')}`;
};
