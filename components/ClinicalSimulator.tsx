
import React, { useState } from 'react';
import { MoleculeData, AdmetData, ClinicalSimulationResult, RepurposingResult } from '../types';
import { runClinicalTrialSimulation } from '../services/geminiService';
import { Stethoscope, Activity, Users, Clock, AlertTriangle, FileText, Loader2, CheckCircle2, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  molecule: MoleculeData;
  admet?: AdmetData;
  repurposingResults?: RepurposingResult[];
  simulationResult: ClinicalSimulationResult | null;
  setSimulationResult: (res: ClinicalSimulationResult) => void;
}

export const ClinicalSimulator: React.FC<Props> = ({ molecule, admet, repurposingResults, simulationResult, setSimulationResult }) => {
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const targetIndication = repurposingResults && repurposingResults.length > 0 ? repurposingResults[0].indication : "Investigational Use";
      const result = await runClinicalTrialSimulation({ 
        molecule, 
        admet, 
        targetIndication 
      });
      if (result) setSimulationResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
      if (!simulationResult) return;
      const content = `# Clinical Development Plan: ${simulationResult.indication}\n\n**Candidate:** ${molecule.name}\n**Overall Success Probability:** ${simulationResult.overallSuccessProbability}%\n\n## Trial Design\n${simulationResult.phases.map(p => `### ${p.phase}: ${p.focus}\n- **Objective:** ${p.objective}\n- **Population:** ${p.population}\n- **Sample Size:** ${p.sampleSize}\n- **Duration:** ${p.duration}\n- **Endpoints:** ${p.endpoints.join(', ')}\n- **Phase Probability:** ${p.successProbability}%`).join('\n\n')}\n\n## Risk Analysis\n${simulationResult.risks.map(r => `- [${r.level}] ${r.category}: ${r.description}`).join('\n')}\n\n***\n*Disclaimer: In-silico simulation only. Not a regulatory submission.*`;
      
      const element = document.createElement("a");
      const file = new Blob([content], {type: 'text/markdown'});
      element.href = URL.createObjectURL(file);
      element.download = `Clinical_Protocol_${molecule.name}.md`;
      document.body.appendChild(element);
      element.click();
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-8 rounded-xl bg-gradient-to-br from-teal-950 to-slate-900 border border-teal-900/50 relative overflow-hidden">
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
             <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <Stethoscope className="text-teal-400" size={32} />
                    Clinical Trial Simulator
                </h2>
                <p className="text-slate-400 mt-2 max-w-xl">
                    Design early-phase clinical trials in-silico. Estimate sample sizes, visualize timelines, and predict transition probabilities for {molecule.name}.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-teal-500/10 text-teal-500 rounded text-xs border border-teal-500/20">
                    <Activity size={14} />
                    <span>In-Silico Predictive Model</span>
                </div>
             </div>
             
             <button
                onClick={runSimulation}
                disabled={loading}
                className="bg-teal-600 hover:bg-teal-500 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-teal-900/40 transition-all disabled:opacity-50"
             >
                {loading ? <Loader2 className="animate-spin" /> : <TrendingUp size={20} />}
                {loading ? 'Simulating Trials...' : 'Run Simulation'}
             </button>
         </div>
      </div>

      {simulationResult && (
          <div className="animate-slideUp space-y-6">
              {/* Top Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="glass-panel p-6 rounded-xl border-t-4 border-t-teal-500">
                      <div className="flex items-center gap-2 mb-2 text-slate-400">
                          <Activity size={16} />
                          <span className="text-xs font-bold uppercase tracking-wider">Indication</span>
                      </div>
                      <div className="text-xl font-bold text-white leading-tight">{simulationResult.indication}</div>
                  </div>
                  
                  <div className="glass-panel p-6 rounded-xl border-t-4 border-t-emerald-500 flex flex-col items-center justify-center text-center">
                       <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Success Probability</div>
                       <div className="text-4xl font-mono font-bold text-emerald-400">{simulationResult.overallSuccessProbability}%</div>
                       <div className="text-xs text-slate-500">Cumulative LOA</div>
                  </div>

                  <div className="glass-panel p-6 rounded-xl border-t-4 border-t-blue-500">
                       <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4">Development Timeline</div>
                       <div className="h-24 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={simulationResult.timeline} layout="vertical" barCategoryGap={2}>
                                    <XAxis type="number" hide />
                                    <YAxis type="category" dataKey="phase" width={60} tick={{fontSize: 10, fill: '#94a3b8'}} />
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{backgroundColor: '#0f172a', border: '1px solid #334155'}} />
                                    <Bar dataKey="durationMonths" fill="#2dd4bf" radius={[0, 4, 4, 0]}>
                                        {simulationResult.timeline.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={index === 0 ? '#5eead4' : index === 1 ? '#2dd4bf' : '#0f766e'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                       </div>
                  </div>
              </div>

              {/* Phase Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {simulationResult.phases.map((phase, idx) => (
                      <div key={idx} className="glass-panel p-6 rounded-xl flex flex-col h-full hover:border-teal-500/30 transition-colors">
                          <div className="flex justify-between items-start mb-4">
                              <div>
                                  <h3 className="text-lg font-bold text-white">{phase.phase}</h3>
                                  <span className="text-xs text-teal-400 font-mono">{phase.focus}</span>
                              </div>
                              <div className="bg-slate-900 px-2 py-1 rounded text-xs text-slate-400 border border-slate-700">
                                  {phase.successProbability}% Prob.
                              </div>
                          </div>
                          
                          <div className="space-y-4 flex-1">
                              <div>
                                  <p className="text-xs font-bold text-slate-500 uppercase mb-1">Objective</p>
                                  <p className="text-sm text-slate-300 leading-snug">{phase.objective}</p>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                  <div className="bg-slate-900/50 p-2 rounded border border-slate-800">
                                      <div className="flex items-center gap-1 text-slate-500 text-[10px] uppercase mb-1">
                                          <Users size={10} /> Patients
                                      </div>
                                      <div className="text-sm font-mono text-white">{phase.sampleSize}</div>
                                  </div>
                                  <div className="bg-slate-900/50 p-2 rounded border border-slate-800">
                                      <div className="flex items-center gap-1 text-slate-500 text-[10px] uppercase mb-1">
                                          <Clock size={10} /> Duration
                                      </div>
                                      <div className="text-sm font-mono text-white">{phase.duration}</div>
                                  </div>
                              </div>
                              <div>
                                  <p className="text-xs font-bold text-slate-500 uppercase mb-1">Endpoints</p>
                                  <ul className="text-xs text-slate-300 space-y-1">
                                      {phase.endpoints.map((ep, i) => (
                                          <li key={i} className="flex items-start gap-2">
                                              <span className="w-1 h-1 bg-teal-500 rounded-full mt-1.5" />
                                              {ep}
                                          </li>
                                      ))}
                                  </ul>
                              </div>
                          </div>
                      </div>
                  ))}
              </div>

              {/* Risks */}
              <div className="glass-panel p-6 rounded-xl">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <AlertTriangle className="text-amber-400" size={20} />
                      Clinical Risk Assessment
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {simulationResult.risks.map((risk, i) => (
                          <div key={i} className="flex items-start gap-3 bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${risk.level === 'High' ? 'bg-rose-500' : risk.level === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                              <div>
                                  <div className="text-sm font-bold text-white mb-1">{risk.category}</div>
                                  <p className="text-xs text-slate-400">{risk.description}</p>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>

               {/* Action Bar */}
              <div className="flex justify-end">
                  <button 
                    onClick={downloadReport}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-700 transition-colors"
                  >
                      <FileText size={18} />
                      Export Clinical Protocol (PDF/MD)
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};
