
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Undo, Redo, Eraser, PlayCircle, 
  Hexagon, Pentagon, Move, 
  FileUp, Share2, Circle, Activity
} from 'lucide-react';

interface EditorAtom {
  id: string;
  x: number;
  y: number;
  element: string;
}

interface EditorBond {
  id: string;
  source: string;
  target: string;
  order: 1 | 2 | 3;
}

interface MoleculeEditorProps {
  onExport: (smiles: string) => void;
}

// Basic element colors
const ELEMENT_COLORS: Record<string, string> = {
    'C': '#94a3b8', // Slate 400
    'O': '#ef4444', // Red 500
    'N': '#3b82f6', // Blue 500
    'S': '#eab308', // Yellow 500
    'P': '#f97316', // Orange 500
    'F': '#22d3ee', // Cyan 400
    'Cl': '#10b981', // Emerald 500
    'Br': '#713f12', // Brown
    'I': '#a855f7'  // Purple
};

export const MoleculeEditor: React.FC<MoleculeEditorProps> = ({ onExport }) => {
    // --- State ---
    const [atoms, setAtoms] = useState<EditorAtom[]>([]);
    const [bonds, setBonds] = useState<EditorBond[]>([]);
    const [history, setHistory] = useState<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    
    const [selectedTool, setSelectedTool] = useState<string>('move'); // move, bond, eraser, element, benzene, cyclopentane, cyclohexane
    const [activeElement, setActiveElement] = useState<string>('C');
    const [generatedSmiles, setGeneratedSmiles] = useState('');
    const [hoveredAtom, setHoveredAtom] = useState<string | null>(null);
    const [dragStart, setDragStart] = useState<{id: string, x: number, y: number} | null>(null);
    const [mousePos, setMousePos] = useState({x: 0, y: 0});
    
    const svgRef = useRef<SVGSVGElement>(null);

    // --- History Management ---
    const saveToHistory = useCallback(() => {
        const stateStr = JSON.stringify({ atoms, bonds });
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(stateStr);
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
        updateSmiles(atoms, bonds);
    }, [atoms, bonds, history, historyIndex]);

    const undo = () => {
        if (historyIndex > 0) {
            const prevState = JSON.parse(history[historyIndex - 1]);
            setAtoms(prevState.atoms);
            setBonds(prevState.bonds);
            setHistoryIndex(historyIndex - 1);
        }
    };

    const redo = () => {
        if (historyIndex < history.length - 1) {
            const nextState = JSON.parse(history[historyIndex + 1]);
            setAtoms(nextState.atoms);
            setBonds(nextState.bonds);
            setHistoryIndex(historyIndex + 1);
        }
    };

    // --- Geometry Helpers ---
    const getDistance = (p1: {x: number, y: number}, p2: {x: number, y: number}) => {
        return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
    };

    const snapToGrid = (val: number) => Math.round(val / 20) * 20;

    // --- Tools Implementation ---
    const addAtom = (x: number, y: number, element: string) => {
        const newAtom: EditorAtom = {
            id: Math.random().toString(36).substr(2, 9),
            x: snapToGrid(x),
            y: snapToGrid(y),
            element
        };
        setAtoms(prev => [...prev, newAtom]);
        return newAtom;
    };

    const addBond = (source: string, target: string) => {
        // Check if exists
        const exists = bonds.find(b => 
            (b.source === source && b.target === target) || 
            (b.source === target && b.target === source)
        );
        
        if (exists) {
            // Cycle order: 1 -> 2 -> 3 -> 1
            const newOrder = exists.order === 1 ? 2 : exists.order === 2 ? 3 : 1;
            setBonds(prev => prev.map(b => b.id === exists.id ? {...b, order: newOrder as any} : b));
        } else {
            setBonds(prev => [...prev, {
                id: Math.random().toString(36).substr(2, 9),
                source,
                target,
                order: 1
            }]);
        }
        saveToHistory();
    };

    const deleteAtom = (id: string) => {
        setAtoms(prev => prev.filter(a => a.id !== id));
        setBonds(prev => prev.filter(b => b.source !== id && b.target !== id));
        saveToHistory();
    };

    const addRing = (type: 'benzene' | 'cyclohexane' | 'cyclopentane', startX: number, startY: number) => {
        const radius = 40;
        const sides = type === 'cyclopentane' ? 5 : 6;
        
        // Snap center to grid, but calculate atoms relative to center to preserve perfect shape
        const cx = snapToGrid(startX);
        const cy = snapToGrid(startY);

        const newAtoms: EditorAtom[] = [];
        const newBonds: EditorBond[] = [];
        
        // Create atoms
        for (let i = 0; i < sides; i++) {
            // Start from -90deg (top)
            const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
            const x = cx + radius * Math.cos(angle);
            const y = cy + radius * Math.sin(angle);
            
            // Note: We DO NOT snap individual ring atoms to grid to maintain shape symmetry
            newAtoms.push({
                id: Math.random().toString(36).substr(2, 9) + i,
                x: x, 
                y: y,
                element: 'C'
            });
        }

        // Create bonds
        for (let i = 0; i < sides; i++) {
            const source = newAtoms[i];
            const target = newAtoms[(i + 1) % sides];
            const isDouble = type === 'benzene' && i % 2 === 0;
            
            newBonds.push({
                id: Math.random().toString(36).substr(2, 9) + i,
                source: source.id,
                target: target.id,
                order: isDouble ? 2 : 1
            });
        }

        setAtoms(prev => [...prev, ...newAtoms]);
        setBonds(prev => [...prev, ...newBonds]);
        saveToHistory();
    };

    // --- Interaction Handlers ---
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!svgRef.current) return;
        const rect = svgRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Handle Ring Placement
        if (selectedTool === 'benzene') { addRing('benzene', x, y); setSelectedTool('move'); return; }
        if (selectedTool === 'cyclopentane') { addRing('cyclopentane', x, y); setSelectedTool('move'); return; }
        if (selectedTool === 'cyclohexane') { addRing('cyclohexane', x, y); setSelectedTool('move'); return; }

        // Find clicked atom
        const clickedAtom = atoms.find(a => getDistance({x, y}, a) < 15);

        if (selectedTool === 'eraser') {
            if (clickedAtom) deleteAtom(clickedAtom.id);
            // Check bonds
            const clickedBond = bonds.find(b => {
                const s = atoms.find(a => a.id === b.source);
                const t = atoms.find(a => a.id === b.target);
                if (!s || !t) return false;
                const cx = (s.x + t.x) / 2;
                const cy = (s.y + t.y) / 2;
                return getDistance({x, y}, {x: cx, y: cy}) < 15; // Increased hit area
            });
            if (clickedBond) {
                setBonds(prev => prev.filter(b => b.id !== clickedBond.id));
                saveToHistory();
            }
            return;
        }

        if (selectedTool === 'element') {
            if (clickedAtom) {
                setAtoms(prev => prev.map(a => a.id === clickedAtom.id ? {...a, element: activeElement} : a));
                saveToHistory();
            } else {
                addAtom(x, y, activeElement);
                saveToHistory();
            }
            return;
        }

        if (selectedTool === 'bond') {
            if (clickedAtom) {
                setDragStart(clickedAtom);
            } else {
                // Create new atom and start dragging from it
                const newAtom = addAtom(x, y, activeElement);
                setDragStart(newAtom);
            }
        }

        if (selectedTool === 'move') {
            if (clickedAtom) {
                setDragStart(clickedAtom);
            }
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!svgRef.current) return;
        const rect = svgRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setMousePos({x, y});

        const hovered = atoms.find(a => getDistance({x, y}, a) < 15);
        setHoveredAtom(hovered?.id || null);

        if (dragStart) {
            if (selectedTool === 'move') {
                setAtoms(prev => prev.map(a => a.id === dragStart.id ? {...a, x: snapToGrid(x), y: snapToGrid(y)} : a));
            }
        }
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        if (selectedTool === 'bond' && dragStart) {
            const rect = svgRef.current?.getBoundingClientRect();
            if (rect) {
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                // Snap to existing atom
                const targetAtom = atoms.find(a => getDistance({x, y}, a) < 15 && a.id !== dragStart.id);
                
                if (targetAtom) {
                    addBond(dragStart.id, targetAtom.id);
                } else {
                    // Create new atom at release point
                    const newAtom = addAtom(x, y, activeElement);
                    addBond(dragStart.id, newAtom.id);
                }
            }
        }
        if (selectedTool === 'move' && dragStart) saveToHistory();
        setDragStart(null);
    };

    // --- SMILES Generation (Simplified) ---
    const updateSmiles = (currentAtoms: EditorAtom[], currentBonds: EditorBond[]) => {
        if (currentAtoms.length === 0) {
            setGeneratedSmiles('');
            return;
        }
        
        let smile = "";
        const visited = new Set<string>();
        
        // Basic naive implementation for demo purposes
        const traverse = (atomId: string) => {
            visited.add(atomId);
            const atom = currentAtoms.find(a => a.id === atomId);
            if (!atom) return;
            
            smile += atom.element;
            
            // Find neighbors
            const neighbors = currentBonds
                .filter(b => b.source === atomId || b.target === atomId)
                .map(b => ({
                    bond: b, 
                    targetId: b.source === atomId ? b.target : b.source
                }));

            neighbors.forEach(({bond, targetId}) => {
                if (!visited.has(targetId)) {
                    if (bond.order === 2) smile += "=";
                    if (bond.order === 3) smile += "#";
                    if (neighbors.length > 2) smile += "("; 
                    traverse(targetId);
                    if (neighbors.length > 2) smile += ")";
                }
            });
        };

        if (currentAtoms.length > 0) traverse(currentAtoms[0].id);
        
        if (currentAtoms.length > 0 && smile.length < currentAtoms.length) {
            smile = currentAtoms.map(a => a.element).join(".");
        }

        // Heuristic correction for rings
        if (currentAtoms.length === 6 && currentBonds.length === 6 && currentAtoms.every(a => a.element === 'C')) smile = "c1ccccc1"; // Benzene
        
        setGeneratedSmiles(smile);
    };

    const parseMolFile = (content: string) => {
        try {
            const lines = content.split('\n');
            let countsLineIdx = 3;
            // Handle files with less header lines if necessary, but standard is 4th line
            if (lines.length <= countsLineIdx) throw new Error("File too short");
            
            let countsLine = lines[countsLineIdx];
            // Standard V2000 format: columns 0-3 for atom count, 3-6 for bond count
            let atomCount = parseInt(countsLine.substring(0, 3).trim());
            let bondCount = parseInt(countsLine.substring(3, 6).trim());

            if (isNaN(atomCount) || isNaN(bondCount)) {
                // Fallback for loose formatting
                const parts = countsLine.trim().split(/\s+/);
                atomCount = parseInt(parts[0]);
                bondCount = parseInt(parts[1]);
            }
            
            if (isNaN(atomCount) || isNaN(bondCount)) throw new Error("Invalid format");

            const newAtoms: EditorAtom[] = [];
            const newBonds: {source: number, target: number, order: number}[] = [];
            
            let currentLine = countsLineIdx + 1;
            // Parse Atoms
            for (let i = 0; i < atomCount; i++) {
                const line = lines[currentLine + i];
                const parts = line.trim().split(/\s+/);
                // MOL format: x y z symbol ...
                const x = parseFloat(parts[0]);
                const y = parseFloat(parts[1]);
                const element = parts[3];
                
                newAtoms.push({
                    id: '', // Set later
                    x: x, 
                    y: -y, // Flip Y axis for SVG
                    element
                });
            }

            // Parse Bonds
            currentLine += atomCount;
            for (let i = 0; i < bondCount; i++) {
                const line = lines[currentLine + i];
                const parts = line.trim().split(/\s+/);
                // MOL format: atom1 atom2 type ...
                const sourceIdx = parseInt(parts[0]) - 1;
                const targetIdx = parseInt(parts[1]) - 1;
                const type = parseInt(parts[2]);
                
                let order: 1 | 2 | 3 = 1;
                if (type === 2) order = 2;
                if (type === 3) order = 3;

                if (newAtoms[sourceIdx] && newAtoms[targetIdx]) {
                    newBonds.push({ source: sourceIdx, target: targetIdx, order });
                }
            }

            // Auto-scale and center
            if (newAtoms.length > 0) {
                const xs = newAtoms.map(a => a.x);
                const ys = newAtoms.map(a => a.y);
                const minX = Math.min(...xs);
                const maxX = Math.max(...xs);
                const minY = Math.min(...ys);
                const maxY = Math.max(...ys);

                const width = maxX - minX;
                const height = maxY - minY;
                
                // Viewport dimensions
                const canvasW = svgRef.current ? svgRef.current.clientWidth : 800;
                const canvasH = svgRef.current ? svgRef.current.clientHeight : 600;
                const padding = 100;

                // Scale factor (pixels per angstrom usually, but here just fit to screen)
                let scale = 30;
                if (width > 0 && height > 0) {
                     scale = Math.min((canvasW - padding) / width, (canvasH - padding) / height, 50);
                }

                const centerX = (minX + maxX) / 2;
                const centerY = (minY + maxY) / 2;
                const canvasCX = canvasW / 2;
                const canvasCY = canvasH / 2;

                const finalAtoms = newAtoms.map(a => ({
                    id: Math.random().toString(36).substr(2, 9),
                    x: (a.x - centerX) * scale + canvasCX,
                    y: (a.y - centerY) * scale + canvasCY,
                    element: a.element
                }));

                const finalBonds = newBonds.map(b => ({
                    id: Math.random().toString(36).substr(2, 9),
                    source: finalAtoms[b.source].id,
                    target: finalAtoms[b.target].id,
                    order: b.order as 1 | 2 | 3
                }));

                setAtoms(finalAtoms);
                setBonds(finalBonds);
                
                // Update history
                const stateStr = JSON.stringify({ atoms: finalAtoms, bonds: finalBonds });
                const newHistory = history.slice(0, historyIndex + 1);
                newHistory.push(stateStr);
                setHistory(newHistory);
                setHistoryIndex(newHistory.length - 1);
                updateSmiles(finalAtoms, finalBonds);
            }

        } catch (e) {
            console.error(e);
            alert("Error parsing MOL/SDF file. Please check the format.");
        }
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const content = event.target?.result;
                if (typeof content === 'string') {
                    parseMolFile(content);
                }
            };
            reader.readAsText(file);
            e.target.value = ''; // Reset
        }
    };

    const clearCanvas = () => {
        setAtoms([]);
        setBonds([]);
        setGeneratedSmiles('');
        saveToHistory();
    };

    return (
        <div className="flex flex-col h-[700px] bg-[#0f172a] rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
            {/* Toolbar Top */}
            <div className="flex items-center justify-between p-3 bg-slate-900 border-b border-slate-800">
                <div className="flex items-center gap-2">
                    <button onClick={undo} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors" title="Undo"><Undo size={18} /></button>
                    <button onClick={redo} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors" title="Redo"><Redo size={18} /></button>
                    <div className="w-px h-6 bg-slate-700 mx-2"></div>
                    <button onClick={clearCanvas} className={`p-2 rounded transition-colors ${selectedTool === 'eraser' ? 'bg-red-500/20 text-red-400' : 'text-slate-400 hover:text-red-400 hover:bg-slate-800'}`} title="Clear / Eraser" onClickCapture={() => selectedTool === 'eraser' ? clearCanvas() : setSelectedTool('eraser')}><Eraser size={18} /></button>
                    <button onClick={() => setSelectedTool('move')} className={`p-2 rounded transition-colors ${selectedTool === 'move' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`} title="Select/Move"><Move size={18} /></button>
                    <button onClick={() => setSelectedTool('bond')} className={`p-2 rounded transition-colors ${selectedTool === 'bond' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`} title="Draw Bond"><Activity size={18} className="rotate-45" /></button>
                </div>
                
                <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                    {Object.keys(ELEMENT_COLORS).slice(0, 5).map(el => (
                        <button
                            key={el}
                            onClick={() => { setActiveElement(el); setSelectedTool('element'); }}
                            className={`w-8 h-8 rounded text-sm font-bold transition-colors ${activeElement === el && selectedTool === 'element' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                        >
                            {el}
                        </button>
                    ))}
                    <button className="px-2 text-xs text-slate-400 hover:text-white">...</button>
                </div>

                <div className="flex gap-2">
                    <button 
                        onClick={() => onExport(generatedSmiles || "C")}
                        className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
                    >
                        <PlayCircle size={16} />
                        Compute 3D
                    </button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Side Toolbar */}
                <div className="w-14 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-4 gap-3">
                    <button 
                        onClick={() => setSelectedTool('benzene')} 
                        className={`p-2 rounded transition-colors ${selectedTool === 'benzene' ? 'text-cyan-400 bg-slate-800' : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-800'}`} 
                        title="Benzene (Click to place)"
                    >
                        <Hexagon size={20} />
                    </button>
                    <button 
                        onClick={() => setSelectedTool('cyclopentane')} 
                        className={`p-2 rounded transition-colors ${selectedTool === 'cyclopentane' ? 'text-cyan-400 bg-slate-800' : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-800'}`} 
                        title="Cyclopentane (Click to place)"
                    >
                        <Pentagon size={20} />
                    </button>
                    <button 
                        onClick={() => setSelectedTool('cyclohexane')} 
                        className={`p-2 rounded transition-colors ${selectedTool === 'cyclohexane' ? 'text-cyan-400 bg-slate-800' : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-800'}`} 
                        title="Cyclohexane (Click to place)"
                    >
                        <Circle size={20} />
                    </button>
                    <div className="w-8 h-px bg-slate-700 my-1"></div>
                    <label className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded cursor-pointer" title="Import MOL/SDF">
                        <FileUp size={20} />
                        <input type="file" className="hidden" onChange={handleImport} accept=".mol,.sdf" />
                    </label>
                </div>

                {/* Canvas */}
                <div className="flex-1 relative bg-[#0f172a] overflow-hidden" 
                     style={{ cursor: ['benzene', 'cyclopentane', 'cyclohexane'].includes(selectedTool) ? 'copy' : 'crosshair' }}
                     onMouseDown={handleMouseDown}
                     onMouseMove={handleMouseMove}
                     onMouseUp={handleMouseUp}
                >
                     {/* Grid */}
                     <div className="absolute inset-0 pointer-events-none opacity-20" 
                          style={{
                              backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)',
                              backgroundSize: '20px 20px'
                          }} 
                     />
                     
                     <svg ref={svgRef} className="w-full h-full">
                        {/* Bonds */}
                        {bonds.map(bond => {
                            const s = atoms.find(a => a.id === bond.source);
                            const t = atoms.find(a => a.id === bond.target);
                            if (!s || !t) return null;
                            
                            const isDouble = bond.order === 2;
                            const isTriple = bond.order === 3;
                            
                            return (
                                <g key={bond.id} onClick={(e) => { e.stopPropagation(); /* cycle order logic could go here */ }}>
                                    <line 
                                        x1={s.x} y1={s.y} x2={t.x} y2={t.y} 
                                        stroke="#cbd5e1" 
                                        strokeWidth={isDouble || isTriple ? 6 : 2} 
                                        className="hover:stroke-cyan-400 transition-colors"
                                    />
                                    {isDouble && (
                                        <line 
                                            x1={s.x} y1={s.y} x2={t.x} y2={t.y} 
                                            stroke="#0f172a" 
                                            strokeWidth="2" 
                                        />
                                    )}
                                </g>
                            );
                        })}

                        {/* Drag Line */}
                        {dragStart && selectedTool === 'bond' && (
                            <line 
                                x1={dragStart.x} y1={dragStart.y} 
                                x2={mousePos.x} y2={mousePos.y} 
                                stroke="#22d3ee" strokeWidth="2" strokeDasharray="5,5" 
                            />
                        )}

                        {/* Atoms */}
                        {atoms.map(atom => (
                            <g key={atom.id} transform={`translate(${atom.x}, ${atom.y})`}>
                                <circle 
                                    r="12" 
                                    fill={ELEMENT_COLORS[atom.element] || '#94a3b8'} 
                                    className={`${hoveredAtom === atom.id ? 'stroke-white stroke-2' : ''} transition-all`}
                                />
                                <text 
                                    textAnchor="middle" 
                                    dy=".3em" 
                                    fill="#0f172a" 
                                    fontSize="12" 
                                    fontWeight="bold"
                                    pointerEvents="none"
                                >
                                    {atom.element}
                                </text>
                            </g>
                        ))}
                     </svg>
                </div>
            </div>

            {/* Bottom Bar: SMILES & Info */}
            <div className="h-12 bg-slate-900 border-t border-slate-800 flex items-center px-4 gap-4">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">SMILES</span>
                <input 
                    type="text" 
                    value={generatedSmiles}
                    onChange={(e) => setGeneratedSmiles(e.target.value)}
                    placeholder="Draw structure to generate SMILES..."
                    className="flex-1 bg-slate-950 border border-slate-700 rounded px-3 py-1 text-sm text-cyan-400 font-mono focus:outline-none focus:border-cyan-500"
                />
                <button className="text-slate-400 hover:text-white" title="Copy"><Share2 size={16} /></button>
            </div>
        </div>
    );
};
