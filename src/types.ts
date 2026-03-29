export interface ValidationDimension {
  title: string;
  score: number; // 0-100
  summary: string;
  pros: string[];
  cons: string[];
  verdict: string;
}

export interface Experiment {
  name: string;
  description: string;
  metric: string;
  difficulty: 'Low' | 'Medium' | 'High';
}

export interface PitchDeckSlide {
  title: string;
  content: string;
  keyInsight: string;
}

export interface ValidationReport {
  ideaName: string;
  overallScore: number;
  executiveSummary: string;
  dimensions: ValidationDimension[];
  criticalRisks: string[];
  nextSteps: string[];
  // New Features
  experiments: Experiment[];
  pitchDeck: PitchDeckSlide[];
  benchmark: {
    percentile: number;
    categoryAverage: number;
    category: string;
  };
  indiaSpecificInsights?: string[];
}

export type PersonaMode = 'devil' | 'vc' | 'visionary' | 'standard';
