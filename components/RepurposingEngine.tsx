
import React, { useState } from 'react';
import { MoleculeData, RepurposingResult, MoAAnalysisResult, LabNotebookEntry } from '../types';
import { suggestRepurposing, analyzeMoAAlignment } from '../services/geminiService';
import { Play, Loader2, ArrowRight, Target, GitBranch, Pill, Microscope, X } from 'lucide-react';
import { MoAVisualizer } from './MoAVisualizer';

interface Props {
  molecule: MoleculeData;
  results: RepurposingResult[];
  setResults: (results: RepurposingResult[]) => void;
  onLogAction: (category: LabNotebookEntry['category'], title: string, details: string, data: any) => void;
}

export const RepurposingEngine: React.FC<Props> = ({ molecule, results, setResults, onLogAction }) => {
  const [loading, setLoading] = useState(false);
  const [analyzingMoA, setAnalyzingMoA] = useState<string | null>(null);
  const [moaResult, setMoaResult] = useState<MoAAnalysisResult | null>(null);
  const [selectedIndication, setSelectedIndication] = useState<string | null>(null);

  const runEngine = async () => {
    setLoading(true);
    try {
      const suggestions = await suggestRepurposing(molecule.name, molecule.smiles);
      setResults(suggestions);
      onLogAction('DISCOVERY', 'Repurposing Analysis', `Identified ${suggestions.length} potential new indications. Top candidate: ${suggestions[0]?.indication}.`, suggestions);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRunMoA = async (result: RepurposingResult) => {
    setAnalyzingMoA(result.indication);
    setSelectedIndication(result.indication);
    setMoaResult(null); // Reset prev result
    
    try {
        const moaData = await analyzeMoAAlignment(molecule.name, result.indication, result.mechanism);
        if (moaData) {
            setMoaResult(moaData);
            onLogAction('DISCOVERY', `MoA Alignment: ${result.indication}`, `Performed systems pharmacology analysis. Alignment Score: ${moaData.alignmentScore}/100.`, moaData);
        }
    } catch (e) {
        console.error(e);
    } finally {
        setAnalyzingMoA(null);
    }
  };

  const closeMoA = () => {
      setMoaResult(null);
      setSelectedIndication(null);
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="glass-panel p-8 rounded-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-32 bg-cyan-500/10 blur-[100px] rounded-full"></div>
        
        <div className="relative z-10 text-center">
             <h2 className="text-2xl font-bold text-white mb-2">AI-Driven Drug Repurposing</h2>
            <p className="text-slate-400 mb-6 max-w-2xl mx-auto">
            Utilize Gemini-3-Pro's deep reasoning capabilities to perform network pharmacology analysis, 
            identifying off-target effects and novel therapeutic indications for {molecule.name}.
            </p>
            
            <button
            onClick={runEngine}
            disabled={loading}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-8 py-3 rounded-full font-bold text-lg shadow-lg shadow-cyan-900/50 transition-all flex items-center gap-2 mx-auto disabled:opacity-50 disabled:cursor-not-allowed group"
            >
            {loading ? <Loader2 className="animate-spin" /> : <Play fill="currentColor" className="group-hover:scale-110 transition-transform" />}
            {loading ? 'Running Network Analysis...' : 'Start Repurposing Simulation'}
            </button>
        </div>
      </div>

      {/* MoA Deep Dive View */}
      {selectedIndication && moaResult && (
          <div className="animate-slideUp">
              <div className="glass-panel rounded-xl border border-indigo-500/30 overflow-hidden">
                  <div className="p-4 bg-indigo-950/30 border-b border-indigo-500/20 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                          <Microscope className="text-indigo-400" />
                          <div>
                              <h3 className="text-lg font-bold text-white">Mechanism Alignment: {selectedIndication}</h3>
                              <p className="text-xs text-indigo-300">Deep Systems Pharmacology Analysis</p>
                          </div>
                      </div>
                      <button onClick={closeMoA} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                          <X size={20} />
                      </button>
                  </div>

                  <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-2 space-y-6">
                          <MoAVisualizer nodes={moaResult.nodes} links={moaResult.links} />
                          
                          <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                              <h4 className="text-sm font-bold text-slate-300 mb-2">Scientific Explanation</h4>
                              <p className="text-sm text-slate-400 leading-relaxed">{moaResult.scientificExplanation}</p>
                          </div>
                      </div>
                      
                      <div className="space-y-4">
                           <div className="bg-slate-900 p-6 rounded-lg border border-slate-800 flex flex-col items-center justify-center text-center">
                               <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">MoA Alignment Score</div>
                               <div className="relative flex items-center justify-center w-24 h-24">
                                   <svg className="absolute w-full h-full transform -rotate-90">
                                       <circle cx="48" cy="48" r="40" fill="none" stroke="#1e293b" strokeWidth="8" />
                                       <circle 
                                            cx="48" cy="48" r="40" fill="none" 
                                            stroke={moaResult.alignmentScore > 80 ? '#10b981' : moaResult.alignmentScore > 50 ? '#f59e0b' : '#ef4444'} 
                                            strokeWidth="8"
                                            strokeDasharray={`${moaResult.alignmentScore * 2.51} 251`}
                                            strokeLinecap="round"
                                       />
                                   </svg>
                                   <span className="text-2xl font-bold text-white">{moaResult.alignmentScore}</span>
                               </div>
                               <div className="text-xs text-slate-500 mt-2">Scale 0-100</div>
                           </div>

                           <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                              <h4 className="text-xs font-bold text-slate-300 mb-2 uppercase">Simplified Summary</h4>
                              <p className="text-sm text-slate-400 leading-relaxed italic">"{moaResult.simplifiedExplanation}"</p>
                           </div>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Candidates List */}
      {results.length > 0 && !moaResult && (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-300 flex items-center gap-2">
                <Target size={20} className="text-emerald-400" />
                Identified Therapeutic Candidates ({results.length})
            </h3>
            
            <div className="grid grid-cols-1 gap-4">
            {results.map((res, idx) => (
                <div key={idx} className="glass-panel p-6 rounded-xl border-l-4 border-l-cyan-500 hover:border-l-cyan-400 transition-all group">
                <div className="flex flex-col md:flex-row md:items-start justify-between mb-4 gap-4">
                    <div>
                        <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">{res.indication}</h3>
                        <div className="flex items-center gap-2 mt-1 text-slate-400 text-sm">
                            <GitBranch size={14} />
                            <span>{res.mechanism}</span>
                        </div>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Confidence Score</span>
                        <div className="flex items-center gap-2">
                             <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                                 <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500" style={{width: `${res.confidenceScore}%`}}></div>
                             </div>
                             <span className="text-emerald-400 font-mono font-bold">{res.confidenceScore}%</span>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-800">
                     <p className="text-slate-300 text-sm leading-relaxed mb-3">
                         <span className="text-slate-500 font-bold mr-2">ANALYSIS:</span>
                         {res.evidence}
                     </p>
                     
                     {res.approvedDrugs && res.approvedDrugs.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                            {res.approvedDrugs.map(drug => (
                                <span key={drug} className="flex items-center gap-1 text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded border border-slate-700">
                                    <Pill size={12} /> {drug}
                                </span>
                            ))}
                        </div>
                     )}
                </div>
                
                <div className="mt-4 flex justify-end">
                    <button 
                        onClick={() => handleRunMoA(res)}
                        disabled={analyzingMoA === res.indication}
                        className="text-cyan-400 text-sm flex items-center gap-1 hover:text-white transition-colors disabled:opacity-50"
                    >
                        {analyzingMoA === res.indication ? <Loader2 size={14} className="animate-spin" /> : <Microscope size={14} />}
                        {analyzingMoA === res.indication ? 'Analyzing Pathway...' : 'Investigate Mechanism'} <ArrowRight size={14} />
                    </button>
                </div>
                </div>
            ))}
            </div>
        </div>
      )}
    </div>
  );
};
