
import React, { useState } from 'react';
import { MoleculeData, MarketRoadmap, RepurposingResult, RegulatoryAssessment } from '../types';
import { generateMarketRoadmap } from '../services/geminiService';
import { Briefcase, DollarSign, Clock, TrendingUp, Zap, CheckCircle, Loader2, PlayCircle, AlertTriangle, FileText } from 'lucide-react';

interface Props {
  molecule: MoleculeData;
  repurposingResults: RepurposingResult[];
  regulatoryAssessment: RegulatoryAssessment | null;
  roadmap: MarketRoadmap | null;
  setRoadmap: (roadmap: MarketRoadmap) => void;
}

export const MarketRoadmapModule: React.FC<Props> = ({ molecule, repurposingResults, regulatoryAssessment, roadmap, setRoadmap }) => {
  const [loading, setLoading] = useState(false);

  const generatePlan = async () => {
    setLoading(true);
    try {
      const data = {
        moleculeName: molecule.name,
        indication: repurposingResults[0]?.indication || "TBD",
        regulatoryPathway: regulatoryAssessment?.pathways.fda || "505(b)(2)",
        isRepurposed: true // Assuming context of app
      };
      
      const result = await generateMarketRoadmap(data);
      if (result) setRoadmap(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-8 rounded-xl bg-gradient-to-r from-blue-950 to-slate-900 border border-blue-900/50 relative overflow-hidden">
         <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(45deg, #1e3a8a 25%, transparent 25%, transparent 50%, #1e3a8a 50%, #1e3a8a 75%, transparent 75%, transparent)', backgroundSize: '40px 40px' }}></div>
         <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
             <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <Briefcase className="text-blue-400" size={32} />
                    Molecule-to-Market Strategy
                </h2>
                <p className="text-slate-400 mt-2 max-w-xl">
                    Generate an end-to-end commercialization roadmap. Analyze time-to-market, cost-benefit ratios, and competitive advantages for {molecule.name}.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 text-blue-400 rounded text-xs border border-blue-500/20">
                    <Zap size={14} />
                    <span>Commercial Viability Engine</span>
                </div>
             </div>
             
             <button
                onClick={generatePlan}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-blue-900/40 transition-all disabled:opacity-50"
             >
                {loading ? <Loader2 className="animate-spin" /> : <PlayCircle size={20} />}
                {loading ? 'Strategizing...' : 'Generate Roadmap'}
             </button>
         </div>
      </div>

      {roadmap && (
          <div className="animate-slideUp space-y-6">
              {/* Summary Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="glass-panel p-6 rounded-xl border-t-4 border-t-emerald-500">
                      <div className="flex items-center gap-2 mb-2 text-slate-400">
                          <Clock size={16} />
                          <span className="text-xs font-bold uppercase tracking-wider">Estimated Timeline</span>
                      </div>
                      <div className="text-2xl font-bold text-white leading-tight">{roadmap.totalEstimatedTime}</div>
                      <div className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                          <TrendingUp size={12} /> Faster than de novo
                      </div>
                  </div>

                  <div className="glass-panel p-6 rounded-xl border-t-4 border-t-amber-500">
                      <div className="flex items-center gap-2 mb-2 text-slate-400">
                          <DollarSign size={16} />
                          <span className="text-xs font-bold uppercase tracking-wider">Estimated Cost</span>
                      </div>
                      <div className="text-2xl font-bold text-white leading-tight">{roadmap.totalEstimatedCost}</div>
                      <div className="text-xs text-slate-500 mt-2">Discovery to Launch</div>
                  </div>

                  <div className="glass-panel p-6 rounded-xl border-t-4 border-t-cyan-500">
                      <div className="flex items-center gap-2 mb-2 text-slate-400">
                          <Zap size={16} />
                          <span className="text-xs font-bold uppercase tracking-wider">Repurposing Advantage</span>
                      </div>
                      <p className="text-sm text-cyan-200 leading-snug">{roadmap.repurposingAdvantage}</p>
                  </div>
              </div>

              {/* Timeline Visualization */}
              <div className="glass-panel p-8 rounded-xl">
                  <h3 className="text-xl font-bold text-white mb-6">Development Roadmap</h3>
                  <div className="relative border-l-2 border-slate-700 ml-6 space-y-12">
                      {roadmap.stages.map((stage, idx) => (
                          <div key={idx} className="relative pl-8 group">
                              {/* Dot on line */}
                              <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 ${stage.riskLevel === 'Low' ? 'bg-emerald-500 border-emerald-900' : stage.riskLevel === 'Medium' ? 'bg-amber-500 border-amber-900' : 'bg-rose-500 border-rose-900'} group-hover:scale-125 transition-transform`}></div>
                              
                              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 bg-slate-800/30 p-4 rounded-lg border border-slate-700/50 hover:bg-slate-800/50 transition-colors">
                                  <div className="flex-1">
                                      <h4 className="text-lg font-bold text-white mb-1">{stage.stage}</h4>
                                      <p className="text-slate-400 text-sm mb-3">{stage.description}</p>
                                      
                                      <div>
                                          <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">Key Milestones</div>
                                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
                                              {stage.keyMilestones.map((ms, i) => (
                                                  <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                                                      <CheckCircle size={12} className="text-blue-500 mt-0.5 flex-shrink-0" />
                                                      {ms}
                                                  </li>
                                              ))}
                                          </ul>
                                      </div>
                                  </div>
                                  
                                  <div className="flex md:flex-col gap-4 md:gap-2 md:w-40 flex-shrink-0 border-t md:border-t-0 md:border-l border-slate-700 pt-3 md:pt-0 md:pl-4">
                                      <div>
                                          <div className="text-[10px] text-slate-500 uppercase">Duration</div>
                                          <div className="text-sm font-mono text-white">{stage.duration}</div>
                                      </div>
                                      <div>
                                          <div className="text-[10px] text-slate-500 uppercase">Cost</div>
                                          <div className="text-sm font-mono text-white">{stage.cost}</div>
                                      </div>
                                      <div>
                                           <div className="text-[10px] text-slate-500 uppercase">Risk</div>
                                           <span className={`text-xs font-bold px-2 py-0.5 rounded ${stage.riskLevel === 'Low' ? 'bg-emerald-500/20 text-emerald-400' : stage.riskLevel === 'Medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'}`}>
                                               {stage.riskLevel}
                                           </span>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>

              {/* Executive Summary */}
              <div className="glass-panel p-6 rounded-xl border border-slate-700 bg-slate-900/80">
                  <div className="flex items-center gap-3 mb-4">
                      <FileText className="text-slate-400" />
                      <h3 className="text-lg font-bold text-white">Investor Executive Summary</h3>
                  </div>
                  <div className="prose prose-invert max-w-none">
                      <p className="text-slate-300 leading-relaxed text-sm whitespace-pre-line">
                          {roadmap.executiveSummary}
                      </p>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
