
import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { MoleculeInput } from './components/MoleculeInput';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { ThreeDVisualizer } from './components/ThreeDVisualizer';
import { RepurposingEngine } from './components/RepurposingEngine';
import { MoleculeEditor } from './components/MoleculeEditor';
import { DockingStation } from './components/DockingStation';
import { ChatAssistant } from './components/ChatAssistant';
import { RegulatoryModule } from './components/RegulatoryModule';
import { ClinicalSimulator } from './components/ClinicalSimulator';
import { ProteinModeler } from './components/ProteinModeler';
import { MarketRoadmapModule } from './components/MarketRoadmapModule';
import { ReportsModule } from './components/ReportsModule';
import { RescueModule } from './components/RescueModule'; 
import { PolypharmacologyModule } from './components/PolypharmacologyModule'; // New Import
import { AppView, MoleculeData, AdmetData, RepurposingResult, DockingResult, OptimizationResult, RegulatoryAssessment, ClinicalSimulationResult, ProteinStructure, MarketRoadmap, LabNotebookEntry } from './types';
import { DEFAULT_MOLECULE } from './constants';
import { FileDown, Sparkles } from 'lucide-react';
import { analyzeMolecule } from './services/geminiService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  
  // --- Global State ---
  const [molecule, setMolecule] = useState<MoleculeData>(DEFAULT_MOLECULE);
  const [admet, setAdmet] = useState<AdmetData | undefined>(undefined);
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  const [repurposingResults, setRepurposingResults] = useState<RepurposingResult[]>([]);
  const [dockingResult, setDockingResult] = useState<DockingResult | null>(null);
  const [regulatoryResult, setRegulatoryResult] = useState<RegulatoryAssessment | null>(null);
  const [clinicalResult, setClinicalResult] = useState<ClinicalSimulationResult | null>(null);
  const [proteinStructure, setProteinStructure] = useState<ProteinStructure | null>(null);
  const [marketRoadmap, setMarketRoadmap] = useState<MarketRoadmap | null>(null);
  const [labNotebook, setLabNotebook] = useState<LabNotebookEntry[]>([]);

  const [loading, setLoading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // --- Logger ---
  const logExperiment = useCallback((
      category: LabNotebookEntry['category'], 
      title: string, 
      details: string, 
      dataSnapshot: any
  ) => {
      const newEntry: LabNotebookEntry = {
          id: Math.random().toString(36).substr(2, 9),
          timestamp: Date.now(),
          category,
          title,
          details,
          dataSnapshot
      };
      setLabNotebook(prev => [...prev, newEntry]);
  }, []);


  const handleMoleculeLoad = (data: MoleculeData) => {
    setMolecule(data);
    if ('admet' in data) {
      setAdmet((data as any).admet);
    }
    // Log the initial discovery
    logExperiment(
        'DISCOVERY',
        `Analyzed Molecule: ${data.name}`,
        `Performed initial physicochemical and ADMET profiling for SMILES: ${data.smiles}.`,
        { molecule: data, admet: (data as any).admet }
    );

    // Reset secondary states on new molecule load
    setOptimizationResult(null);
    setRepurposingResults([]);
    setDockingResult(null);
    setRegulatoryResult(null);
    setClinicalResult(null);
    setMarketRoadmap(null);
    setProteinStructure(null);
    
    // Auto-switch to Dashboard to show results
    setCurrentView(AppView.DASHBOARD);
  };

  const handleEditorExport = async (smiles: string) => {
      setLoading(true);
      try {
          // Analyze the drawn molecule
          const analysis = await analyzeMolecule(smiles);
          const newMol: MoleculeData = {
              id: `mol-${Date.now()}`,
              name: analysis.name || 'Custom Molecule',
              smiles: smiles,
              molecularWeight: analysis.molecularWeight,
              logP: analysis.logP,
              tpsa: analysis.tpsa,
              hBondDonors: 3, // Mock
              hBondAcceptors: 5, // Mock
              rotatableBonds: 4, // Mock
              description: analysis.description,
              safetyScore: analysis.safetyScore
          };
          handleMoleculeLoad({...newMol, admet: analysis.admet} as any);
      } catch (e) {
          console.error(e);
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200 font-sans">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      
      <main className="flex-1 ml-64 p-8 overflow-y-auto max-h-screen">
        {/* Header Area */}
        <header className="flex justify-between items-center mb-8 animate-fadeIn">
          <div>
            <h2 className="text-2xl font-bold text-white capitalize">{currentView.replace(/_/g, ' ').toLowerCase()}</h2>
            <p className="text-slate-400 text-sm mt-1">
              Project: <span className="text-cyan-400 font-mono">{molecule.name}</span>
            </p>
          </div>
          <div className="flex gap-3">
             <button 
                onClick={() => setCurrentView(AppView.REPORTS)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-sm border border-slate-700 transition-colors"
             >
               <FileDown size={16} />
               Lab Notebook ({labNotebook.length})
             </button>
             <button 
                onClick={() => setIsChatOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-sm font-medium shadow-lg shadow-indigo-900/30 transition-transform hover:scale-105"
             >
               <Sparkles size={16} />
               AI Assistant
             </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="animate-slideUp h-[calc(100vh-140px)]">
          {currentView === AppView.DASHBOARD && (
            <div className="space-y-8">
              <MoleculeInput 
                onMoleculeLoaded={handleMoleculeLoad} 
                isLoading={loading}
                setLoading={setLoading}
              />
              <AnalysisDashboard 
                 molecule={molecule} 
                 admet={admet} 
                 optimizationResult={optimizationResult}
                 setOptimizationResult={(res) => {
                     setOptimizationResult(res);
                     logExperiment('OPTIMIZATION', 'Generated Optimized Variants', `Created ${res.variants.length} structural variants to improve toxicity profile.`, res);
                 }}
              />
            </div>
          )}

          {currentView === AppView.MOLECULAR_EDITOR && (
             <div className="grid grid-cols-1 gap-6">
                <h3 className="text-lg font-semibold text-white">Chemical Structure Designer</h3>
                <MoleculeEditor onExport={handleEditorExport} />
             </div>
          )}

          {currentView === AppView.PROTEIN_DESIGN && (
              <ProteinModeler 
                 protein={proteinStructure}
                 setProtein={(prot) => {
                     setProteinStructure(prot);
                     logExperiment('DISCOVERY', `Folded Protein: ${prot.name}`, `Predicted 3D structure with pLDDT score of ${prot.plddtScore}.`, prot);
                 }}
                 onSendToDocking={() => setCurrentView(AppView.DOCKING)}
              />
          )}

          {currentView === AppView.ANALYSIS && (
            <AnalysisDashboard 
                 molecule={molecule} 
                 admet={admet} 
                 optimizationResult={optimizationResult}
                 setOptimizationResult={(res) => {
                     setOptimizationResult(res);
                     logExperiment('OPTIMIZATION', 'Generated Optimized Variants', `Created ${res.variants.length} structural variants to improve toxicity profile.`, res);
                 }}
            />
          )}

          {currentView === AppView.THREE_D_VIEWER && (
             <div className="space-y-4">
                 <h3 className="text-lg font-semibold text-white">Molecular Dynamics Visualization</h3>
                 <ThreeDVisualizer smiles={molecule.smiles} />
             </div>
          )}

          {currentView === AppView.REPURPOSING && (
            <RepurposingEngine 
                molecule={molecule}
                results={repurposingResults}
                setResults={setRepurposingResults}
                onLogAction={logExperiment}
            />
          )}

          {currentView === AppView.POLYPHARMACOLOGY && (
              <PolypharmacologyModule 
                  molecule={molecule}
                  onLogAction={logExperiment}
              />
          )}

          {currentView === AppView.RESCUE && (
              <RescueModule 
                molecule={molecule}
                onLogAction={logExperiment}
              />
          )}

          {currentView === AppView.DOCKING && (
              <DockingStation 
                  molecule={molecule} 
                  result={dockingResult}
                  setResult={(res) => {
                      setDockingResult(res);
                      logExperiment('DOCKING', `Docking vs ${res.proteinName}`, `Binding Energy: ${res.bindingEnergy} kcal/mol. RMSD: ${res.rms} Å.`, res);
                  }}
                  targetProtein={proteinStructure}
              />
          )}

          {currentView === AppView.CLINICAL && (
            <ClinicalSimulator 
               molecule={molecule}
               admet={admet}
               repurposingResults={repurposingResults}
               simulationResult={clinicalResult}
               setSimulationResult={(res) => {
                   setClinicalResult(res);
                   logExperiment('CLINICAL', `Trial Sim: ${res.indication}`, `Simulated Phase I-III with overall success probability of ${res.overallSuccessProbability}%.`, res);
               }}
            />
          )}

          {currentView === AppView.REGULATORY && (
              <RegulatoryModule
                  molecule={molecule}
                  admet={admet}
                  regulatoryAssessment={regulatoryResult}
                  setRegulatoryAssessment={(res) => {
                      setRegulatoryResult(res);
                      logExperiment('REGULATORY', 'Regulatory Audit', `Assessed readiness for FDA/EMA. Score: ${res.readinessScore}/100.`, res);
                  }}
              />
          )}

          {currentView === AppView.MARKET_ROADMAP && (
              <MarketRoadmapModule
                  molecule={molecule}
                  repurposingResults={repurposingResults}
                  regulatoryAssessment={regulatoryResult}
                  roadmap={marketRoadmap}
                  setRoadmap={(res) => {
                      setMarketRoadmap(res);
                      logExperiment('STRATEGY', 'Market Roadmap Generation', `Estimated time to market: ${res.totalEstimatedTime}.`, res);
                  }}
              />
          )}
          
          {currentView === AppView.REPORTS && (
              <ReportsModule notebook={labNotebook} />
          )}
        </div>
      </main>

      <ChatAssistant isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default App;
