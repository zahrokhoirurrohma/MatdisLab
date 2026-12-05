import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Maximize2,
  Search,
  ZoomIn,
  ZoomOut,
  ArrowRight,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { MindMapNode, StudyModule } from '../types/matdis';
import { InteractiveGraphCanvas } from './InteractiveGraphCanvas';

interface MindMapExplorerProps {
  module: StudyModule;
  masteredIds: string[];
  onToggleMastered: (nodeId: string) => void;
  onStartChapterQuiz: (chapterId: string) => void;
}

interface PositionedNode {
  node: MindMapNode;
  x: number;
  y: number;
  depth: number;
}

const CATEGORY_LABEL: Record<MindMapNode['category'], string> = {
  root: 'Modul Utama',
  topic: 'Topik Bab',
  definition: 'Definisi',
  theorem: 'Teorema',
  example: 'Contoh',
};

export const MindMapExplorer: React.FC<MindMapExplorerProps> = ({
  module,
  masteredIds,
  onToggleMastered,
  onStartChapterQuiz,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    module.mindMapNodes[0]?.id || 'root'
  );
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [collapsedTopics, setCollapsedTopics] = useState<Record<string, boolean>>({});
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 24, y: 24 });
  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Reset selected node if module changes
  const activeNode = useMemo(() => {
    return (
      module.mindMapNodes.find((n) => n.id === selectedNodeId) ||
      module.mindMapNodes[0] ||
      null
    );
  }, [module.mindMapNodes, selectedNodeId]);

  const filteredNodes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return module.mindMapNodes.filter((n) => {
      if (n.category === 'root') return true;
      if (chapterFilter !== 'all' && n.chapterId !== chapterFilter) return false;
      if (n.parentId && collapsedTopics[n.parentId] && n.category !== 'topic') return false;
      if (query) {
        const matchSelf =
          n.label.toLowerCase().includes(query) ||
          n.summary.toLowerCase().includes(query);
        // Keep topic nodes if any of their children match
        const hasMatchingChild = module.mindMapNodes.some(
          (c) =>
            c.parentId === n.id &&
            (c.label.toLowerCase().includes(query) || c.summary.toLowerCase().includes(query))
        );
        return matchSelf || hasMatchingChild;
      }
      return true;
    });
  }, [module.mindMapNodes, chapterFilter, collapsedTopics, searchQuery]);

  // Deterministic clean left-to-right tree layout without node overlap
  const layout = useMemo(() => {
    const root = filteredNodes.find((n) => n.parentId === null) || filteredNodes[0];
    if (!root) return { nodes: [] as PositionedNode[], edges: [] as { from: PositionedNode; to: PositionedNode }[], width: 880, height: 520 };

    const childrenMap = new Map<string, MindMapNode[]>();
    filteredNodes.forEach((n) => {
      if (n.parentId) {
        const list = childrenMap.get(n.parentId) || [];
        list.push(n);
        childrenMap.set(n.parentId, list);
      }
    });

    const ROW_H = 82;
    const COL_W = 280;
    let currentY = 30;
    const positioned = new Map<string, PositionedNode>();

    const placeSubtree = (node: MindMapNode, depth: number): number => {
      const children = childrenMap.get(node.id) || [];
      if (children.length === 0) {
        const y = currentY;
        currentY += ROW_H;
        positioned.set(node.id, { node, x: depth * COL_W + 20, y, depth });
        return y;
      }

      const childYs = children.map((child) => placeSubtree(child, depth + 1));
      const midY = (childYs[0] + childYs[childYs.length - 1]) / 2;
      positioned.set(node.id, { node, x: depth * COL_W + 20, y: midY, depth });
      return midY;
    };

    placeSubtree(root, 0);

    const nodes = Array.from(positioned.values());
    const edges: { from: PositionedNode; to: PositionedNode }[] = [];
    nodes.forEach((p) => {
      if (p.node.parentId) {
        const parent = positioned.get(p.node.parentId);
        if (parent) {
          edges.push({ from: parent, to: p });
        }
      }
    });

    const maxX = Math.max(...nodes.map((n) => n.x + 240), 860);
    const maxY = Math.max(...nodes.map((n) => n.y + 80), 480);

    return { nodes, edges, width: maxX, height: maxY };
  }, [filteredNodes]);

  // Highlight ancestor chain of activeNode
  const ancestorChainIds = useMemo(() => {
    const ids = new Set<string>();
    let curr: MindMapNode | undefined = activeNode || undefined;
    while (curr) {
      ids.add(curr.id);
      curr = curr.parentId
        ? module.mindMapNodes.find((n) => n.id === curr?.parentId)
        : undefined;
    }
    return ids;
  }, [activeNode, module.mindMapNodes]);

  const totalConceptCount = module.mindMapNodes.filter((n) => n.category !== 'root').length;
  const masteredCount = module.mindMapNodes.filter(
    (n) => n.category !== 'root' && masteredIds.includes(n.id)
  ).length;

  const toggleTopicCollapse = (topicId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedTopics((prev) => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({ x: dragRef.current.origX + dx, y: dragRef.current.origY + dy });
  };

  const handleMouseUp = () => {
    dragRef.current.dragging = false;
  };

  const resetViewport = () => {
    setZoom(1);
    setPan({ x: 24, y: 24 });
  };

  const activeChapter = activeNode
    ? module.chapters.find((c) => c.id === activeNode.chapterId)
    : undefined;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari konsep atau definisi..."
              className="pl-9 pr-3 py-1.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] w-56"
            />
          </div>

          <select
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
            aria-label="Filter bab"
            className="px-3 py-1.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0284C7]"
          >
            <option value="all">Semua Bab ({module.chapters.length})</option>
            {module.chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#475569]">
          <span className="font-mono tabular-nums">
            Dikuasai: <strong className="text-[#0F172A]">{masteredCount}/{totalConceptCount}</strong>
          </span>
          <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
          <div className="flex items-center gap-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.55, +(z - 0.15).toFixed(2)))}
              className="p-1.5 rounded-md hover:bg-[#FFFFFF] text-[#334155] transition-colors"
              title="Perkecil"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-xs tabular-nums text-[#334155]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
              className="p-1.5 rounded-md hover:bg-[#FFFFFF] text-[#334155] transition-colors"
              title="Perbesar"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={resetViewport}
              className="p-1.5 rounded-md hover:bg-[#FFFFFF] text-[#334155] transition-colors"
              title="Reset posisi kanvas"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Two-Zone Sandbox: 65% Interactive Mind Map Stage + 35% Concept Detail Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-5 items-start">
        {/* Left Zone: Mind Map Stage */}
        <div
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="relative h-[560px] lg:h-[640px] rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] overflow-hidden cursor-grab active:cursor-grabbing select-none"
        >
          {/* Subtle dot grid */}
          <div
            className="absolute inset-0 pointer-events-none opacity-60"
            style={{
              backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />

          <div
            className="absolute top-0 left-0 origin-top-left transition-transform duration-75"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              width: layout.width,
              height: layout.height,
            }}
          >
            {/* SVG Connections */}
            <svg
              width={layout.width}
              height={layout.height}
              className="absolute inset-0 pointer-events-none"
            >
              {layout.edges.map(({ from, to }) => {
                const startX = from.x + 218;
                const startY = from.y + 30;
                const endX = to.x;
                const endY = to.y + 30;
                const c1x = startX + 34;
                const c2x = endX - 34;

                const isHighlighted =
                  ancestorChainIds.has(from.node.id) && ancestorChainIds.has(to.node.id);

                return (
                  <path
                    key={`${from.node.id}-${to.node.id}`}
                    d={`M ${startX} ${startY} C ${c1x} ${startY}, ${c2x} ${endY}, ${endX} ${endY}`}
                    fill="none"
                    stroke={isHighlighted ? '#0284C7' : '#CBD5E1'}
                    strokeWidth={isHighlighted ? 2.4 : 1.6}
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            {layout.nodes.map(({ node, x, y }) => {
              const isSelected = activeNode?.id === node.id;
              const isMastered = masteredIds.includes(node.id);
              const isTopic = node.category === 'topic';
              const isCollapsed = !!collapsedTopics[node.id];
              const hasChildren = module.mindMapNodes.some((n) => n.parentId === node.id);

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{ left: x, top: y }}
                  className={`absolute w-[218px] text-left rounded-xl border px-3.5 py-2.5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#0284C7] ${
                    isSelected
                      ? 'bg-[#F0F9FF] border-[#0284C7] shadow-sm'
                      : node.category === 'root'
                        ? 'bg-[#0F172A] border-[#0F172A] text-white'
                        : 'bg-[#FFFFFF] border-[#E2E8F0] hover:border-[#94A3B8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                    <span
                      className={
                        node.category === 'root'
                          ? 'text-[#94A3B8]'
                          : isSelected
                            ? 'text-[#0369A1] font-medium'
                            : 'text-[#64748B]'
                      }
                    >
                      {CATEGORY_LABEL[node.category]}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {node.category !== 'root' && (
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            isMastered ? 'text-[#059669]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {isMastered ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Paham</span>
                            </>
                          ) : (
                            <Circle className="w-3 h-3" />
                          )}
                        </span>
                      )}

                      {isTopic && hasChildren && (
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => toggleTopicCollapse(node.id, e)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setCollapsedTopics((prev) => ({
                                ...prev,
                                [node.id]: !prev[node.id],
                              }));
                            }
                          }}
                          title={isCollapsed ? 'Bentangkan sub-konsep' : 'Ciutkan sub-konsep'}
                          className="p-0.5 rounded hover:bg-[#E2E8F0]/60 text-[#64748B]"
                        >
                          {isCollapsed ? (
                            <ChevronRight className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className={`text-sm font-semibold leading-snug line-clamp-2 ${
                      node.category === 'root' ? 'text-white' : 'text-[#0F172A]'
                    }`}
                  >
                    {node.label}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-[#FFFFFF]/95 border border-[#E2E8F0] text-xs text-[#64748B] pointer-events-none">
            Seret kanvas untuk menggeser · Klik simpul untuk melihat definisi & contoh
          </div>
        </div>

        {/* Right Zone: Concept Inspector Deck */}
        <aside className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-5 lg:sticky lg:top-20">
          {activeNode ? (
            <>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span>{CATEGORY_LABEL[activeNode.category]}</span>
                  {activeChapter && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{activeChapter.title}</span>
                    </>
                  )}
                </div>
                <h2 className="text-xl font-semibold text-[#0F172A] text-balance">
                  {activeNode.label}
                </h2>
                <p className="text-sm text-[#334155] leading-relaxed">{activeNode.summary}</p>
              </div>

              {activeNode.formalDefinition && (
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1">
                  <div className="text-xs font-medium text-[#475569]">Definisi Formal</div>
                  <p className="text-sm text-[#0F172A] leading-relaxed">
                    {activeNode.formalDefinition}
                  </p>
                </div>
              )}

              {activeNode.notation && (
                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1">
                  <div className="text-xs font-medium text-[#475569]">Notasi & Rumus Kunci</div>
                  <div className="font-mono text-xs sm:text-sm text-[#0369A1] break-words">
                    {activeNode.notation}
                  </div>
                </div>
              )}

              {activeNode.example && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-[#475569]">Contoh Penerapan</div>
                  <p className="text-sm text-[#334155] leading-relaxed">{activeNode.example}</p>
                </div>
              )}

              {activeNode.graphVisual && (
                <div className="pt-1">
                  <InteractiveGraphCanvas graph={activeNode.graphVisual} mode="inspect" />
                </div>
              )}

              <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center gap-2.5">
                {activeNode.category !== 'root' && (
                  <button
                    type="button"
                    onClick={() => onToggleMastered(activeNode.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      masteredIds.includes(activeNode.id)
                        ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] hover:bg-[#D1FAE5]'
                        : 'bg-[#0284C7] text-white hover:bg-[#0369A1]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      {masteredIds.includes(activeNode.id)
                        ? 'Sudah Dipahami'
                        : 'Tandai Sudah Paham'}
                    </span>
                  </button>
                )}

                {activeChapter && (
                  <button
                    type="button"
                    onClick={() => onStartChapterQuiz(activeChapter.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
                  >
                    <span>Kuis Bab</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="text-sm text-[#64748B]">
              Pilih salah satu simpul pada mind map untuk melihat detail konsep.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
