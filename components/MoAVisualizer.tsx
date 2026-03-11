
import React from 'react';
import { PathwayNode, PathwayLink } from '../types';

interface Props {
  nodes: PathwayNode[];
  links: PathwayLink[];
}

export const MoAVisualizer: React.FC<Props> = ({ nodes, links }) => {
  // Simple hierarchical layout: Drug (Left) -> Targets -> Pathways -> Disease (Right)
  // We'll organize them into columns based on type
  const columns = {
    drug: nodes.filter(n => n.type === 'drug'),
    target: nodes.filter(n => n.type === 'target'),
    pathway: nodes.filter(n => n.type === 'pathway'),
    disease: nodes.filter(n => n.type === 'disease'),
  };

  const canvasWidth = 800;
  const canvasHeight = 400;
  const columnWidth = canvasWidth / 4;

  // Calculate positions
  const nodePositions: Record<string, { x: number, y: number }> = {};
  
  Object.entries(columns).forEach(([type, typeNodes], colIdx) => {
    typeNodes.forEach((node, nodeIdx) => {
      nodePositions[node.id] = {
        x: columnWidth * colIdx + columnWidth / 2,
        y: (canvasHeight / (typeNodes.length + 1)) * (nodeIdx + 1)
      };
    });
  });

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'drug': return '#0891b2'; // Cyan 600
      case 'target': return '#4f46e5'; // Indigo 600
      case 'pathway': return '#d97706'; // Amber 600
      case 'disease': return '#be123c'; // Rose 700
      default: return '#475569';
    }
  };

  return (
    <div className="w-full h-[400px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden relative">
      <svg className="w-full h-full">
        {/* Gradients */}
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#64748b" />
          </marker>
        </defs>

        {/* Links */}
        {links.map((link, i) => {
          const start = nodePositions[link.source];
          const end = nodePositions[link.target];
          if (!start || !end) return null;

          const isInhibit = link.interaction === 'inhibit';
          
          return (
            <g key={i}>
              <path
                d={`M ${start.x} ${start.y} C ${(start.x + end.x) / 2} ${start.y}, ${(start.x + end.x) / 2} ${end.y}, ${end.x} ${end.y}`}
                fill="none"
                stroke={isInhibit ? '#ef4444' : '#64748b'}
                strokeWidth="2"
                strokeDasharray={isInhibit ? "5,5" : "0"}
                markerEnd={!isInhibit ? "url(#arrowhead)" : ""}
              />
              {isInhibit && (
                 <line x1={end.x - 10} y1={end.y} x2={end.x - 5} y2={end.y} stroke="#ef4444" strokeWidth="4" transform={`rotate(90 ${end.x - 10} ${end.y})`} />
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const pos = nodePositions[node.id];
          if (!pos) return null;
          return (
            <g key={node.id} transform={`translate(${pos.x}, ${pos.y})`}>
              <circle
                r="20"
                fill={getNodeColor(node.type)}
                stroke="#1e293b"
                strokeWidth="2"
                className="hover:stroke-white cursor-pointer transition-colors"
              />
              <text
                dy="35"
                textAnchor="middle"
                className="text-[10px] fill-slate-300 font-bold uppercase tracking-wider"
              >
                {node.label}
              </text>
              <text
                dy="5"
                textAnchor="middle"
                className="text-[10px] fill-white font-bold pointer-events-none"
              >
                {node.type === 'drug' ? 'Rx' : node.type.substring(0, 3).toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-slate-900/90 p-3 rounded-lg border border-slate-700 text-xs flex gap-4">
         <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-600"></span> Drug</div>
         <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-600"></span> Target</div>
         <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-600"></span> Pathway</div>
         <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-700"></span> Disease</div>
         <div className="w-px h-4 bg-slate-700 mx-1"></div>
         <div className="flex items-center gap-1 text-slate-500"><span className="w-4 h-0.5 bg-slate-500"></span> Activate</div>
         <div className="flex items-center gap-1 text-red-400"><span className="w-4 h-0.5 bg-red-400 border-t border-dashed"></span> Inhibit</div>
      </div>
    </div>
  );
};
