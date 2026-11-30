import {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import ELK, {ElkExtendedEdge, ElkNode} from 'elkjs/lib/elk.bundled.js';

const elk = new ELK();

export type GraphPortSpec = {
  id: string;
  side?: 'WEST' | 'EAST' | 'NORTH' | 'SOUTH';
};

export type GraphNodeSpec = {
  id: string;
  width: number;
  height: number;
  ports?: GraphPortSpec[];
};

export type GraphEdgeSpec = {
  id: string;
  source: string;
  sourcePort?: string;
  target: string;
  targetPort?: string;
};

export type LayoutPoint = {x: number; y: number};

export type ComputedLayout = {
  width: number;
  height: number;
  nodes: Record<string, {x: number; y: number; width: number; height: number; ports: Record<string, LayoutPoint>}>;
  edges: Record<string, {points: LayoutPoint[]; svgPath: string}>;
};

const toSvgPath = (pts: LayoutPoint[], cornerRadius = 8): string => {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];
    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const len1 = Math.hypot(dx1, dy1);
    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;
    const len2 = Math.hypot(dx2, dy2);
    const r = Math.min(cornerRadius, len1 / 2, len2 / 2);
    if (r > 0.5) {
      const p1x = curr.x - (dx1 / len1) * r;
      const p1y = curr.y - (dy1 / len1) * r;
      const p2x = curr.x + (dx2 / len2) * r;
      const p2y = curr.y + (dy2 / len2) * r;
      d += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
    } else {
      d += ` L ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
};

/**
 * Automatic orthogonal hardware & system architecture layout powered by ELKjs.
 * Eliminates manual pixel coordinate guessing for complex buses, crossbars, and pipelines.
 */
export const useAutoLayout = (spec: {
  direction?: 'RIGHT' | 'DOWN';
  nodeGap?: number;
  layerGap?: number;
  nodes: GraphNodeSpec[];
  edges: GraphEdgeSpec[];
}): ComputedLayout | null => {
  const specKey = useMemo(() => JSON.stringify(spec), [spec]);
  const [layout, setLayout] = useState<ComputedLayout | null>(null);

  useEffect(() => {
    const handle = delayRender('elk-auto-layout');
    const graph: ElkNode = {
      id: 'root',
      layoutOptions: {
        'elk.algorithm': 'layered',
        'elk.direction': spec.direction ?? 'RIGHT',
        'elk.edgeRouting': 'ORTHOGONAL',
        'elk.spacing.nodeNode': String(spec.nodeGap ?? 48),
        'elk.layered.spacing.nodeNodeBetweenLayers': String(spec.layerGap ?? 96),
      },
      children: spec.nodes.map((n) => ({
        id: n.id,
        width: n.width,
        height: n.height,
        layoutOptions: n.ports?.length ? {'elk.portConstraints': 'FIXED_SIDE'} : undefined,
        ports: n.ports?.map((p) => ({
          id: `${n.id}.${p.id}`,
          layoutOptions: p.side ? {'elk.port.side': p.side} : undefined,
        })),
      })),
      edges: spec.edges.map((e): ElkExtendedEdge => ({
        id: e.id,
        sources: [e.sourcePort ? `${e.source}.${e.sourcePort}` : e.source],
        targets: [e.targetPort ? `${e.target}.${e.targetPort}` : e.target],
      })),
    };

    elk
      .layout(graph)
      .then((res) => {
        const nodes: ComputedLayout['nodes'] = {};
        for (const child of res.children ?? []) {
          const ports: Record<string, LayoutPoint> = {};
          for (const p of child.ports ?? []) {
            const shortId = p.id.slice(child.id.length + 1);
            ports[shortId] = {x: (child.x ?? 0) + (p.x ?? 0), y: (child.y ?? 0) + (p.y ?? 0)};
          }
          nodes[child.id] = {
            x: child.x ?? 0,
            y: child.y ?? 0,
            width: child.width ?? 0,
            height: child.height ?? 0,
            ports,
          };
        }

        const edges: ComputedLayout['edges'] = {};
        for (const edge of res.edges ?? []) {
          const pts: LayoutPoint[] = [];
          for (const sec of edge.sections ?? []) {
            pts.push(sec.startPoint);
            if (sec.bendPoints) pts.push(...sec.bendPoints);
            pts.push(sec.endPoint);
          }
          edges[edge.id] = {points: pts, svgPath: toSvgPath(pts)};
        }

        setLayout({
          width: res.width ?? 0,
          height: res.height ?? 0,
          nodes,
          edges,
        });
        continueRender(handle);
      })
      .catch((err) => {
        console.error(err);
        continueRender(handle);
      });
  }, [specKey]);

  return layout;
};
