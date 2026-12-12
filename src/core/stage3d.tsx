import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {ContactShadows, RoundedBox} from '@react-three/drei';
import {
  BackSide,
  CanvasTexture,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Texture,
} from 'three';
import {CameraPose, Vec3} from './cameraPath';
import {H, W} from './theme';
import {useTimeline} from './timeline';

/**
 * Deterministic frame-synced Three.js / R3F 3D Stage.
 * Renders WebGL shaders, PBR hardware meshes, or instanced GPU thread arrays
 * at exact frame timestamps, composited seamlessly with 2D vector overlays.
 */
export const Stage3D: React.FC<{
  camera?: {position?: [number, number, number]; fov?: number; near?: number; far?: number};
  orthographic?: boolean;
  opacity?: number;
  children: React.ReactNode;
}> = ({
  camera = {position: [0, 4, 10], fov: 38, near: 0.1, far: 200},
  orthographic = false,
  opacity = 1,
  children,
}) => {
  if (opacity <= 0.001) return null;
  return (
    <AbsoluteFill style={{opacity}}>
      <ThreeCanvas
        width={W}
        height={H}
        orthographic={orthographic}
        camera={camera}
        gl={{antialias: true, alpha: true, powerPreference: 'high-performance'}}
      >
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/**
 * Places the R3F camera from a frame-derived pose. Runs on every render (no useFrame,
 * no clock), so the WebGL view and the DOM `WorldStage` overlay always share one pose.
 */
export const CinemaCamera: React.FC<{pose: CameraPose; near?: number; far?: number}> = ({
  pose,
  near = 0.2,
  far = 600,
}) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
  camera.up.set(0, 1, 0);
  camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
  camera.fov = pose.fov;
  camera.near = near;
  camera.far = far;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return null;
};

/**
 * Offline product-photography lighting: a sealed softbox set is baked once into a PMREM
 * environment map (no HDR download, no network, identical on every frame and machine).
 * PBR materials pick up the softbox reflections directly as image-based lighting.
 */
export const StudioLighting: React.FC<{intensity?: number}> = ({intensity = 1}) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useLayoutEffect(() => {
    const set = new Scene();
    const trash: {dispose: () => void}[] = [];
    const add = (geo: PlaneGeometry | SphereGeometry, mat: MeshBasicMaterial, pos?: Vec3) => {
      const mesh = new Mesh(geo, mat);
      if (pos) {
        mesh.position.set(pos[0], pos[1], pos[2]);
        mesh.lookAt(0, 0, 0);
      }
      set.add(mesh);
      trash.push(geo, mat);
    };
    // 低强度穹顶：暗部金属与桌面有基本的反射底色，不至于一片死黑
    add(new SphereGeometry(44, 24, 16), new MeshBasicMaterial({color: new Color(0.085, 0.085, 0.098), side: BackSide}));
    // 主光柔光箱（左前上）、顶部大面柔光、右后长条轮廓光、正面低位补光、后上方大面反光（低机位时落在水平盖板上）
    const panel = (w: number, h: number, pos: Vec3, r: number, g: number, b: number) =>
      add(new PlaneGeometry(w, h), new MeshBasicMaterial({color: new Color(r, g, b), side: DoubleSide}), pos);
    panel(14, 9, [-7, 13, 9], 7, 7, 7);
    panel(20, 20, [0, 18, -3], 1.7, 1.7, 1.85);
    panel(2.5, 16, [13, 7, -7], 9, 9, 9.5);
    panel(16, 5, [0, 3, 16], 0.9, 0.9, 0.95);
    panel(26, 7, [2, 7, -18], 2.2, 2.2, 2.3);

    const pmrem = new PMREMGenerator(gl);
    const rt = pmrem.fromScene(set, 0.04);
    scene.environment = rt.texture;
    scene.environmentIntensity = intensity;
    for (const d of trash) d.dispose();
    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity]);

  return (
    <>
      <directionalLight position={[-5, 11, 7]} intensity={1.6} />
      <directionalLight position={[9, 6, -6]} intensity={0.5} color="#DCE6FF" />
    </>
  );
};

/** 中心不透明、边缘透明的径向 alpha 贴图，让桌面溶进页面背景。 */
const radialFadeTexture = (): Texture => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.5, '#FFFFFF');
    g.addColorStop(1, '#000000');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new CanvasTexture(canvas);
};

/**
 * Glossy studio table: dark, low-roughness, reflects the baked softboxes.
 * envMapIntensity 只压低桌面自己的环境反射——同一组柔光箱照在水平盖板上仍然是亮的。
 */
export const StudioFloor: React.FC<{
  color?: string;
  roughness?: number;
  metalness?: number;
  envMapIntensity?: number;
  size?: [number, number];
}> = ({color = '#08090C', roughness = 0.6, metalness = 0.3, envMapIntensity = 0.3, size = [150, 90]}) => {
  const fade = useMemo(() => radialFadeTexture(), []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        envMapIntensity={envMapIntensity}
        transparent
        alphaMap={fade}
      />
    </mesh>
  );
};

/** 帧同步的接触阴影：把实体压在桌面上，不引入带方向的投影贴图。 */
export const ContactShadow: React.FC<{at: Vec3; scale: number; far?: number; blur?: number; opacity?: number}> = ({
  at,
  scale,
  far = 2.5,
  blur = 2.4,
  opacity = 0.75,
}) => <ContactShadows position={at} scale={scale} far={far} blur={blur} opacity={opacity} resolution={512} frames={1} color="#000000" />;

/** Thin beveled slab: the physical body of an information carrier (code sheet, stage plate). */
export const StudioSlab: React.FC<{
  size: [number, number, number]; // width (x), height (y), thickness (z)
  color?: string;
  metalness?: number;
  roughness?: number;
  position?: Vec3;
  rotation?: Vec3;
  radius?: number;
  opacity?: number;
}> = ({
  size,
  color = '#1A1C21',
  metalness = 0.85,
  roughness = 0.32,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.06,
  opacity = 1,
}) => {
  if (opacity <= 0.002) return null;
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={size} radius={Math.min(radius, size[2] / 2.2)} smoothness={3}>
        <meshStandardMaterial
          color={color}
          metalness={metalness}
          roughness={roughness}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </RoundedBox>
    </group>
  );
};

export type PackageTextures = {
  brushed: Texture; // 拉丝粗糙度条纹（散热盖）
  die: Texture; // 裸露硅片的细微结构
  etch: Texture | null; // 激光刻字（RGBA，透明底）
};

type PackageTop =
  | {kind: 'lid'; size?: [number, number]; height?: number; color?: string}
  | {kind: 'die'; size: [number, number]};

const SUBSTRATE_H = 0.14;
const DIE_H = 0.09;
const CAP: [number, number, number] = [0.2, 0.07, 0.34];

/**
 * Parametric silicon package standing on the floor (y = 0): PCB substrate, SMD capacitors,
 * and either a nickel-plated heat spreader (CPU) or an exposed flip-chip die (GPU).
 * Dimensions are in stage units. The form is generic — on screen it must be labelled as a
 * representation, never as a specific product's real internal structure.
 */
export const SiliconPackage: React.FC<{
  size: [number, number];
  top: PackageTop;
  textures: PackageTextures;
  substrateColor?: string;
  capColor?: string;
  caps?: boolean;
  position?: Vec3;
  rotation?: Vec3;
}> = ({
  size,
  top,
  textures,
  substrateColor = '#16211B',
  capColor = '#807663',
  caps = true,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const [sx, sz] = size;
  const inner: [number, number] = top.kind === 'lid' ? top.size ?? [sx * 0.78, sz * 0.78] : top.size;
  const lidH = top.kind === 'lid' ? top.height ?? 0.24 : DIE_H;
  const lidColor = top.kind === 'lid' ? top.color ?? '#C9CBC6' : '#343842';
  const marginX = (sx - inner[0]) / 2;
  const marginZ = (sz - inner[1]) / 2;
  const capY = SUBSTRATE_H + CAP[1] / 2;

  // 贴片电容排在基板边缘与盖/裸片之间的环带上：
  // 前/后两排只占中间段并让开转角，左/右两列贯通，四角因此不会叠在一起。
  const capParts: {at: [number, number, number]; along: 'x' | 'z'}[] = [];
  const capFits = marginX > CAP[2] * 1.2 && marginZ > CAP[2] * 1.2 && marginX > CAP[0] * 2.2;
  if (caps && capFits) {
    const count = (len: number) => Math.max(3, Math.round(len / 0.5));
    const nx = count(inner[0]);
    for (let i = 0; i < nx; i++) {
      const x = -inner[0] / 2 + ((i + 0.5) * inner[0]) / nx;
      capParts.push({at: [x, capY, sz / 2 - marginZ / 2], along: 'z'}, {at: [x, capY, -sz / 2 + marginZ / 2], along: 'z'});
    }
    const nz = count(sz);
    for (let i = 0; i < nz; i++) {
      const z = -sz / 2 + ((i + 0.5) * sz) / nz;
      capParts.push({at: [sx / 2 - marginX / 2, capY, z], along: 'x'}, {at: [-sx / 2 + marginX / 2, capY, z], along: 'x'});
    }
  }

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[sx, SUBSTRATE_H, sz]} radius={0.03} smoothness={2} position={[0, SUBSTRATE_H / 2, 0]}>
        <meshStandardMaterial color={substrateColor} roughness={0.5} metalness={0.15} />
      </RoundedBox>
      {capParts.map((c, i) => (
        <mesh key={i} position={c.at}>
          <boxGeometry args={c.along === 'z' ? CAP : [CAP[2], CAP[1], CAP[0]]} />
          <meshStandardMaterial color={capColor} roughness={0.45} metalness={0.6} />
        </mesh>
      ))}
      {top.kind === 'lid' ? (
        <group position={[0, SUBSTRATE_H, 0]}>
          <RoundedBox args={[inner[0], lidH, inner[1]]} radius={Math.min(0.07, lidH * 0.45)} smoothness={4} position={[0, lidH / 2, 0]}>
            <meshStandardMaterial
              color={lidColor}
              metalness={0.79}
              roughness={0.7}
              roughnessMap={textures.brushed}
              bumpMap={textures.brushed}
              bumpScale={0.028}
            />
          </RoundedBox>
          {textures.etch ? (
            <mesh position={[0, lidH + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[inner[0] * 0.9, inner[1] * 0.9]} />
              <meshStandardMaterial transparent map={textures.etch} roughness={0.8} metalness={0.5} />
            </mesh>
          ) : null}
        </group>
      ) : (
        <group position={[0, SUBSTRATE_H, 0]}>
          <RoundedBox args={[inner[0] + 0.44, 0.03, inner[1] + 0.44]} radius={0.012} smoothness={1} position={[0, 0.015, 0]}>
            <meshStandardMaterial color="#0B0C0F" roughness={0.6} metalness={0.2} />
          </RoundedBox>
          <RoundedBox args={[inner[0], DIE_H, inner[1]]} radius={0.012} smoothness={2} position={[0, 0.03 + DIE_H / 2, 0]}>
            <meshPhysicalMaterial
              color={lidColor}
              metalness={0.62}
              roughness={0.72}
              roughnessMap={textures.die}
              clearcoat={0.12}
              clearcoatRoughness={0.6}
            />
          </RoundedBox>
        </group>
      )}
    </group>
  );
};

/**
 * Composites pre-rendered Blender Cycles/EEVEE footage (e.g. MP4 or transparent WebM)
 * onto the timeline with frame-exact decoding via Remotion's OffthreadVideo.
 */
export const BlenderClip: React.FC<{
  src: string; // Relative to videos/ publicDir, e.g. '<id>/renders/die-zoom.webm'
  at?: string | number;
  durationInFrames: number;
  transparent?: boolean;
  opacity?: number;
  mixBlendMode?: React.CSSProperties['mixBlendMode'];
}> = ({src, at = 0, durationInFrames, transparent = false, opacity = 1, mixBlendMode}) => {
  const {at: resolveAt} = useTimeline();
  const from = resolveAt(at);
  return (
    <Sequence from={from} durationInFrames={durationInFrames} layout="none">
      <AbsoluteFill style={{opacity, mixBlendMode}}>
        <OffthreadVideo
          src={staticFile(src)}
          transparent={transparent}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
    </Sequence>
  );
};
