import React from 'react';
import {Sequence, staticFile, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {useTimeline} from './timeline';

export type BuiltinSfxKind = 'tick' | 'pulse' | 'latch' | 'whoosh' | 'reveal' | 'subdrop';

export type SfxEvent = {
  at: string | number;
  delayFrames?: number;
  sound: BuiltinSfxKind | string;
  volume?: number;
};

/**
 * Procedural Sound Design Layer.
 * Triggers micro-SFX (clock ticks, data pulses, latch clicks, camera whooshes)
 * aligned to timeline cues, plus optional low-level ambient bed track.
 */
export const SoundStage: React.FC<{
  events?: SfxEvent[];
  ambient?: {src?: string; volume?: number};
}> = ({events = [], ambient}) => {
  const {at, manifest} = useTimeline();
  const {fps} = useVideoConfig();

  const resolveSrc = (sound: string) =>
    sound.includes('/') || sound.endsWith('.wav') || sound.endsWith('.mp3')
      ? staticFile(sound)
      : staticFile(`_shared/sfx/${sound}.wav`);

  return (
    <>
      {ambient ? (
        <Sequence from={0} durationInFrames={manifest.totalFrames} layout="none">
          <Audio src={staticFile(ambient.src ?? '_shared/sfx/ambient.wav')} volume={ambient.volume ?? 0.08} loop />
        </Sequence>
      ) : null}
      {events.map((ev, idx) => {
        const frame = Math.max(0, at(ev.at) + (ev.delayFrames ?? 0));
        return (
          <Sequence key={`${idx}-${ev.sound}-${frame}`} from={frame} durationInFrames={Math.round(fps * 2.5)} layout="none">
            <Audio src={resolveSrc(ev.sound)} volume={ev.volume ?? 0.22} />
          </Sequence>
        );
      })}
    </>
  );
};
