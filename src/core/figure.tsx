import React, {useId} from 'react';
import {Img, staticFile} from 'remotion';
import {
  FigureSource,
  formatAttributionLine,
  formatLicenseBadge,
  isGreenLightLicense,
  resolveRefAssetPath,
} from './figureMeta';
import {useTheme} from './theme';

export type FigureCallout = {
  /** 相对图像视口（或指定 imageAspect 精确图幅）的归一化坐标 [0..1] */
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  color?: string;
  labelPos?: 'top' | 'bottom' | 'inside' | 'none';
  opacity?: number;
};

/**
 * 阴影聚光区域（Shadow Spotlight Window）：
 * 将原图中非重点区域压入深色阴影遮罩，仅以 100% 原始清晰度照亮选定结构区块，
 * 直观呈现控制逻辑、缓存与算术阵列在真实文献原图中的面积对比。
 */
export type FigureSpotlight = {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  color?: string;
  labelPos?: 'top' | 'bottom' | 'inside' | 'none';
  borderWidth?: number;
};

/**
 * 学术文献原图装裱组件（Academic Primary-Source Plate）。
 * 采用严谨的瑞士国际主义排版与零圆角（0px）直角装裱规范：
 * 直接读取 videos/<episodeId>/model/refs/ 下的高清一手原图，支持精确图幅阴影聚光遮罩（spotlights）与直角标定框（callouts）。
 */
export const FigurePlate: React.FC<{
  episodeId: string;
  source: FigureSource;
  width: number;
  height: number;
  fit?: 'contain' | 'cover';
  /** 原图真实宽高比（naturalWidth / naturalHeight），传入后 spotlights 与 callouts 精确对齐原图像素边界 */
  imageAspect?: number;
  imgBackground?: string;
  caption?: string;
  callouts?: readonly FigureCallout[];
  spotlights?: readonly FigureSpotlight[];
  /** 阴影遮罩不透明度（0..1，默认 0.72），仅在 spotlights 非空时生效 */
  dimOpacity?: number;
  compact?: boolean;
  style?: React.CSSProperties;
}> = ({
  episodeId,
  source,
  width,
  height,
  fit = 'contain',
  imageAspect,
  imgBackground = '#FFFFFF',
  caption,
  callouts = [],
  spotlights = [],
  dimOpacity = 0.72,
  compact = false,
  style,
}) => {
  const theme = useTheme();
  const maskId = `fig-spot-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const green = isGreenLightLicense(source.license);
  const badgeBg = green ? theme.accentTertiarySoft : theme.surfaceRecessed;
  const badgeColor = green ? theme.accentTertiary : theme.inkSecondary;

  const padX = compact ? 16 : 20;
  const viewportW = Math.max(1, width - padX * 2 - 2);
  let imgBoxW = viewportW;
  let imgBoxH = height;
  if (imageAspect && imageAspect > 0 && fit === 'contain') {
    const vpAspect = viewportW / height;
    if (vpAspect > imageAspect) {
      imgBoxH = height;
      imgBoxW = height * imageAspect;
    } else {
      imgBoxW = viewportW;
      imgBoxH = viewportW / imageAspect;
    }
  }
  const hasSpotlights = spotlights.length > 0 && dimOpacity > 0.01;

  return (
    <div
      style={{
        position: 'relative',
        width,
        borderRadius: 0,
        backgroundColor: theme.surface,
        border: `1px solid ${theme.borderHighlight}`,
        padding: compact ? '14px 16px 12px' : '16px 20px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 8 : 10,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -1,
          right: -1,
          top: -1,
          height: 2,
          backgroundColor: theme.ink,
          pointerEvents: 'none',
        }}
      />

      {/* 顶部论文图号 + 直角许可印章 */}
      {compact ? (
        <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <span
              style={{
                fontFamily: theme.fonts.mono,
                fontSize: 12.5,
                fontWeight: 700,
                color: theme.accentPrimary,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {source.figLabel}
            </span>
            <span
              style={{
                fontFamily: theme.fonts.mono,
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                padding: '2px 7px',
                borderRadius: 0,
                backgroundColor: badgeBg,
                color: badgeColor,
                whiteSpace: 'nowrap',
                border: `1px solid ${theme.border}`,
              }}
            >
              {formatLicenseBadge(source)}
            </span>
          </div>
          <div
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: 15,
              fontWeight: 700,
              color: theme.ink,
              lineHeight: 1.32,
            }}
          >
            {source.title}
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 10,
              minWidth: 0,
            }}
          >
            <span
              style={{
                fontFamily: theme.fonts.mono,
                fontSize: 13.5,
                fontWeight: 700,
                color: theme.accentPrimary,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {source.figLabel}
            </span>
            <span
              style={{
                fontFamily: theme.fonts.sans,
                fontSize: 16.5,
                fontWeight: 700,
                color: theme.ink,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {source.title}
            </span>
          </div>
          <span
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              padding: '3px 8px',
              borderRadius: 0,
              backgroundColor: badgeBg,
              color: badgeColor,
              whiteSpace: 'nowrap',
              border: `1px solid ${theme.border}`,
            }}
          >
            {formatLicenseBadge(source)}
          </span>
        </div>
      )}

      {/* 中央一手原图视口 + 精确图幅阴影聚光遮罩 + 直角光学标定框 */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height,
          borderRadius: 0,
          backgroundColor: imgBackground,
          border: `1px solid ${theme.border}`,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: imageAspect ? imgBoxW : '100%',
            height: imageAspect ? imgBoxH : '100%',
            flexShrink: 0,
          }}
        >
          <Img
            src={staticFile(resolveRefAssetPath(episodeId, source.file))}
            style={{
              width: '100%',
              height: '100%',
              objectFit: imageAspect ? 'fill' : fit,
              display: 'block',
            }}
          />

          {/* 阴影遮罩层：压暗非重点区域，仅照亮 spotlights 区域 */}
          {hasSpotlights ? (
            <svg
              viewBox="0 0 1000 1000"
              preserveAspectRatio="none"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
            >
              <defs>
                <mask id={maskId}>
                  <rect x={0} y={0} width={1000} height={1000} fill="#FFFFFF" />
                  {spotlights.map((sp, i) => (
                    <rect
                      key={i}
                      x={sp.x * 1000}
                      y={sp.y * 1000}
                      width={sp.w * 1000}
                      height={sp.h * 1000}
                      fill="#000000"
                    />
                  ))}
                </mask>
              </defs>
              <rect
                x={0}
                y={0}
                width={1000}
                height={1000}
                fill={`rgba(10, 12, 16, ${dimOpacity})`}
                mask={`url(#${maskId})`}
              />
            </svg>
          ) : null}

          {/* 聚光区高亮边界与标签 */}
          {spotlights.map((sp, idx) => {
            const color = sp.color ?? theme.accentPrimary;
            const labelPos = sp.labelPos ?? 'inside';
            const labelTop =
              labelPos === 'bottom'
                ? 'calc(100% + 4px)'
                : labelPos === 'inside'
                  ? '6px'
                  : '-28px';
            return (
              <div
                key={`spot-${idx}`}
                style={{
                  position: 'absolute',
                  left: `${sp.x * 100}%`,
                  top: `${sp.y * 100}%`,
                  width: `${sp.w * 100}%`,
                  height: `${sp.h * 100}%`,
                  border: `${sp.borderWidth ?? 2}px solid ${color}`,
                  borderRadius: 0,
                  boxSizing: 'border-box',
                  pointerEvents: 'none',
                }}
              >
                {sp.label && labelPos !== 'none' ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: labelPos === 'inside' ? 6 : -2,
                      top: labelTop,
                      padding: '3px 9px',
                      borderRadius: 0,
                      backgroundColor: color,
                      color: '#FFFFFF',
                      fontFamily: theme.fonts.sans,
                      fontSize: compact ? 12 : 13,
                      fontWeight: 700,
                      letterSpacing: '0.02em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {sp.label}
                  </div>
                ) : null}
              </div>
            );
          })}

          {callouts.map((c, idx) => {
            const color = c.color ?? theme.accentPrimary;
            const op = c.opacity ?? 1;
            if (op <= 0.01) return null;
            const labelPos = c.labelPos ?? 'top';
            const labelTop =
              labelPos === 'bottom'
                ? 'calc(100% + 4px)'
                : labelPos === 'inside'
                  ? '6px'
                  : '-28px';
            return (
              <div
                key={`${c.label ?? 'callout'}-${idx}`}
                style={{
                  position: 'absolute',
                  left: `${c.x * 100}%`,
                  top: `${c.y * 100}%`,
                  width: `${c.w * 100}%`,
                  height: `${c.h * 100}%`,
                  border: `2px solid ${color}`,
                  borderRadius: 0,
                  backgroundColor: `${color}16`,
                  opacity: op,
                  pointerEvents: 'none',
                }}
              >
                {c.label && labelPos !== 'none' ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: labelPos === 'inside' ? 6 : -2,
                      top: labelTop,
                      padding: '3px 8px',
                      borderRadius: 0,
                      backgroundColor: color,
                      color: '#FFFFFF',
                      fontFamily: theme.fonts.sans,
                      fontSize: compact ? 12 : 12.5,
                      fontWeight: 700,
                      letterSpacing: '0.02em',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {c.label}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* 底部标准学术图注与出处 */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          paddingTop: 2,
        }}
      >
        {caption ? (
          <div
            style={{
              fontFamily: theme.fonts.sans,
              fontSize: compact ? 13.5 : 15,
              color: theme.ink,
              lineHeight: 1.42,
            }}
          >
            {caption}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: theme.fonts.mono,
            fontSize: compact ? 11 : 12,
            color: theme.inkMuted,
            lineHeight: 1.35,
          }}
        >
          {formatAttributionLine(source)}
        </div>
      </div>
    </div>
  );
};
