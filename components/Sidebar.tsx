
import React from 'react';
import { 
  LayoutDashboard, 
  FlaskConical, 
  Cuboid as Cube, 
  Network, 
  Activity, 
  FileText,
  Anchor,
  Scale,
  Stethoscope,
  Dna,
  Briefcase,
  Ambulance,
  GitMerge // New Icon
} from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
  const menuItems = [
    { id: AppView.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: AppView.MOLECULAR_EDITOR, label: 'Molecule Editor', icon: FlaskConical },
    { id: AppView.PROTEIN_DESIGN, label: 'Protein Design', icon: Dna },
    { id: AppView.THREE_D_VIEWER, label: '3D Visualization', icon: Cube },
    { id: AppView.REPURPOSING, label: 'Repurposing Engine', icon: Network },
    { id: AppView.POLYPHARMACOLOGY, label: 'Polypharmacology', icon: GitMerge }, // Added here
    { id: AppView.RESCUE, label: 'Failed Drug Rescue', icon: Ambulance },
    { id: AppView.DOCKING, label: 'Molecular Docking', icon: Anchor },
    { id: AppView.ANALYSIS, label: 'ADMET & PASS', icon: Activity },
    { id: AppView.CLINICAL, label: 'Clinical Simulator', icon: Stethoscope },
    { id: AppView.REGULATORY, label: 'Regulatory Audit', icon: Scale },
    { id: AppView.MARKET_ROADMAP, label: 'Market Roadmap', icon: Briefcase },
    { id: AppView.REPORTS, label: 'Reports', icon: FileText },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-10">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-8 h-8 rounded bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold">
          R
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white">
          RENEURA <span className="text-cyan-400 font-light">AI</span>
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-lg shadow-cyan-900/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-lg p-3 text-xs text-slate-400">
          <p className="font-semibold text-slate-300 mb-1">Status: Online</p>
          <p>Gemini Advanced Connected</p>
          <p className="mt-2 text-[10px] opacity-60">v2.5.0-research</p>
        </div>
      </div>
    </aside>
  );
};
