
import React, { useState } from 'react';
import { MoleculeData, RescueAnalysisResult, LabNotebookEntry } from '../types';
import { analyzeFailedDrugRescue } from '../services/geminiService';
import { 
    AlertTriangle, 
    Ambulance, 
    Play, 
    Loader2, 
    Skull, 
    Activity, 
    CheckCircle2, 
    TrendingUp, 
    Microscope,
    ShieldAlert
} from 'lucide-react';

interface Props {
  molecule: MoleculeData;
  onLogAction: (category: LabNotebookEntry['category'], title: string, details: string, data: any) => void;
}

export const RescueModule: React.FC<Props> = ({ molecule, onLogAction }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RescueAnalysisResult | null>(null);

  const runRescue = async () => {
    setLoading(true);
    try {
      const data = await analyzeFailedDrugRescue(molecule.name, molecule.smiles);
      if (data) {
          setResult(data);
          onLogAction('RESCUE', `Failed Drug Analysis: ${molecule.name}`, `Identified failure mode: ${data.failureReason}. Proposed ${data.candidates.length} rescue indications.`, data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-8 rounded-xl bg-gradient-to-r from-amber-950 to-slate-900 border border-amber-900/50 relative overflow-hidden">
         <div className="absolute top-0 right-0 p-32 bg-amber-500/5 blur-[100px] rounded-full"></div>
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
             <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <Ambulance className="text-amber-500" size={32} />
                    Failed-Drug Rescue Module
                </h2>
                <p className="text-slate-400 mt-2 max-w-xl">
                    Analyze historical clinical failures (Toxicity/Efficacy), determine root causes, and identify "Rescue Indications" with lower risk profiles.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-500 rounded text-xs border border-amber-500/20">
                    <ShieldAlert size={14} />
                    <span>Forensic Pharmacology Engine</span>
                </div>
             </div>
             
             <button
                onClick={runRescue}
                disabled={loading}
                className="bg-amber-600 hover:bg-amber-500 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-amber-900/40 transition-all disabled:opacity-50"
             >
                {loading ? <Loader2 className="animate-spin" /> : <Play size={20} />}
                {loading ? 'Analyzing Failure...' : 'Initiate Rescue Analysis'}
             </button>
         </div>
      </div>

      {result && (
          <div className="animate-slideUp space-y-6">
              
              {/* Failure Autopsy Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass-panel p-6 rounded-xl border-l-4 border-l-rose-500">
                      <div className="flex items-center gap-2 mb-4">
                          <Skull className="text-rose-400" size={24} />
                          <h3 className="text-lg font-bold text-white">Failure Autopsy</h3>
                      </div>
                      <div className="space-y-4">
                          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                              <span className="text-slate-400 text-sm">Primary Indication</span>
                              <span className="text-white font-medium">{result.originalIndication}</span>
                          </div>
                          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                              <span className="text-slate-400 text-sm">Root Cause</span>
                              <span className="px-2 py-1 bg-rose-500/20 text-rose-400 text-xs font-bold rounded uppercase">
                                  {result.failureReason}
                              </span>
                          </div>
                          <div>
                              <span className="text-slate-400 text-sm block mb-1">Analysis</span>
                              <p className="text-slate-300 text-sm leading-relaxed">{result.failureAnalysis}</p>
                          </div>
                      </div>
                  </div>

                  <div className="glass-panel p-6 rounded-xl border-l-4 border-l-emerald-500 flex flex-col justify-center items-center text-center">
                      <h3 className="text-lg font-bold text-white mb-2">Rescue Feasibility</h3>
                      <div className="relative w-32 h-32 flex items-center justify-center mb-2">
                           <svg className="absolute w-full h-full transform -rotate-90">
                               <circle cx="64" cy="64" r="56" fill="none" stroke="#334155" strokeWidth="8" />
                               <circle 
                                    cx="64" cy="64" r="56" fill="none" 
                                    stroke={result.rescueFeasibilityScore > 70 ? '#10b981' : result.rescueFeasibilityScore > 40 ? '#f59e0b' : '#ef4444'} 
                                    strokeWidth="8"
                                    strokeDasharray={`${result.rescueFeasibilityScore * 3.51} 351`}
                                    strokeLinecap="round"
                               />
                           </svg>
                           <span className="text-3xl font-bold text-white">{result.rescueFeasibilityScore}</span>
                      </div>
                      <p className="text-slate-400 text-sm max-w-xs">{result.scientificJustification}</p>
                  </div>
              </div>

              {/* Candidates */}
              <div className="glass-panel p-6 rounded-xl">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <TrendingUp className="text-amber-400" />
                      Rescue Candidates ({result.candidates.length})
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-4">
                      {result.candidates.map((cand, idx) => (
                          <div key={idx} className="bg-slate-900/50 p-5 rounded-xl border border-slate-800 hover:border-amber-500/50 transition-all">
                              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                                  <div>
                                      <h4 className="text-xl font-bold text-white">{cand.indication}</h4>
                                      <div className="flex items-center gap-2 mt-1">
                                          <Microscope size={14} className="text-slate-500" />
                                          <span className="text-slate-400 text-sm font-mono">{cand.mechanismFit}</span>
                                      </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                      <div className="text-right">
                                          <div className="text-[10px] text-slate-500 uppercase font-bold">Risk-Adjusted Score</div>
                                          <div className="text-emerald-400 font-mono font-bold text-lg">{cand.riskAdjustedScore}/100</div>
                                      </div>
                                  </div>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                  <div className="bg-slate-800/50 p-3 rounded-lg">
                                      <span className="text-amber-500 font-bold block mb-1 text-xs uppercase">Why this works</span>
                                      <p className="text-slate-300">{cand.rationale}</p>
                                  </div>
                                  <div className="bg-slate-800/50 p-3 rounded-lg">
                                      <span className="text-blue-500 font-bold block mb-1 text-xs uppercase">Clinical Advantage</span>
                                      <p className="text-slate-300">{cand.clinicalAdvantage}</p>
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>

          </div>
      )}
    </div>
  );
};
