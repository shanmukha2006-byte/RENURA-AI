
import React, { useState } from 'react';
import { MoleculeData, PolypharmacologyResult, LabNotebookEntry } from '../types';
import { analyzePolypharmacology } from '../services/geminiService';
import { 
    GitMerge, 
    Network, 
    Play, 
    Loader2, 
    ShieldCheck, 
    AlertTriangle, 
    Crosshair, 
    Activity, 
    Zap,
    Scale
} from 'lucide-react';

interface Props {
  molecule: MoleculeData;
  onLogAction: (category: LabNotebookEntry['category'], title: string, details: string, data: any) => void;
}

export const PolypharmacologyModule: React.FC<Props> = ({ molecule, onLogAction }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PolypharmacologyResult | null>(null);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const data = await analyzePolypharmacology(molecule.name, molecule.smiles);
      if (data) {
          setResult(data);
          onLogAction(
              'POLYPHARMACOLOGY', 
              `Target Profile: ${molecule.name}`, 
              `Identified ${data.primaryTargets.length} primary and ${data.offTargets.length} off-targets. Benefit-Risk Score: ${data.benefitRiskScore}/100.`, 
              data
          );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-8 rounded-xl bg-gradient-to-r from-violet-950 to-slate-900 border border-violet-900/50 relative overflow-hidden">
         <div className="absolute top-0 right-0 p-32 bg-violet-500/5 blur-[100px] rounded-full"></div>
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
             <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <GitMerge className="text-violet-500" size={32} />
                    Polypharmacology Analyzer
                </h2>
                <p className="text-slate-400 mt-2 max-w-xl">
                    Map the complete target profile (promiscuity) of the drug. Identify beneficial "dirty" interactions vs. safety liabilities.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-violet-500/10 text-violet-400 rounded text-xs border border-violet-500/20">
                    <Network size={14} />
                    <span>Multi-Target Profiling</span>
                </div>
             </div>
             
             <button
                onClick={runAnalysis}
                disabled={loading}
                className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-violet-900/40 transition-all disabled:opacity-50"
             >
                {loading ? <Loader2 className="animate-spin" /> : <Play size={20} />}
                {loading ? 'Profiling Targets...' : 'Run Polypharmacology Scan'}
             </button>
         </div>
      </div>

      {result && (
          <div className="animate-slideUp space-y-6">
              
              {/* Score & Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   <div className="glass-panel p-6 rounded-xl border-t-4 border-t-violet-500 flex flex-col items-center justify-center text-center">
                      <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                           <Scale size={14} /> Benefit-Risk Balance
                      </div>
                      <div className="relative w-28 h-28 flex items-center justify-center mb-2">
                           <svg className="absolute w-full h-full transform -rotate-90">
                               <circle cx="56" cy="56" r="48" fill="none" stroke="#334155" strokeWidth="6" />
                               <circle 
                                    cx="56" cy="56" r="48" fill="none" 
                                    stroke={result.benefitRiskScore > 70 ? '#10b981' : result.benefitRiskScore > 40 ? '#f59e0b' : '#ef4444'} 
                                    strokeWidth="6"
                                    strokeDasharray={`${result.benefitRiskScore * 3.01} 301`}
                                    strokeLinecap="round"
                               />
                           </svg>
                           <span className="text-3xl font-bold text-white">{result.benefitRiskScore}</span>
                      </div>
                      <p className="text-xs text-slate-500">{result.benefitRiskScore > 70 ? 'Favorable Polypharmacology' : 'High Safety Risk'}</p>
                   </div>
                   
                   <div className="md:col-span-2 glass-panel p-6 rounded-xl border-t-4 border-t-slate-700">
                        <h3 className="text-lg font-bold text-white mb-2">Analysis Summary</h3>
                        <p className="text-slate-300 leading-relaxed text-sm mb-4">{result.analysis}</p>
                        
                        <div className="space-y-2">
                             <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Repurposing Opportunities</h4>
                             <div className="flex flex-wrap gap-2">
                                  {result.repurposingOpportunities.map((opp, i) => (
                                       <span key={i} className="px-2 py-1 bg-violet-500/10 text-violet-300 text-xs rounded border border-violet-500/20 flex items-center gap-1">
                                           <Zap size={12} /> {opp}
                                       </span>
                                  ))}
                             </div>
                        </div>
                   </div>
              </div>

              {/* Targets Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                   {/* Primary Targets */}
                   <div className="glass-panel p-6 rounded-xl">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                             <Crosshair className="text-emerald-400" size={20} />
                             Primary Efficacy Targets
                        </h3>
                        <div className="space-y-3">
                             {result.primaryTargets.map((target, i) => (
                                  <div key={i} className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 hover:border-emerald-500/50 transition-colors">
                                       <div className="flex justify-between items-start mb-2">
                                            <div>
                                                 <div className="font-bold text-white">{target.targetName}</div>
                                                 <div className="text-xs text-slate-400 font-mono">{target.geneSymbol} • {target.interactionType}</div>
                                            </div>
                                            <span className="text-xs font-mono bg-slate-800 px-2 py-1 rounded text-emerald-400">{target.affinity}</span>
                                       </div>
                                       <p className="text-xs text-slate-400">{target.mechanism}</p>
                                  </div>
                             ))}
                        </div>
                   </div>

                   {/* Off-Targets */}
                   <div className="glass-panel p-6 rounded-xl">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                             <AlertTriangle className="text-amber-400" size={20} />
                             Secondary & Off-Targets
                        </h3>
                        <div className="space-y-3">
                             {result.offTargets.map((target, i) => (
                                  <div key={i} className={`bg-slate-900/50 p-4 rounded-lg border border-slate-800 transition-colors ${target.effect === 'Harmful' ? 'hover:border-rose-500/50' : 'hover:border-blue-500/50'}`}>
                                       <div className="flex justify-between items-start mb-2">
                                            <div>
                                                 <div className="font-bold text-white">{target.targetName}</div>
                                                 <div className="text-xs text-slate-400 font-mono">{target.geneSymbol} • {target.interactionType}</div>
                                            </div>
                                            <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase ${target.effect === 'Harmful' ? 'bg-rose-500/10 text-rose-400' : target.effect === 'Beneficial' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
                                                {target.effect}
                                            </span>
                                       </div>
                                       <p className="text-xs text-slate-400">{target.mechanism}</p>
                                  </div>
                             ))}
                        </div>
                   </div>
              </div>
              
              {/* Safety Alerts */}
              {result.safetyAlerts.length > 0 && (
                   <div className="glass-panel p-6 rounded-xl border border-rose-900/30 bg-rose-950/10">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                             <ShieldCheck className="text-rose-400" size={20} />
                             Safety Liability Alerts
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             {result.safetyAlerts.map((alert, i) => (
                                  <div key={i} className="flex items-start gap-3 text-sm text-rose-200">
                                       <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
                                       <span>{alert}</span>
                                  </div>
                             ))}
                        </div>
                   </div>
              )}

          </div>
      )}
    </div>
  );
};
