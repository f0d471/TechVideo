import React from 'react';
import {interpolate} from 'remotion';
import {StageBeat} from '../../../src/core/motion';
import {useTheme} from '../../../src/core/theme';
import {useTimeline} from '../../../src/core/timeline';

/**
 * Daylight Keynote Cold Open (00:00 – 00:03.2).
 * Single sculpted porcelain silicon emblem + bold editorial display typography on pure white studio space.
 */
export const ColdOpenTitle: React.FC = () => {
  const theme = useTheme();
  const {f, springAt} = useTimeline();

  const emblemIn = springAt('open_die', 0, 'heavy');
  const titleIn = springAt('title_in', 0, 'smooth');
  const tiltX = interpolate(emblemIn, [0, 1], [18, 4]);
  const sweep = interpolate(f, [0, 120], [-30, 130], {extrapolateRight: 'clamp'});

  return (
    <StageBeat from={0} to="act1_start" fadeInFrames={14} fadeOutFrames={16}>
      <div style={{perspective: '1400px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {/* Tactile Brushed-Porcelain Silicon Emblem */}
        <div
          style={{
            width: 440,
            height: 220,
            borderRadius: 32,
            background: 'linear-gradient(165deg, #FFFFFF 0%, #F1F5F9 100%)',
            border: '1px solid rgba(15, 23, 42, 0.08)',
            boxShadow:
              '0 34px 80px rgba(15, 23, 42, 0.085), 0 8px 22px rgba(15, 23, 42, 0.04), inset 0 1px 0 #FFFFFF',
            transform: `rotateX(${tiltX}deg)`,
            padding: 26,
            display: 'grid',
            gridTemplateColumns: 'repeat(8, 1fr)',
            gap: 12,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Subtle daylight sheen */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(115deg, transparent ${sweep - 24}%, rgba(255, 255, 255, 0.85) ${sweep}%, transparent ${sweep + 24}%)`,
              pointerEvents: 'none',
            }}
          />

          {Array.from({length: 8}, (_, i) => {
            const isPrimary = i === 2 || i === 5;
            const isEmerald = i === 4;
            return (
              <div
                key={i}
                style={{
                  borderRadius: 12,
                  background: isPrimary
                    ? 'linear-gradient(180deg, #0066FF 0%, #3B82F6 100%)'
                    : isEmerald
                      ? 'linear-gradient(180deg, #059669 0%, #10B981 100%)'
                      : 'linear-gradient(180deg, #E2E8F0 0%, #EEF2F6 100%)',
                  boxShadow: isPrimary
                    ? '0 8px 20px rgba(0, 102, 255, 0.24)'
                    : isEmerald
                      ? '0 8px 20px rgba(5, 150, 105, 0.22)'
                      : 'inset 0 1px 2px rgba(15, 23, 42, 0.05)',
                }}
              />
            );
          })}
        </div>

        {/* Clean High-Contrast Hero Typography */}
        <div
          style={{
            marginTop: 48,
            textAlign: 'center',
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 14}px)`,
          }}
        >
          <div
            style={{
              fontFamily: theme.fonts.display,
              fontSize: 70,
              fontWeight: 700,
              letterSpacing: '-0.035em',
              color: theme.ink,
              lineHeight: 1.12,
            }}
          >
            Shared Memory 与异或编址
          </div>
          <div
            style={{
              marginTop: 16,
              fontFamily: theme.fonts.sans,
              fontSize: 27,
              fontWeight: 400,
              color: theme.inkSecondary,
              letterSpacing: '-0.005em',
            }}
          >
            从 32 路存储体冲突到零开销{' '}
            <span style={{color: theme.accentPrimary, fontWeight: 600}}>XOR Swizzling</span>
          </div>
        </div>
      </div>
    </StageBeat>
  );
};
