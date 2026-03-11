
import React, { useState } from 'react';
import { MoleculeData, AdmetData, RegulatoryAssessment } from '../types';
import { assessRegulatoryReadiness } from '../services/geminiService';
import { ShieldAlert, FileText, CheckCircle2, AlertTriangle, Scale, Flag, BookOpen, Loader2, Download } from 'lucide-react';

interface Props {
  molecule: MoleculeData;
  admet?: AdmetData;
  regulatoryAssessment: RegulatoryAssessment | null;
  setRegulatoryAssessment: (res: RegulatoryAssessment) => void;
}

export const RegulatoryModule: React.FC<Props> = ({ molecule, admet, regulatoryAssessment, setRegulatoryAssessment }) => {
  const [loading, setLoading] = useState(false);

  const runAssessment = async () => {
    setLoading(true);
    try {
      const result = await assessRegulatoryReadiness({ molecule, admet });
      if (result) setRegulatoryAssessment(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const downloadBriefing = () => {
      if (!regulatoryAssessment) return;
      const content = `# Regulatory Briefing Document\n\n**Candidate:** ${molecule.name}\n**Readiness Score:** ${regulatoryAssessment.readinessScore}/100\n\n## Executive Summary\n${regulatoryAssessment.summary}\n\n## Regulatory Pathways\n- **FDA:** ${regulatoryAssessment.pathways.fda}\n- **EMA:** ${regulatoryAssessment.pathways.ema}\n\n## Risk Assessment\n${regulatoryAssessment.risks.map(r => `- [${r.level}] ${r.category}: ${r.description}`).join('\n')}\n\n## Data Gaps\n${regulatoryAssessment.gaps.map(g => `- ${g}`).join('\n')}\n\n***\n*Disclaimer: Regulatory simulation – not legal advice.*`;
      
      const element = document.createElement("a");
      const file = new Blob([content], {type: 'text/markdown'});
      element.href = URL.createObjectURL(file);
      element.download = `Regulatory_Briefing_${molecule.name}.md`;
      document.body.appendChild(element);
      element.click();
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-8 rounded-xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 relative overflow-hidden">
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
             <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <Scale className="text-cyan-400" size={32} />
                    Regulatory Readiness Module
                </h2>
                <p className="text-slate-400 mt-2 max-w-xl">
                    Evaluate FDA/EMA submission suitability, identify compliance gaps, and simulate IND/CTA regulatory pathways using ICH guidelines.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-500 rounded text-xs border border-amber-500/20">
                    <AlertTriangle size={14} />
                    <span>Simulation Only – Not Legal Advice</span>
                </div>
             </div>
             
             <button
                onClick={runAssessment}
                disabled={loading}
                className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-cyan-900/40 transition-all disabled:opacity-50"
             >
                {loading ? <Loader2 className="animate-spin" /> : <ShieldAlert size={20} />}
                {loading ? 'Auditing...' : 'Run FDA/EMA Audit'}
             </button>
         </div>
      </div>

      {regulatoryAssessment && (
          <div className="animate-slideUp space-y-6">
              {/* Score and Pathways */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="glass-panel p-6 rounded-xl flex flex-col items-center justify-center text-center border-t-4 border-t-cyan-500">
                      <div className="text-slate-400 text-sm uppercase font-bold tracking-wider mb-2">IND Readiness Score</div>
                      <div className={`text-5xl font-mono font-bold mb-2 ${regulatoryAssessment.readinessScore > 75 ? 'text-emerald-400' : regulatoryAssessment.readinessScore > 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                          {regulatoryAssessment.readinessScore}
                      </div>
                      <div className="text-xs text-slate-500">out of 100</div>
                  </div>

                  <div className="glass-panel p-6 rounded-xl border-t-4 border-t-blue-500">
                      <div className="flex items-center gap-2 mb-4">
                          <Flag className="text-blue-400" size={20} />
                          <h3 className="font-bold text-white">FDA Pathway Strategy</h3>
                      </div>
                      <p className="text-slate-300 text-lg font-medium">{regulatoryAssessment.pathways.fda}</p>
                      <p className="text-slate-500 text-xs mt-2">Predicted based on 21 CFR regulations</p>
                  </div>

                  <div className="glass-panel p-6 rounded-xl border-t-4 border-t-indigo-500">
                      <div className="flex items-center gap-2 mb-4">
                          <Flag className="text-indigo-400" size={20} />
                          <h3 className="font-bold text-white">EMA Procedure</h3>
                      </div>
                      <p className="text-slate-300 text-lg font-medium">{regulatoryAssessment.pathways.ema}</p>
                      <p className="text-slate-500 text-xs mt-2">Predicted based on EU directives</p>
                  </div>
              </div>

              {/* Summary */}
              <div className="glass-panel p-6 rounded-xl">
                  <h3 className="text-lg font-bold text-white mb-3">Executive Regulatory Summary</h3>
                  <p className="text-slate-300 leading-relaxed">{regulatoryAssessment.summary}</p>
              </div>

              {/* Risks & Gaps */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Risks Traffic Light */}
                  <div className="glass-panel p-6 rounded-xl">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                          <AlertTriangle className="text-rose-400" size={20} />
                          Risk Assessment Matrix
                      </h3>
                      <div className="space-y-3">
                          {regulatoryAssessment.risks.map((risk, i) => (
                              <div key={i} className="flex items-start gap-3 bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                                  <div className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 ${risk.level === 'High' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]' : risk.level === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                                  <div>
                                      <div className="flex items-center gap-2">
                                          <span className="text-slate-200 font-bold text-sm">{risk.category}</span>
                                          <span className={`text-[10px] px-1.5 rounded uppercase font-bold ${risk.level === 'High' ? 'bg-rose-500/10 text-rose-400' : risk.level === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                              {risk.level}
                                          </span>
                                      </div>
                                      <p className="text-slate-400 text-xs mt-1">{risk.description}</p>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>

                  {/* Data Gaps & Studies */}
                  <div className="glass-panel p-6 rounded-xl">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                          <BookOpen className="text-purple-400" size={20} />
                          Required Studies & Data Gaps
                      </h3>
                      <div className="space-y-4">
                          <div>
                              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Identified Gaps</h4>
                              <ul className="space-y-2">
                                  {regulatoryAssessment.gaps.map((gap, i) => (
                                      <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                          <div className="w-1.5 h-1.5 rounded-full bg-slate-500 mt-2" />
                                          {gap}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                          <div className="border-t border-slate-800 pt-4">
                               <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Recommended Next Studies</h4>
                               <div className="flex flex-wrap gap-2">
                                   {regulatoryAssessment.requiredStudies.map((study, i) => (
                                       <span key={i} className="bg-indigo-900/30 text-indigo-300 border border-indigo-500/30 px-2 py-1 rounded text-xs flex items-center gap-1">
                                           <CheckCircle2 size={12} /> {study}
                                       </span>
                                   ))}
                               </div>
                          </div>
                      </div>
                  </div>
              </div>

              {/* Action Bar */}
              <div className="flex justify-end">
                  <button 
                    onClick={downloadBriefing}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg border border-slate-700 transition-colors"
                  >
                      <Download size={18} />
                      Download Briefing Document (PDF/MD)
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};
