
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  MOLECULAR_EDITOR = 'MOLECULAR_EDITOR',
  THREE_D_VIEWER = 'THREE_D_VIEWER',
  PROTEIN_DESIGN = 'PROTEIN_DESIGN',
  REPURPOSING = 'REPURPOSING',
  POLYPHARMACOLOGY = 'POLYPHARMACOLOGY', // New View
  RESCUE = 'RESCUE',
  DOCKING = 'DOCKING',
  ANALYSIS = 'ANALYSIS',
  REGULATORY = 'REGULATORY',
  CLINICAL = 'CLINICAL',
  MARKET_ROADMAP = 'MARKET_ROADMAP',
  REPORTS = 'REPORTS'
}

export interface MoleculeData {
  id: string;
  name: string;
  smiles: string;
  molecularWeight?: number;
  logP?: number;
  tpsa?: number;
  hBondDonors?: number;
  hBondAcceptors?: number;
  rotatableBonds?: number;
  description?: string;
  safetyScore?: number; // 0-100
}

export interface RepurposingResult {
  indication: string;
  mechanism: string;
  confidenceScore: number; // 0-100
  evidence: string;
  approvedDrugs: string[];
}

export interface AdmetData {
  absorption: string;
  distribution: string;
  metabolism: string;
  excretion: string;
  toxicity: string;
  bbbPenetration: 'High' | 'Moderate' | 'Low';
  bioavailability: string;
  passPrediction?: {
    activity: string;
    pa: number; // Probability active
    pi: number; // Probability inactive
  }[];
}

export interface DockingResult {
  proteinName: string;
  pdbId: string;
  bindingEnergy: number; // kcal/mol
  rms: number;
  interactions: {
    type: string; // Hydrogen Bond, Hydrophobic, etc.
    residue: string;
    distance: string;
  }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface OptimizedVariant {
  name: string;
  smiles: string;
  changes: string;
  why: string;
  molecularWeight: number;
  logP: number;
  toxicityRisk: string;
}

export interface OptimizationResult {
  summary: string;
  variants: OptimizedVariant[];
  scientificAnalysis: string;
}

export interface RegulatoryAssessment {
  readinessScore: number; // 0-100
  summary: string;
  pathways: {
    fda: string; // e.g., "505(b)(2)"
    ema: string; // e.g., "Centralized Procedure"
  };
  risks: {
    category: string;
    level: 'High' | 'Medium' | 'Low';
    description: string;
  }[];
  gaps: string[];
  requiredStudies: string[];
}

export interface ClinicalTrialPhase {
  phase: string;
  focus: string;
  objective: string;
  population: string;
  sampleSize: string;
  duration: string;
  endpoints: string[];
  successProbability: number;
}

export interface ClinicalSimulationResult {
  indication: string;
  rationale: string;
  phases: ClinicalTrialPhase[];
  overallSuccessProbability: number;
  risks: {
    category: string;
    level: 'High' | 'Medium' | 'Low';
    description: string;
  }[];
  timeline: {
    phase: string;
    durationMonths: number;
  }[];
}

export interface ProteinStructure {
  id: string;
  name: string;
  sequence: string;
  plddtScore: number; // Confidence 0-100
  domains: string[];
  activeSites: string[]; // e.g., "His57, Asp102, Ser195"
  bindingPockets: {
    name: string;
    residues: string;
    druggabilityScore: number; // 0-1
  }[];
  description: string;
  simulatedPdbId?: string; // For visualization purposes
}

export interface RoadmapStage {
  stage: string;
  duration: string; // e.g., "6-12 months"
  cost: string; // e.g., "$2M - $5M"
  riskLevel: 'Low' | 'Medium' | 'High';
  description: string;
  keyMilestones: string[];
}

export interface MarketRoadmap {
  moleculeName: string;
  indication: string;
  totalEstimatedTime: string;
  totalEstimatedCost: string;
  repurposingAdvantage: string; // Explanation of time/cost saved
  stages: RoadmapStage[];
  executiveSummary: string;
}

export interface LabNotebookEntry {
  id: string;
  timestamp: number;
  category: 'DISCOVERY' | 'OPTIMIZATION' | 'DOCKING' | 'REGULATORY' | 'CLINICAL' | 'STRATEGY' | 'RESCUE' | 'POLYPHARMACOLOGY';
  title: string;
  details: string;
  dataSnapshot: any; // Snapshot of the result for reproducibility
}

// --- MoA / Pathway Analysis Types ---
export interface PathwayNode {
  id: string;
  label: string;
  type: 'drug' | 'target' | 'pathway' | 'disease';
}

export interface PathwayLink {
  source: string;
  target: string;
  interaction: 'inhibit' | 'activate' | 'modulate' | 'associated';
}

export interface MoAAnalysisResult {
  alignmentScore: number; // 0-100
  scientificExplanation: string;
  simplifiedExplanation: string;
  nodes: PathwayNode[];
  links: PathwayLink[];
}

// --- Rescue Module Types ---
export interface RescueCandidate {
  indication: string;
  rationale: string;
  mechanismFit: string;
  riskAdjustedScore: number; // 0-100
  clinicalAdvantage: string;
}

export interface RescueAnalysisResult {
  drugName: string;
  originalIndication: string;
  failureReason: 'EFFICACY' | 'TOXICITY' | 'PK/PD' | 'COMMERCIAL' | 'UNKNOWN';
  failureAnalysis: string; // Detailed reason
  rescueFeasibilityScore: number; // 0-100
  candidates: RescueCandidate[];
  scientificJustification: string;
}

// --- Polypharmacology Types ---
export interface TargetInteraction {
  targetName: string;
  geneSymbol: string;
  affinity: string; // e.g., "High", "Moderate", "Low", "Ki = 10nM"
  interactionType: 'Agonist' | 'Antagonist' | 'Inhibitor' | 'Modulator';
  effect: 'Beneficial' | 'Harmful' | 'Neutral';
  mechanism: string;
}

export interface PolypharmacologyResult {
  primaryTargets: TargetInteraction[];
  offTargets: TargetInteraction[];
  benefitRiskScore: number; // 0-100 (Higher is better balance)
  analysis: string;
  safetyAlerts: string[];
  repurposingOpportunities: string[];
}
