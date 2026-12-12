// DOM 矢量信息层：与 WebGL 摄影机（CinemaCamera）共用同一组位姿，把文字与图解贴进同一个三维世界。
// 文字始终由浏览器按矢量栅格化，不经过贴图，推近后依然清晰；透视一致性由 cameraPath.test.mjs 数值保证。
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {Euler, Matrix4, PerspectiveCamera, Quaternion, Vector3} from 'three';
import {CameraPose, Vec3, cssMatrix3d, focalLengthPx, projectPoint} from './cameraPath';
import {H, W} from './theme';

/** 1 世界单位 = 100 个设计像素（元素自身坐标系）。 */
export const PX_PER_UNIT = 100;

/**
 * 透视容器。等价于 three 透视相机：容器 `perspective` = 焦距，相机层先 translateZ(焦距)
 * 再施加 view 矩阵，子级 WorldPlane 只需给出自身的 model 矩阵。
 */
export const WorldStage: React.FC<{pose: CameraPose; children: React.ReactNode}> = ({pose, children}) => {
  const camera = useMemo(() => new PerspectiveCamera(pose.fov, W / H, 0.1, 600), []);
  camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
  camera.up.set(0, 1, 0);
  camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
  camera.fov = pose.fov;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  const focal = focalLengthPx(pose.fov, H);
  return (
    <AbsoluteFill style={{perspective: `${focal}px`, perspectiveOrigin: '50% 50%', pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 0,
          height: 0,
          transformStyle: 'preserve-3d',
          transform: `translateZ(${focal}px) ${cssMatrix3d(camera.matrixWorldInverse.elements, PX_PER_UNIT)}`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/**
 * 世界中的一块信息面：元素系 u 朝右、v 朝下，对应世界 y 朝上。
 * `rotation` 为欧拉角（弧度），顺序与 three 默认一致（'XYZ'）；平躺的面用 'YXZ'。
 */
export const WorldPlane: React.FC<{
  position: Vec3;
  rotation?: Vec3;
  order?: Euler['order'];
  width: number;
  height: number;
  offset?: Vec3; // 沿平面自身坐标系的附加平移，例如贴到实体正面之外
  opacity?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  position,
  rotation = [0, 0, 0],
  order = 'XYZ',
  width,
  height,
  offset,
  opacity = 1,
  style,
  children,
}) => {
  const model = useMemo(() => {
    const m = new Matrix4().compose(
      new Vector3(position[0], position[1], position[2]),
      new Quaternion().setFromEuler(new Euler(rotation[0], rotation[1], rotation[2], order)),
      new Vector3(1, 1, 1),
    );
    if (offset) m.multiply(new Matrix4().makeTranslation(offset[0], offset[1], offset[2]));
    return m;
  }, [
    position[0],
    position[1],
    position[2],
    rotation[0],
    rotation[1],
    rotation[2],
    order,
    offset?.[0],
    offset?.[1],
    offset?.[2],
  ]);
  const w = width * PX_PER_UNIT;
  const h = height * PX_PER_UNIT;
  if (opacity <= 0.002) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: -w / 2,
        top: -h / 2,
        width: w,
        height: h,
        transformOrigin: '50% 50%',
        transform: cssMatrix3d(model.elements, PX_PER_UNIT),
        backfaceVisibility: 'hidden',
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * 始终朝向观众的标注：锚定在世界点上，位置随摄影机移动，文字保持正向、不随透视变形。
 */
export const WorldLabel: React.FC<{
  pose: CameraPose;
  at: Vec3;
  dx?: number;
  dy?: number;
  opacity?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({pose, at, dx = 0, dy = 0, opacity = 1, style, children}) => {
  const p = projectPoint(pose, at, W, H);
  if (!p.inFront || opacity <= 0.002) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: p.x + dx,
        top: p.y + dy,
        transform: 'translate(-50%, -50%)',
        whiteSpace: 'nowrap',
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
