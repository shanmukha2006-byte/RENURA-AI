
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION_CHEMIST, SYSTEM_INSTRUCTION_OPTIMIZER, SYSTEM_INSTRUCTION_PAPER_WRITER, SYSTEM_INSTRUCTION_LAB_NOTEBOOK, SYSTEM_INSTRUCTION_REGULATORY, SYSTEM_INSTRUCTION_CLINICAL, SYSTEM_INSTRUCTION_STRUCTURAL_BIOLOGIST, SYSTEM_INSTRUCTION_STRATEGIST, SYSTEM_INSTRUCTION_MANUSCRIPT_INTEGRATOR, SYSTEM_INSTRUCTION_MOA_ANALYST, SYSTEM_INSTRUCTION_FAILURE_ANALYST, SYSTEM_INSTRUCTION_POLYPHARMACOLOGIST } from '../constants';
import { MoleculeData, AdmetData, RepurposingResult, DockingResult, OptimizationResult, RegulatoryAssessment, ClinicalSimulationResult, ProteinStructure, MarketRoadmap, LabNotebookEntry, MoAAnalysisResult, RescueAnalysisResult, PolypharmacologyResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeMolecule = async (smiles: string): Promise<Partial<MoleculeData> & { admet: AdmetData }> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `Analyze this molecule SMILES: "${smiles}". 
    Provide estimated molecular properties, detailed ADMET analysis, and PASS (Biological Activity) predictions.
    Return JSON format.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_CHEMIST,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            molecularWeight: { type: Type.NUMBER },
            logP: { type: Type.NUMBER },
            tpsa: { type: Type.NUMBER },
            description: { type: Type.STRING },
            safetyScore: { type: Type.NUMBER },
            admet: {
              type: Type.OBJECT,
              properties: {
                absorption: { type: Type.STRING },
                distribution: { type: Type.STRING },
                metabolism: { type: Type.STRING },
                excretion: { type: Type.STRING },
                toxicity: { type: Type.STRING },
                bioavailability: { type: Type.STRING },
                bbbPenetration: { type: Type.STRING, enum: ['High', 'Moderate', 'Low'] },
                passPrediction: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      activity: { type: Type.STRING },
                      pa: { type: Type.NUMBER },
                      pi: { type: Type.NUMBER }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text);

  } catch (error) {
    console.error("Analysis Failed", error);
    throw error;
  }
};

export const suggestRepurposing = async (moleculeName: string, smiles: string): Promise<RepurposingResult[]> => {
  try {
    const model = 'gemini-3-pro-preview'; 
    const prompt = `Suggest advanced drug repurposing opportunities for ${moleculeName} (SMILES: ${smiles}). 
    Analyze target proteins, disease pathways, and similar scaffolds. Rank by confidence. Return top 3.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_CHEMIST,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              indication: { type: Type.STRING },
              mechanism: { type: Type.STRING },
              confidenceScore: { type: Type.NUMBER },
              evidence: { type: Type.STRING },
              approvedDrugs: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);

  } catch (error) {
    console.error("Repurposing Failed", error);
    return [];
  }
};

export const runDockingSimulation = async (smiles: string, pdbId: string): Promise<DockingResult> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `Simulate molecular docking for ligand SMILES "${smiles}" against Protein PDB ID "${pdbId}".
    Estimate binding affinity, RMSD, and key interactions based on chemical structure compatibility.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_CHEMIST,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            proteinName: { type: Type.STRING },
            pdbId: { type: Type.STRING },
            bindingEnergy: { type: Type.NUMBER },
            rms: { type: Type.NUMBER },
            interactions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  residue: { type: Type.STRING },
                  distance: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });
     const text = response.text;
     return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error("Docking failed", error);
    throw error;
  }
};

export const optimizeMolecule = async (smiles: string): Promise<OptimizationResult | null> => {
    try {
        const model = 'gemini-3-pro-preview';
        const prompt = `Optimize this molecule: ${smiles}. Focus on reducing toxicity and improving oral bioavailability.`;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_OPTIMIZER,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        summary: { type: Type.STRING },
                        scientificAnalysis: { type: Type.STRING },
                        variants: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    smiles: { type: Type.STRING },
                                    changes: { type: Type.STRING },
                                    why: { type: Type.STRING },
                                    molecularWeight: { type: Type.NUMBER },
                                    logP: { type: Type.NUMBER },
                                    toxicityRisk: { type: Type.STRING }
                                }
                            }
                        }
                    }
                }
            }
        });
        return response.text ? JSON.parse(response.text) : null;
    } catch (e) {
        console.error("Optimization failed", e);
        return null;
    }
}

export const assessRegulatoryReadiness = async (data: any): Promise<RegulatoryAssessment | null> => {
  try {
    const model = 'gemini-3-pro-preview';
    const prompt = `Conduct a regulatory readiness assessment (FDA/EMA) for the following drug candidate data:
    ${JSON.stringify(data)}
    
    Determine the IND/CTA readiness score, pathway strategies, and identify all safety risks and data gaps.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_REGULATORY,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            readinessScore: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            pathways: {
              type: Type.OBJECT,
              properties: {
                fda: { type: Type.STRING },
                ema: { type: Type.STRING }
              }
            },
            risks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  level: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                  description: { type: Type.STRING }
                }
              }
            },
            gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            requiredStudies: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    return response.text ? JSON.parse(response.text) : null;
  } catch (e) {
    console.error("Regulatory Assessment Failed", e);
    return null;
  }
};

export const runClinicalTrialSimulation = async (data: any): Promise<ClinicalSimulationResult | null> => {
  try {
    const model = 'gemini-3-pro-preview';
    const prompt = `Design and simulate a clinical trial development plan for the following drug candidate:
    ${JSON.stringify(data)}
    
    Provide details for Phase I, II, and III, including sample sizes, endpoints, and predicted success probabilities.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_CLINICAL,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            indication: { type: Type.STRING },
            rationale: { type: Type.STRING },
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  objective: { type: Type.STRING },
                  population: { type: Type.STRING },
                  sampleSize: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  endpoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                  successProbability: { type: Type.NUMBER }
                }
              }
            },
            overallSuccessProbability: { type: Type.NUMBER },
            risks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  level: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                  description: { type: Type.STRING }
                }
              }
            },
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING },
                  durationMonths: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    return response.text ? JSON.parse(response.text) : null;
  } catch (e) {
    console.error("Clinical Simulation Failed", e);
    return null;
  }
};

export const predictProteinStructure = async (name: string, sequence: string): Promise<ProteinStructure | null> => {
  try {
    const model = 'gemini-3-pro-preview';
    const prompt = `Predict the 3D structure and key features for the protein: ${name}.
    Sequence: ${sequence}
    
    Analyze domains, active sites, and binding pockets suitable for drug discovery.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_STRUCTURAL_BIOLOGIST,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            plddtScore: { type: Type.NUMBER },
            domains: { type: Type.ARRAY, items: { type: Type.STRING } },
            activeSites: { type: Type.ARRAY, items: { type: Type.STRING } },
            bindingPockets: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  residues: { type: Type.STRING },
                  druggabilityScore: { type: Type.NUMBER }
                }
              }
            },
            description: { type: Type.STRING },
            simulatedPdbId: { type: Type.STRING }
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return {
        id: `prot-${Date.now()}`,
        sequence,
        ...data
      };
    }
    return null;
  } catch (e) {
    console.error("Protein Prediction Failed", e);
    return null;
  }
};

export const generateMarketRoadmap = async (data: any): Promise<MarketRoadmap | null> => {
  try {
    const model = 'gemini-3-pro-preview';
    const prompt = `Generate a Molecule-to-Market strategic roadmap for:
    ${JSON.stringify(data)}
    
    Focus on the commercial and development timeline, highlighting repurposing efficiencies.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_STRATEGIST,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            moleculeName: { type: Type.STRING },
            indication: { type: Type.STRING },
            totalEstimatedTime: { type: Type.STRING },
            totalEstimatedCost: { type: Type.STRING },
            repurposingAdvantage: { type: Type.STRING },
            stages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stage: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  cost: { type: Type.STRING },
                  riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
                  description: { type: Type.STRING },
                  keyMilestones: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            },
            executiveSummary: { type: Type.STRING }
          }
        }
      }
    });

    return response.text ? JSON.parse(response.text) : null;
  } catch (e) {
    console.error("Roadmap generation failed", e);
    return null;
  }
};

export const analyzeMoAAlignment = async (drugName: string, indication: string, mechanism: string): Promise<MoAAnalysisResult | null> => {
  try {
    const model = 'gemini-3-pro-preview';
    const prompt = `Analyze the Mechanism-of-Action (MoA) alignment for:
    Drug: ${drugName}
    Indication: ${indication}
    Proposed Mechanism: ${mechanism}
    
    Calculate alignment score, explain the systems pharmacology, and generate nodes/links for a pathway visualization graph.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_MOA_ANALYST,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            alignmentScore: { type: Type.NUMBER },
            scientificExplanation: { type: Type.STRING },
            simplifiedExplanation: { type: Type.STRING },
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ['drug', 'target', 'pathway', 'disease'] }
                }
              }
            },
            links: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  source: { type: Type.STRING },
                  target: { type: Type.STRING },
                  interaction: { type: Type.STRING, enum: ['inhibit', 'activate', 'modulate', 'associated'] }
                }
              }
            }
          }
        }
      }
    });

    return response.text ? JSON.parse(response.text) : null;
  } catch (e) {
    console.error("MoA Analysis Failed", e);
    return null;
  }
};

export const analyzeFailedDrugRescue = async (drugName: string, smiles: string): Promise<RescueAnalysisResult | null> => {
    try {
        const model = 'gemini-3-pro-preview';
        const prompt = `Perform a failure analysis and rescue operation for:
        Drug: ${drugName}
        SMILES: ${smiles}
        
        Analyze why it likely failed in past clinical trials (inference allowed) and propose new rescue indications.`;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_FAILURE_ANALYST,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        drugName: { type: Type.STRING },
                        originalIndication: { type: Type.STRING },
                        failureReason: { type: Type.STRING, enum: ['EFFICACY', 'TOXICITY', 'PK/PD', 'COMMERCIAL', 'UNKNOWN'] },
                        failureAnalysis: { type: Type.STRING },
                        rescueFeasibilityScore: { type: Type.NUMBER },
                        candidates: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    indication: { type: Type.STRING },
                                    rationale: { type: Type.STRING },
                                    mechanismFit: { type: Type.STRING },
                                    riskAdjustedScore: { type: Type.NUMBER },
                                    clinicalAdvantage: { type: Type.STRING }
                                }
                            }
                        },
                        scientificJustification: { type: Type.STRING }
                    }
                }
            }
        });
        return response.text ? JSON.parse(response.text) : null;
    } catch (e) {
        console.error("Rescue Analysis Failed", e);
        return null;
    }
}

export const analyzePolypharmacology = async (drugName: string, smiles: string): Promise<PolypharmacologyResult | null> => {
    try {
        const model = 'gemini-3-pro-preview';
        const prompt = `Perform a Polypharmacology analysis for:
        Drug: ${drugName}
        SMILES: ${smiles}
        
        Identify targets (primary & off-target), assess benefit/risk balance, and determine if promiscuity helps repurposing.`;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_POLYPHARMACOLOGIST,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        primaryTargets: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    targetName: { type: Type.STRING },
                                    geneSymbol: { type: Type.STRING },
                                    affinity: { type: Type.STRING },
                                    interactionType: { type: Type.STRING },
                                    effect: { type: Type.STRING, enum: ['Beneficial', 'Harmful', 'Neutral'] },
                                    mechanism: { type: Type.STRING }
                                }
                            }
                        },
                        offTargets: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    targetName: { type: Type.STRING },
                                    geneSymbol: { type: Type.STRING },
                                    affinity: { type: Type.STRING },
                                    interactionType: { type: Type.STRING },
                                    effect: { type: Type.STRING, enum: ['Beneficial', 'Harmful', 'Neutral'] },
                                    mechanism: { type: Type.STRING }
                                }
                            }
                        },
                        benefitRiskScore: { type: Type.NUMBER },
                        analysis: { type: Type.STRING },
                        safetyAlerts: { type: Type.ARRAY, items: { type: Type.STRING } },
                        repurposingOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } }
                    }
                }
            }
        });
        return response.text ? JSON.parse(response.text) : null;
    } catch (e) {
        console.error("Polypharmacology Analysis Failed", e);
        return null;
    }
}

export const chatWithChemist = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
    const model = 'gemini-2.5-flash';
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const chat = ai.chats.create({
        model,
        config: { systemInstruction: SYSTEM_INSTRUCTION_CHEMIST },
        history
    });

    const result = await chat.sendMessage({ message });
    return result.text;
};

export const generateIntegratedManuscript = async (notebook: LabNotebookEntry[]): Promise<string> => {
  try {
    const model = 'gemini-3-pro-preview';
    const prompt = `Convert the following Laboratory Notebook entries into a cohesive, publication-ready scientific manuscript.
    
    Notebook Data:
    ${JSON.stringify(notebook, null, 2)}`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_MANUSCRIPT_INTEGRATOR,
      }
    });
    return response.text || "Manuscript generation failed.";
  } catch (e) {
    console.error("Manuscript generation failed", e);
    return "Error generating manuscript from notebook data.";
  }
};

export const generateScientificReport = async (data: any): Promise<string> => {
    try {
        const model = 'gemini-2.5-flash';
        const prompt = `Generate a comprehensive, publication-ready scientific report.
        Include sections: Abstract, Molecular Profile, ADMET & PASS Analysis, Docking Simulation Results, and Repurposing Hypotheses.
        Data: ${JSON.stringify(data)}.
        Format as plain text with Markdown headers.`;
        
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_CHEMIST
            }
        });
        return response.text || "Report generation failed.";
    } catch (e) {
        return "Error generating report.";
    }
}

export const generateFullResearchPaper = async (data: any): Promise<string> => {
    try {
        const model = 'gemini-3-pro-preview'; // Using Pro for long-context generation
        const prompt = `Generate a FULL SCIENTIFIC RESEARCH PAPER based on the following data:
        ${JSON.stringify(data, null, 2)}`;
        
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_PAPER_WRITER,
            }
        });
        return response.text || "Paper generation failed.";
    } catch (e) {
        console.error("Paper generation failed", e);
        return "Error generating research paper. Please check data inputs.";
    }
}

export const generateLabNotebook = async (data: any): Promise<string> => {
    try {
        const model = 'gemini-3-pro-preview';
        const prompt = `Create a chronological Lab Notebook entry for the following session data:
        ${JSON.stringify(data, null, 2)}`;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION_LAB_NOTEBOOK,
            }
        });
        return response.text || "Notebook generation failed.";
    } catch (e) {
        console.error("Notebook generation failed", e);
        return "Error generating notebook entry.";
    }
}
