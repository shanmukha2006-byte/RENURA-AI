
import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { MoleculeData, AdmetData, OptimizationResult } from '../types';
import { AlertTriangle, ShieldCheck, Activity, Brain, FlaskConical, Droplet, Sparkles, ArrowRight, Microscope } from 'lucide-react';
import { optimizeMolecule } from '../services/geminiService';

interface AnalysisDashboardProps {
  molecule: MoleculeData;
  admet?: AdmetData;
  optimizationResult: OptimizationResult | null;
  setOptimizationResult: (res: OptimizationResult) => void;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ molecule, admet, optimizationResult, setOptimizationResult }) => {
  const [optimizing, setOptimizing] = useState(false);

  const propertyData = [
    { name: 'MW', value: molecule.molecularWeight || 0, full: 500 },
    { name: 'LogP', value: molecule.logP || 0, full: 5 },
    { name: 'TPSA', value: molecule.tpsa || 0, full: 140 },
    { name: 'H-Don', value: molecule.hBondDonors || 0, full: 5 },
    { name: 'H-Acc', value: molecule.hBondAcceptors || 0, full: 10 },
  ];

  const radarData = propertyData.map(d => ({
    subject: d.name,
    A: Math.min((d.value / d.full) * 100, 100),
    fullMark: 100,
  }));

  const handleOptimize = async () => {
    setOptimizing(true);
    try {
        const res = await optimizeMolecule(molecule.smiles);
        if (res) setOptimizationResult(res);
    } catch(e) {
        console.error(e);
    } finally {
        setOptimizing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Physicochemical Properties */}
        <div className="glass-panel p-6 rounded-xl col-span-1 lg:col-span-2">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <FlaskConical className="text-cyan-400" size={20} />
                Physicochemical Profile
            </h3>
            <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={propertyData} layout="vertical" margin={{ left: 20, right: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={true} vertical={false} />
                        <XAxis type="number" stroke="#94a3b8" />
                        <YAxis dataKey="name" type="category" stroke="#e2e8f0" width={60} tick={{fontWeight: 'bold'}} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', color: '#f1f5f9' }}
                            cursor={{fill: '#1e293b', opacity: 0.8}}
                        />
                        <Bar dataKey="value" fill="#22d3ee" radius={[0, 4, 4, 0]} barSize={24} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Drug-likeness Radar */}
        <div className="glass-panel p-6 rounded-xl flex flex-col items-center">
            <h3 className="text-lg font-semibold text-white mb-4">Lipinski Radial</h3>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                        <PolarGrid stroke="#475569" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                        <Radar name="Molecule" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                        <Tooltip />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
            <div className="text-xs text-center text-slate-500 mt-2">
                Ideal oral drugs fall within the central area
            </div>
        </div>
      </div>

      {/* Optimization Section (New) */}
      <div className="glass-panel p-8 rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/30 to-slate-900">
         <div className="flex justify-between items-center mb-6">
            <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Sparkles className="text-indigo-400" size={24} />
                    AI Structural Optimization
                </h3>
                <p className="text-slate-400 text-sm mt-1">
                    Generative design for lead optimization using medicinal chemistry rules.
                </p>
            </div>
            <button 
                onClick={handleOptimize}
                disabled={optimizing}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all disabled:opacity-50"
            >
                {optimizing ? <Activity className="animate-spin" /> : <Microscope size={18} />}
                {optimizing ? 'Optimizing...' : 'Run Generative Optimizer'}
            </button>
         </div>

         {optimizationResult && (
             <div className="space-y-6 animate-fadeIn">
                 <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                     <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-wider mb-2">Executive Summary</h4>
                     <p className="text-slate-300 leading-relaxed">{optimizationResult.summary}</p>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                     {optimizationResult.variants.map((variant, idx) => (
                         <div key={idx} className="bg-slate-800/50 rounded-xl p-5 border border-slate-700 hover:border-indigo-500 transition-colors group">
                             <div className="flex justify-between items-start mb-3">
                                 <h5 className="font-bold text-white group-hover:text-indigo-400 transition-colors">{variant.name}</h5>
                                 <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase ${variant.toxicityRisk === 'Low' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                     Risk: {variant.toxicityRisk}
                                 </span>
                             </div>
                             
                             <div className="text-xs font-mono bg-slate-950 p-2 rounded mb-3 text-slate-400 break-all">
                                 {variant.smiles}
                             </div>
                             
                             <div className="space-y-2 mb-4">
                                 <div className="text-sm text-slate-300">
                                     <span className="text-slate-500 font-bold text-xs uppercase mr-2">Change:</span>
                                     {variant.changes}
                                 </div>
                                 <div className="text-sm text-slate-300">
                                     <span className="text-slate-500 font-bold text-xs uppercase mr-2">Why:</span>
                                     {variant.why}
                                 </div>
                             </div>

                             <div className="flex justify-between items-center text-xs text-slate-500 pt-3 border-t border-slate-700">
                                 <span>MW: {variant.molecularWeight}</span>
                                 <span>LogP: {variant.logP}</span>
                             </div>
                         </div>
                     ))}
                 </div>
                 
                 <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                     <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Scientific Rationale</h4>
                     <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">{optimizationResult.scientificAnalysis}</p>
                 </div>
             </div>
         )}
      </div>

      {/* ADMET Detailed Analysis */}
      {admet && (
        <>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mt-8">
                <ShieldCheck className="text-emerald-400" size={20} />
                ADMET & Safety Profile
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AdmetCard title="Absorption" value={admet.absorption} type="neutral" icon={Droplet} />
                <AdmetCard title="BBB Penetration" value={admet.bbbPenetration} type={admet.bbbPenetration === 'High' ? 'warning' : 'success'} icon={Brain} />
                <AdmetCard title="Toxicity Risks" value={admet.toxicity} type="danger" icon={AlertTriangle} />
                <AdmetCard title="Bioavailability" value={admet.bioavailability || "Moderate"} type="success" icon={Activity} />
                <AdmetCard title="Metabolism" value={admet.metabolism} type="neutral" icon={Activity} />
                
                <div className="glass-panel p-4 rounded-xl flex flex-col justify-center items-center bg-gradient-to-br from-slate-900 to-slate-800">
                    <div className="relative w-20 h-20 flex items-center justify-center">
                         <svg className="w-full h-full transform -rotate-90">
                             <circle cx="40" cy="40" r="36" fill="none" stroke="#334155" strokeWidth="8" />
                             <circle 
                                cx="40" cy="40" r="36" fill="none" stroke={molecule.safetyScore && molecule.safetyScore > 80 ? '#10b981' : '#f59e0b'} 
                                strokeWidth="8" 
                                strokeDasharray={`${(molecule.safetyScore || 0) * 2.26} 226`} 
                             />
                         </svg>
                         <span className="absolute text-xl font-bold text-white">{molecule.safetyScore}</span>
                    </div>
                    <div className="text-slate-400 text-sm mt-2 font-medium">Safety Index</div>
                </div>
            </div>

            {admet.passPrediction && (
                <div className="glass-panel p-6 rounded-xl mt-6">
                    <h3 className="text-lg font-semibold text-white mb-4">PASS Biological Activity Prediction</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-400">
                            <thead className="bg-slate-900/50 text-slate-200 uppercase text-xs">
                                <tr>
                                    <th className="px-4 py-3 rounded-l-lg">Activity</th>
                                    <th className="px-4 py-3">Pa (Prob. Active)</th>
                                    <th className="px-4 py-3 rounded-r-lg">Pi (Prob. Inactive)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {admet.passPrediction.map((pred, i) => (
                                    <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="px-4 py-3 font-medium text-white">{pred.activity}</td>
                                        <td className="px-4 py-3 text-emerald-400">{(pred.pa * 100).toFixed(1)}%</td>
                                        <td className="px-4 py-3 text-rose-400">{(pred.pi * 100).toFixed(1)}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </>
      )}
    </div>
  );
};

const AdmetCard = ({ title, value, type, icon: Icon }: any) => {
    let colorClass = 'text-slate-200';
    let bgClass = 'border-slate-700';
    
    if (type === 'success') { colorClass = 'text-emerald-400'; bgClass = 'border-emerald-500/30 bg-emerald-500/5'; }
    if (type === 'warning') { colorClass = 'text-amber-400'; bgClass = 'border-amber-500/30 bg-amber-500/5'; }
    if (type === 'danger') { colorClass = 'text-rose-400'; bgClass = 'border-rose-500/30 bg-rose-500/5'; }

    return (
        <div className={`glass-panel p-4 rounded-xl border ${bgClass} transition-all hover:shadow-lg`}>
            <div className="flex justify-between items-start mb-2">
                <span className="text-slate-500 text-xs uppercase tracking-wider font-bold">{title}</span>
                <Icon size={18} className={colorClass} />
            </div>
            <p className={`text-sm font-medium ${colorClass} leading-snug`}>{value}</p>
        </div>
    );
};
