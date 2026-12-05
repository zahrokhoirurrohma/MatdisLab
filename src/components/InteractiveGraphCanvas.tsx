import React, { useMemo, useState } from 'react';
import { GraphEdge, GraphNode, GraphSpec } from '../types/matdis';

interface InteractiveGraphCanvasProps {
  graph: GraphSpec;
  mode?: 'inspect' | 'select_vertices' | 'highlight_only';
  selectedVertices?: string[];
  onToggleVertex?: (vertexId: string) => void;
  correctVertices?: string[];
  showEvaluation?: boolean;
}

export const InteractiveGraphCanvas: React.FC<InteractiveGraphCanvasProps> = ({
  graph,
  mode = 'inspect',
  selectedVertices = [],
  onToggleVertex,
  correctVertices = [],
  showEvaluation = false,
}) => {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);

  const nodeMap = useMemo(() => {
    const map = new Map<string, GraphNode>();
    graph.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [graph.nodes]);

  const activeInspectId = hoveredNodeId || inspectedNodeId;

  const centroid = useMemo(() => {
    if (graph.nodes.length === 0) return { x: 160, y: 110 };
    const sum = graph.nodes.reduce(
      (acc, n) => ({ x: acc.x + n.x, y: acc.y + n.y }),
      { x: 0, y: 0 }
    );
    return {
      x: sum.x / graph.nodes.length,
      y: sum.y / graph.nodes.length,
    };
  }, [graph.nodes]);

  const inspectionStats = useMemo(() => {
    if (!inspectedNodeId || mode !== 'inspect') return null;
    const node = nodeMap.get(inspectedNodeId);
    if (!node) return null;

    let degree = 0;
    let inDeg = 0;
    let outDeg = 0;
    const neighbors = new Set<string>();

    graph.edges.forEach((e) => {
      if (e.from === inspectedNodeId && e.to === inspectedNodeId) {
        degree += 2;
        inDeg += 1;
        outDeg += 1;
        neighbors.add(node.label);
      } else if (e.from === inspectedNodeId) {
        degree += 1;
        outDeg += 1;
        const target = nodeMap.get(e.to);
        if (target) neighbors.add(target.label);
      } else if (e.to === inspectedNodeId) {
        degree += 1;
        inDeg += 1;
        const source = nodeMap.get(e.from);
        if (source) neighbors.add(source.label);
      }
    });

    return {
      label: node.label,
      degree,
      inDeg,
      outDeg,
      neighbors: Array.from(neighbors),
    };
  }, [graph.edges, inspectedNodeId, mode, nodeMap]);

  const renderEdgePath = (edge: GraphEdge) => {
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);
    if (!fromNode || !toNode) return null;

    const isHighlighted =
      activeInspectId !== null &&
      (edge.from === activeInspectId || edge.to === activeInspectId);

    const strokeColor = isHighlighted ? '#0284C7' : '#64748B';
    const strokeWidth = isHighlighted ? 2.4 : 1.75;

    // Self-loop
    if (edge.from === edge.to) {
      const dx = fromNode.x - centroid.x;
      const dy = fromNode.y - centroid.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dx / len;
      const ny = dy / len;
      // If node is near centroid, loop upwards
      const dirX = Math.abs(len) < 10 ? 0 : nx;
      const dirY = Math.abs(len) < 10 ? -1 : ny;
      const px = -dirY;
      const py = dirX;

      const loopDist = 38;
      const spread = 24;
      const c1x = fromNode.x + dirX * loopDist + px * spread;
      const c1y = fromNode.y + dirY * loopDist + py * spread;
      const c2x = fromNode.x + dirX * loopDist - px * spread;
      const c2y = fromNode.y + dirY * loopDist - py * spread;

      const labelX = fromNode.x + dirX * (loopDist * 0.85);
      const labelY = fromNode.y + dirY * (loopDist * 0.85);

      return (
        <g key={edge.id}>
          <path
            d={`M ${fromNode.x} ${fromNode.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${fromNode.x} ${fromNode.y}`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            markerEnd={graph.directed ? 'url(#arrow-head)' : undefined}
          />
          {edge.label && (
            <text
              x={labelX}
              y={labelY}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-[#334155] text-[10px] font-mono font-medium"
            >
              {edge.label}
            </text>
          )}
        </g>
      );
    }

    const dx = toNode.x - fromNode.x;
    const dy = toNode.y - fromNode.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const nodeRadius = 15;

    const startX = fromNode.x + ux * (graph.directed ? nodeRadius - 2 : 0);
    const startY = fromNode.y + uy * (graph.directed ? nodeRadius - 2 : 0);
    const endX = toNode.x - ux * (graph.directed ? nodeRadius + 3 : 0);
    const endY = toNode.y - uy * (graph.directed ? nodeRadius + 3 : 0);

    const offset = edge.curvedOffset || 0;
    const midX = (fromNode.x + toNode.x) / 2;
    const midY = (fromNode.y + toNode.y) / 2;
    const perpX = -uy;
    const perpY = ux;
    const ctrlX = midX + perpX * offset;
    const ctrlY = midY + perpY * offset;

    const d =
      offset !== 0
        ? `M ${startX} ${startY} Q ${ctrlX} ${ctrlY}, ${endX} ${endY}`
        : `M ${startX} ${startY} L ${endX} ${endY}`;

    const labelX = offset !== 0 ? midX + perpX * (offset * 0.6) : midX + perpX * 10;
    const labelY = offset !== 0 ? midY + perpY * (offset * 0.6) : midY + perpY * 10;

    return (
      <g key={edge.id}>
        <path
          d={d}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          markerEnd={graph.directed ? 'url(#arrow-head)' : undefined}
          className="transition-colors duration-150"
        />
        {edge.label && (
          <g>
            <rect
              x={labelX - 10}
              y={labelY - 7}
              width="20"
              height="14"
              rx="3"
              className="fill-[#FFFFFF]/90"
            />
            <text
              x={labelX}
              y={labelY}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-[#1E293B] text-[10px] font-mono font-medium"
            >
              {edge.label}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] overflow-hidden">
      {graph.title && (
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <span className="text-xs font-medium text-[#334155]">{graph.title}</span>
          <span className="text-[11px] font-mono text-[#64748B]">
            {graph.directed ? 'Graf Berarah' : 'Graf Tak Berarah'} · {graph.nodes.length} simpul ·{' '}
            {graph.edges.length} sisi
          </span>
        </div>
      )}

      <div className="relative bg-[#F8FAFC]/60 p-3">
        <svg
          viewBox="0 0 320 220"
          className="w-full h-auto max-h-[260px] select-none"
          role="img"
          aria-label={graph.title || 'Visualisasi Graf Interaktif'}
        >
          <defs>
            <marker
              id="arrow-head"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#475569" />
            </marker>
          </defs>

          {/* Subtle coordinate grid */}
          <pattern id="graph-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
          </pattern>
          <rect width="320" height="220" fill="url(#graph-grid)" opacity="0.55" />

          {/* Edges */}
          <g>{graph.edges.map(renderEdgePath)}</g>

          {/* Nodes */}
          <g>
            {graph.nodes.map((node) => {
              const isSelected = selectedVertices.includes(node.id);
              const isCorrect = correctVertices.includes(node.id);
              const isHovered = hoveredNodeId === node.id;
              const isInspected = inspectedNodeId === node.id;

              let fill = '#FFFFFF';
              let stroke = '#334155';
              let textFill = '#0F172A';

              if (mode === 'select_vertices') {
                if (showEvaluation) {
                  if (isSelected && isCorrect) {
                    fill = '#059669';
                    stroke = '#047857';
                    textFill = '#FFFFFF';
                  } else if (isSelected && !isCorrect) {
                    fill = '#DC2626';
                    stroke = '#B91C1C';
                    textFill = '#FFFFFF';
                  } else if (!isSelected && isCorrect) {
                    fill = '#FEF3C7';
                    stroke = '#D97706';
                    textFill = '#92400E';
                  }
                } else if (isSelected) {
                  fill = '#0284C7';
                  stroke = '#0369A1';
                  textFill = '#FFFFFF';
                }
              } else if (isInspected || isHovered) {
                fill = '#0284C7';
                stroke = '#0369A1';
                textFill = '#FFFFFF';
              } else if (node.partition === 1) {
                fill = '#E0F2FE';
                stroke = '#0284C7';
                textFill = '#0369A1';
              } else if (node.partition === 2) {
                fill = '#ECFDF5';
                stroke = '#059669';
                textFill = '#047857';
              }

              const handleNodeClick = () => {
                if (mode === 'select_vertices' && !showEvaluation && onToggleVertex) {
                  onToggleVertex(node.id);
                } else {
                  setInspectedNodeId((prev) => (prev === node.id ? null : node.id));
                }
              };

              return (
                <g
                  key={node.id}
                  onClick={handleNodeClick}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  className={
                    mode === 'select_vertices' && !showEvaluation
                      ? 'cursor-pointer'
                      : 'cursor-pointer'
                  }
                >
                  {(isSelected || isHovered || isInspected) && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={19}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={1.5}
                      strokeDasharray={showEvaluation && !isSelected && isCorrect ? '3 2' : undefined}
                      opacity={0.45}
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={14}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={2}
                    className="transition-colors duration-150"
                  />
                  <text
                    x={node.x}
                    y={node.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={textFill}
                    className="text-[11px] font-mono font-semibold pointer-events-none"
                  >
                    {node.label.length > 4 ? node.label.slice(0, 3) : node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Interactive footer bar */}
      <div className="px-4 py-2.5 border-t border-[#E2E8F0] bg-[#FFFFFF] text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2">
        {mode === 'select_vertices' ? (
          <span>
            {showEvaluation
              ? `Dipilih: {${selectedVertices.join(', ') || '∅'}} · Kunci: {${correctVertices.join(', ')}}`
              : `Klik simpul pada kanvas untuk memilih (${selectedVertices.length} dipilih)`}
          </span>
        ) : mode === 'inspect' && inspectionStats ? (
          <span className="font-mono text-[#0F172A]">
            Simpul <strong>{inspectionStats.label}</strong> ·{' '}
            {graph.directed
              ? `deg⁻=${inspectionStats.inDeg}, deg⁺=${inspectionStats.outDeg}`
              : `deg(${inspectionStats.label})=${inspectionStats.degree}`}{' '}
            · Tetangga: {inspectionStats.neighbors.length > 0 ? `{${inspectionStats.neighbors.join(', ')}}` : '∅'}
          </span>
        ) : (
          <span>
            Arahkan kursor atau klik simpul untuk menyorot sisi yang bertumpuan.
          </span>
        )}
      </div>
    </div>
  );
};
