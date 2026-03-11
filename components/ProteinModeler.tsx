
import React, { useState } from 'react';
import { ProteinStructure } from '../types';
import { predictProteinStructure } from '../services/geminiService';
import { ThreeDVisualizer } from './ThreeDVisualizer';
import { Dna, Play, Loader2, Target, Crosshair, Box } from 'lucide-react';

interface Props {
  protein: ProteinStructure | null;
  setProtein: (p: ProteinStructure) => void;
  onSendToDocking: () => void;
}

export const ProteinModeler: React.FC<Props> = ({ protein, setProtein, onSendToDocking }) => {
  const [name, setName] = useState('');
  const [sequence, setSequence] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    if (!sequence || !name) return;
    setLoading(true);
    try {
      const result = await predictProteinStructure(name, sequence);
      if (result) setProtein(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Input Column */}
        <div className="space-y-6">
            <div className="glass-panel p-6 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Dna className="text-indigo-400" />
                    Target Input
                </h3>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Protein Name</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. EGFR Kinase Domain"
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">FASTA Sequence</label>
                        <textarea 
                            value={sequence}
                            onChange={(e) => setSequence(e.target.value)}
                            placeholder="MKTLLILAV..."
                            className="w-full h-48 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-slate-300 font-mono text-xs focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                    
                    <button
                        onClick={handlePredict}
                        disabled={loading || !sequence}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40 transition-all disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <Play size={18} />}
                        {loading ? 'Folding Protein...' : 'Predict Structure (AlphaFold-Sim)'}
                    </button>
                </div>
            </div>

            {protein && (
                <div className="glass-panel p-6 rounded-xl bg-emerald-900/10 border-emerald-900/30 animate-slideUp">
                    <h3 className="text-lg font-bold text-white mb-2">Prediction Success</h3>
                    <p className="text-sm text-slate-400 mb-4">Structure generated successfully with simulated coordinates.</p>
                    <button 
                        onClick={onSendToDocking}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2"
                    >
                        <Target size={16} />
                        Use as Docking Target
                    </button>
                </div>
            )}
        </div>

        {/* Results & Visualization Column */}
        <div className="lg:col-span-2 space-y-6">
            {protein ? (
                <div className="animate-fadeIn space-y-6">
                    {/* 3D Viewer for Protein */}
                    <div className="glass-panel p-1 rounded-xl">
                        <ThreeDVisualizer protein={protein} mode="protein" />
                    </div>

                    {/* Analysis Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="glass-panel p-5 rounded-xl">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Model Confidence</h4>
                            <div className="flex items-center gap-3">
                                <div className="text-3xl font-mono font-bold text-emerald-400">{protein.plddtScore}</div>
                                <div className="text-xs text-slate-400">pLDDT Score<br/>(Predicted Local Distance Difference Test)</div>
                            </div>
                        </div>

                        <div className="glass-panel p-5 rounded-xl">
                             <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Domains Detected</h4>
                             <div className="flex flex-wrap gap-2">
                                 {protein.domains.map((d, i) => (
                                     <span key={i} className="px-2 py-1 bg-indigo-500/20 text-indigo-300 text-xs rounded border border-indigo-500/30">
                                         {d}
                                     </span>
                                 ))}
                             </div>
                        </div>
                    </div>

                    <div className="glass-panel p-6 rounded-xl">
                        <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <Crosshair className="text-rose-400" size={18} />
                            Druggable Pockets & Active Sites
                        </h4>
                        <div className="space-y-4">
                            {protein.bindingPockets.map((pocket, i) => (
                                <div key={i} className="flex items-center justify-between bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                    <div>
                                        <div className="font-bold text-slate-200">{pocket.name}</div>
                                        <div className="text-xs text-slate-400 mt-1 font-mono">Residues: {pocket.residues}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-slate-500 uppercase">Druggability</div>
                                        <div className={`font-mono font-bold ${pocket.druggabilityScore > 0.7 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                            {pocket.druggabilityScore.toFixed(2)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="h-full min-h-[500px] glass-panel rounded-xl flex flex-col items-center justify-center text-slate-500">
                    <Box size={64} className="mb-4 opacity-20" />
                    <p>Enter a sequence to predict 3D structure</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
