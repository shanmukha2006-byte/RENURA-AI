
import React, { useState, useEffect } from 'react';
import { MoleculeData, DockingResult, ProteinStructure } from '../types';
import { runDockingSimulation } from '../services/geminiService';
import { Play, Upload, Box, CheckCircle2, AlertCircle, Dna } from 'lucide-react';

interface Props {
  molecule: MoleculeData;
  result: DockingResult | null;
  setResult: (res: DockingResult) => void;
  targetProtein?: ProteinStructure | null;
}

export const DockingStation: React.FC<Props> = ({ molecule, result, setResult, targetProtein }) => {
  const [pdbId, setPdbId] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-fill from predicted protein if available
  useEffect(() => {
      if (targetProtein) {
          setPdbId(targetProtein.simulatedPdbId || targetProtein.name);
      }
  }, [targetProtein]);

  const handleDocking = async () => {
    if (!pdbId) return;
    setLoading(true);
    try {
        const res = await runDockingSimulation(molecule.smiles, pdbId);
        setResult(res);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Configuration */}
            <div className="glass-panel p-6 rounded-xl space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Box className="text-cyan-400" />
                    Docking Parameters
                </h3>
                
                {targetProtein && (
                    <div className="bg-indigo-500/10 border border-indigo-500/30 p-3 rounded-lg flex items-center gap-2 mb-2">
                        <Dna size={16} className="text-indigo-400" />
                        <div>
                            <div className="text-[10px] text-indigo-300 uppercase font-bold">Custom Target Active</div>
                            <div className="text-xs text-white truncate max-w-[150px]">{targetProtein.name}</div>
                        </div>
                    </div>
                )}
                
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Target Protein ID</label>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={pdbId}
                            onChange={(e) => setPdbId(e.target.value)}
                            placeholder="e.g., 1T66 or Custom"
                            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono uppercase"
                        />
                        <button className="bg-slate-800 p-2 rounded-lg border border-slate-700 hover:text-cyan-400">
                            <Upload size={18} />
                        </button>
                    </div>
                </div>

                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <div className="text-xs text-slate-400 mb-1">Ligand</div>
                    <div className="font-mono text-cyan-400 text-sm truncate">{molecule.name}</div>
                </div>

                <button 
                    onClick={handleDocking}
                    disabled={loading || !pdbId}
                    className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Play size={18} />}
                    Run AutoDock Vina (Sim)
                </button>
            </div>

            {/* Visualizer Placeholder */}
            <div className="md:col-span-2 glass-panel rounded-xl overflow-hidden relative min-h-[400px] flex items-center justify-center bg-black">
                 {result ? (
                     <div className="text-center">
                         {/* Here we would render a 3D view of the complex */}
                         <div className="w-64 h-64 rounded-full bg-gradient-to-tr from-cyan-900/40 to-blue-900/40 blur-3xl absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
                         <h3 className="text-2xl font-bold text-white relative z-10">Docking Complete</h3>
                         <p className="text-emerald-400 font-mono text-xl mt-2 relative z-10">{result.bindingEnergy} kcal/mol</p>
                     </div>
                 ) : (
                     <div className="text-center opacity-40">
                         <Box size={48} className="mx-auto mb-4 text-slate-600" />
                         <p className="text-slate-500">Ready to dock. Select protein target.</p>
                     </div>
                 )}
            </div>
        </div>

        {/* Results */}
        {result && (
            <div className="glass-panel p-6 rounded-xl animate-fadeIn">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-white">Simulation Results: {result.proteinName}</h3>
                    <div className="flex gap-4">
                        <div className="text-right">
                            <div className="text-xs text-slate-500 uppercase">Binding Affinity</div>
                            <div className="text-xl font-mono text-emerald-400">{result.bindingEnergy} kcal/mol</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs text-slate-500 uppercase">RMSD</div>
                            <div className="text-xl font-mono text-white">{result.rms} Å</div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {result.interactions.map((int, i) => (
                        <div key={i} className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
                            <div>
                                <div className="text-xs text-slate-400">{int.type}</div>
                                <div className="text-sm font-bold text-slate-200">{int.residue}</div>
                            </div>
                            <div className="text-xs font-mono bg-slate-800 px-2 py-1 rounded text-cyan-400">
                                {int.distance}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
  );
};
