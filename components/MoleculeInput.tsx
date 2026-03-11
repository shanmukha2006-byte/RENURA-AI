import React, { useState } from 'react';
import { Search, Upload, RefreshCw } from 'lucide-react';
import { MoleculeData } from '../types';
import { analyzeMolecule } from '../services/geminiService';

interface MoleculeInputProps {
  onMoleculeLoaded: (data: MoleculeData) => void;
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

export const MoleculeInput: React.FC<MoleculeInputProps> = ({ onMoleculeLoaded, isLoading, setLoading }) => {
  const [smiles, setSmiles] = useState('');

  const handleAnalysis = async () => {
    if (!smiles) return;
    setLoading(true);
    try {
      // Simulate ID generation
      const partialData = await analyzeMolecule(smiles);
      const newMolecule: MoleculeData = {
        id: `mol-${Date.now()}`,
        name: partialData.name || 'Unknown Compound',
        smiles: smiles,
        molecularWeight: partialData.molecularWeight,
        logP: partialData.logP,
        tpsa: partialData.tpsa,
        description: partialData.description,
        safetyScore: partialData.safetyScore,
        ...partialData
      };
      onMoleculeLoaded(newMolecule);
    } catch (e) {
      alert("Failed to analyze molecule via Gemini.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-xl p-6 mb-6">
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Search className="text-cyan-400" size={20} />
        Input Molecule
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
              SMILES String
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={smiles}
                onChange={(e) => setSmiles(e.target.value)}
                placeholder="e.g., CC(=O)OC1=CC=CC=C1C(=O)O"
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-sm"
              />
              <button
                onClick={handleAnalysis}
                disabled={isLoading || !smiles}
                className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? <RefreshCw className="animate-spin" size={18} /> : 'Analyze'}
              </button>
            </div>
          </div>
          
          <div className="flex gap-4">
            <button className="flex-1 border border-dashed border-slate-600 hover:border-cyan-500 hover:bg-slate-800/50 rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-all group">
              <Upload size={24} className="text-slate-500 group-hover:text-cyan-400" />
              <span className="text-sm text-slate-400">Upload SDF/MOL</span>
            </button>
            <button className="flex-1 border border-dashed border-slate-600 hover:border-cyan-500 hover:bg-slate-800/50 rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-all group">
               {/* Visual placeholder for a drawing tool */}
              <div className="w-6 h-6 border-2 border-slate-500 rounded-full group-hover:border-cyan-400" />
              <span className="text-sm text-slate-400">Open 2D Editor</span>
            </button>
          </div>
        </div>

        <div className="bg-slate-950/50 rounded-lg p-4 border border-slate-800 flex items-center justify-center">
            {/* Simple SVG Placeholder for Structure Preview */}
            <div className="text-center opacity-50">
                <div className="mx-auto w-24 h-24 border-2 border-slate-700 rounded-full flex items-center justify-center mb-2">
                   <span className="text-4xl">⚗️</span>
                </div>
                <p className="text-sm text-slate-400">Structure Preview</p>
            </div>
        </div>
      </div>
    </div>
  );
};