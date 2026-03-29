import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  ShieldAlert, 
  TrendingUp, 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  XCircle,
  AlertTriangle,
  BarChart3,
  Target,
  Layers,
  Coins,
  Rocket,
  Globe,
  Ghost,
  Briefcase,
  Eye,
  History,
  Layout,
  FlaskConical,
  Building2,
  Share2,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { validateIdea } from './services/gemini';
import { ValidationReport, PersonaMode } from './types';
import { cn } from './lib/utils';

const DimensionIcon = ({ title }: { title: string }) => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('market')) return <BarChart3 className="w-4 h-4" />;
  if (lowerTitle.includes('problem')) return <Target className="w-4 h-4" />;
  if (lowerTitle.includes('competitive') || lowerTitle.includes('moat')) return <ShieldAlert className="w-4 h-4" />;
  if (lowerTitle.includes('business') || lowerTitle.includes('monetization')) return <Coins className="w-4 h-4" />;
  if (lowerTitle.includes('scalability')) return <TrendingUp className="w-4 h-4" />;
  if (lowerTitle.includes('risk')) return <AlertTriangle className="w-4 h-4" />;
  if (lowerTitle.includes('gtm') || lowerTitle.includes('market strategy')) return <Rocket className="w-4 h-4" />;
  return <Layers className="w-4 h-4" />;
};

export default function App() {
  const [idea, setIdea] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // New State
  const [persona, setPersona] = useState<PersonaMode>('standard');
  const [isIndiaSpecific, setIsIndiaSpecific] = useState(false);
  const [vault, setVault] = useState<ValidationReport[]>([]);
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'report' | 'deck' | 'experiments'>('report');

  useEffect(() => {
    const savedVault = localStorage.getItem('idea_vault');
    if (savedVault) {
      setVault(JSON.parse(savedVault));
    }
  }, []);

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const result = await validateIdea(idea, persona, isIndiaSpecific);
      setReport(result);
      const newVault = [result, ...vault].slice(0, 10);
      setVault(newVault);
      localStorage.setItem('idea_vault', JSON.stringify(newVault));
      setActiveTab('report');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setReport(null);
    setIdea('');
    setError(null);
  };

  const personas: { id: PersonaMode; name: string; icon: any; desc: string }[] = [
    { id: 'standard', name: 'Standard', icon: Layers, desc: 'Balanced & Objective' },
    { id: 'devil', name: 'Devil\'s Advocate', icon: Ghost, desc: 'Brutally Skeptical' },
    { id: 'vc', name: 'VC Partner', icon: Briefcase, desc: 'Scale & Moat Focused' },
    { id: 'visionary', name: 'Visionary', icon: Eye, desc: 'Future-First Optimism' },
  ];

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      {/* Header */}
      <header className="border-b border-line p-6 flex justify-between items-center bg-bg sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsVaultOpen(!isVaultOpen)}
            className="p-2 hover:bg-ink hover:text-bg transition-colors border border-line"
          >
            <History className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tighter uppercase leading-none">IdeaValidator.AI</h1>
            <p className="text-[8px] uppercase tracking-widest opacity-50 font-mono">v2.0 // Enterprise Ready</p>
          </div>
        </div>
        
        <div className="flex gap-4 items-center">
          <div className="hidden md:flex gap-6 mr-6">
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-widest opacity-50 font-mono">Accelerators</p>
              <p className="text-xs font-bold flex items-center gap-1"><Building2 className="w-3 h-3 text-accent" /> WHITE_LABEL</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-widest opacity-50 font-mono">Database</p>
              <p className="text-xs font-bold flex items-center gap-1"><Layers className="w-3 h-3 text-accent" /> 12.4K_IDEAS</p>
            </div>
          </div>
          {report && (
            <button 
              onClick={reset}
              className="text-xs font-mono border border-line px-4 py-2 hover:bg-ink hover:text-bg transition-colors bg-bg"
            >
              NEW_ANALYSIS
            </button>
          )}
        </div>
      </header>

      {/* Vault Sidebar */}
      <AnimatePresence>
        {isVaultOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsVaultOpen(false)}
              className="fixed inset-0 bg-ink/20 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-bg border-r border-line z-[70] p-6 flex flex-col"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-lg font-bold uppercase tracking-tighter flex items-center gap-2">
                  <History className="w-5 h-5" /> Idea Vault
                </h3>
                <button onClick={() => setIsVaultOpen(false)}><XCircle className="w-5 h-5" /></button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-4">
                {vault.length === 0 ? (
                  <p className="text-xs font-mono opacity-50 italic">No saved validations yet.</p>
                ) : (
                  vault.map((v, i) => (
                    <button 
                      key={i}
                      onClick={() => { setReport(v); setIsVaultOpen(false); }}
                      className="w-full text-left p-4 border border-line hover:bg-ink hover:text-bg transition-all group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-mono opacity-50">#{vault.length - i}</span>
                        <span className="text-xs font-bold text-accent">{v.overallScore}</span>
                      </div>
                      <h4 className="font-bold uppercase tracking-tight truncate">{v.ideaName}</h4>
                      <p className="text-[10px] opacity-50 truncate">{v.executiveSummary}</p>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          {!report ? (
            <motion.div 
              key="input"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="flex-1 flex flex-col items-center justify-center p-6 max-w-5xl mx-auto w-full"
            >
              <div className="w-full space-y-12">
                <div className="text-center space-y-4">
                  <h2 className="text-5xl sm:text-8xl font-bold tracking-tighter leading-none uppercase">
                    Stress Test <br />
                    <span className="text-accent italic font-serif font-normal lowercase">your</span> Ambition.
                  </h2>
                  <p className="text-lg opacity-60 max-w-2xl mx-auto">
                    The difference between a billion-dollar company and a failed project is rigor. 
                    Choose your evaluator and get a professional-grade validation report in seconds.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left: Options */}
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <p className="text-[10px] font-mono uppercase tracking-widest opacity-50">01. Select Evaluator Mode</p>
                      <div className="grid grid-cols-2 gap-2">
                        {personas.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => setPersona(p.id)}
                            className={cn(
                              "p-4 border text-left transition-all",
                              persona === p.id ? "bg-ink text-bg border-ink" : "border-line hover:border-accent"
                            )}
                          >
                            <p.icon className={cn("w-5 h-5 mb-2", persona === p.id ? "text-accent" : "opacity-50")} />
                            <p className="text-xs font-bold uppercase tracking-tight">{p.name}</p>
                            <p className="text-[9px] opacity-50 leading-tight mt-1">{p.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <p className="text-[10px] font-mono uppercase tracking-widest opacity-50">02. Market Context</p>
                      <button
                        onClick={() => setIsIndiaSpecific(!isIndiaSpecific)}
                        className={cn(
                          "w-full p-4 border flex items-center justify-between transition-all",
                          isIndiaSpecific ? "bg-accent text-ink border-accent" : "border-line hover:border-accent"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Globe className="w-5 h-5" />
                          <div className="text-left">
                            <p className="text-xs font-bold uppercase tracking-tight">India-Specific Layer</p>
                            <p className="text-[9px] opacity-70">UPI, Logistics, Local Regs</p>
                          </div>
                        </div>
                        <div className={cn("w-4 h-4 rounded-full border border-ink/20 flex items-center justify-center", isIndiaSpecific ? "bg-ink" : "bg-transparent")}>
                          {isIndiaSpecific && <CheckCircle2 className="w-3 h-3 text-accent" />}
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Right: Input */}
                  <div className="lg:col-span-2 space-y-4">
                    <p className="text-[10px] font-mono uppercase tracking-widest opacity-50">03. Describe the Idea</p>
                    <form onSubmit={handleValidate} className="space-y-4">
                      <div className="relative group">
                        <textarea
                          value={idea}
                          onChange={(e) => setIdea(e.target.value)}
                          placeholder="What are you building? Be specific about the problem, the solution, and the target user..."
                          className="w-full h-72 p-8 bg-transparent border border-line focus:outline-none focus:ring-1 focus:ring-accent resize-none font-mono text-sm leading-relaxed"
                          disabled={isLoading}
                        />
                        <div className="absolute bottom-6 right-6 flex items-center gap-2 text-[10px] font-mono opacity-30">
                          <span>SYSTEM_STATUS: IDLE</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading || !idea.trim()}
                        className={cn(
                          "w-full py-6 bg-ink text-bg font-bold uppercase tracking-widest flex items-center justify-center gap-3 transition-all text-lg",
                          (isLoading || !idea.trim()) ? "opacity-50 cursor-not-allowed" : "hover:bg-accent hover:text-ink"
                        )}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-6 h-6 animate-spin" />
                            ANALYZING_MARKET_DYNAMICS...
                          </>
                        ) : (
                          <>
                            GENERATE_VALIDATION_REPORT
                            <ArrowRight className="w-6 h-6" />
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </div>

                {error && (
                  <div className="p-4 border border-red-500/50 bg-red-500/10 text-red-500 text-xs font-mono flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    {error}
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="report"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col"
            >
              {/* Report Hero */}
              <div className="p-8 sm:p-16 border-b border-line bg-ink text-bg relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5 pointer-events-none">
                  <div className="grid grid-cols-12 h-full">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className="border-r border-bg h-full" />
                    ))}
                  </div>
                </div>

                <div className="max-w-7xl mx-auto relative z-10">
                  <div className="flex flex-col lg:flex-row justify-between items-start gap-12">
                    <div className="space-y-6 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="px-3 py-1 bg-accent text-ink text-[10px] font-bold font-mono">STRESS_TEST_V2.0</span>
                        <span className="px-3 py-1 border border-bg/20 text-bg text-[10px] font-mono uppercase">{persona}_MODE</span>
                        {isIndiaSpecific && <span className="px-3 py-1 border border-accent/50 text-accent text-[10px] font-mono uppercase">INDIA_CONTEXT</span>}
                      </div>
                      
                      <h2 className="text-5xl sm:text-8xl font-bold tracking-tighter uppercase leading-none">
                        {report.ideaName}
                      </h2>
                      
                      <div className="flex items-center gap-8 py-4 border-y border-bg/10">
                        <div>
                          <p className="text-[10px] font-mono opacity-50 uppercase mb-1">Benchmark</p>
                          <p className="text-xl font-bold tracking-tight">TOP {100 - report.benchmark.percentile}%</p>
                        </div>
                        <div className="w-px h-10 bg-bg/10" />
                        <div>
                          <p className="text-[10px] font-mono opacity-50 uppercase mb-1">Category</p>
                          <p className="text-xl font-bold tracking-tight uppercase">{report.benchmark.category}</p>
                        </div>
                        <div className="w-px h-10 bg-bg/10" />
                        <div>
                          <p className="text-[10px] font-mono opacity-50 uppercase mb-1">Avg Score</p>
                          <p className="text-xl font-bold tracking-tight">{report.benchmark.categoryAverage}</p>
                        </div>
                      </div>

                      <p className="max-w-3xl text-xl opacity-80 leading-relaxed italic font-serif">
                        "{report.executiveSummary}"
                      </p>
                    </div>

                    <div className="flex flex-col items-end lg:w-72">
                      <div className="relative mb-4">
                        <svg className="w-48 h-48 transform -rotate-90">
                          <circle
                            cx="96"
                            cy="96"
                            r="88"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="transparent"
                            className="text-bg/10"
                          />
                          <circle
                            cx="96"
                            cy="96"
                            r="88"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={552}
                            strokeDashoffset={552 - (552 * report.overallScore) / 100}
                            className="text-accent transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-6xl font-bold tracking-tighter">{report.overallScore}</span>
                          <span className="text-[10px] font-mono opacity-50 uppercase tracking-widest">SCORE</span>
                        </div>
                      </div>
                      <div className="w-full flex gap-2">
                        <button className="flex-1 py-3 border border-bg/20 hover:bg-bg hover:text-ink transition-all text-[10px] font-mono uppercase flex items-center justify-center gap-2">
                          <Share2 className="w-3 h-3" /> Share_Report
                        </button>
                        <button className="flex-1 py-3 bg-accent text-ink hover:bg-bg transition-all text-[10px] font-mono font-bold uppercase">
                          DOWNLOAD_PDF
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs Navigation */}
              <div className="border-b border-line bg-bg sticky top-[73px] z-40">
                <div className="max-w-7xl mx-auto flex">
                  {[
                    { id: 'report', name: 'Validation Report', icon: Layout },
                    { id: 'deck', name: 'Pitch Deck Outline', icon: Rocket },
                    { id: 'experiments', name: 'Validation Experiments', icon: FlaskConical },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={cn(
                        "px-8 py-5 text-xs font-bold uppercase tracking-widest flex items-center gap-3 transition-all border-r border-line",
                        activeTab === tab.id ? "bg-ink text-bg" : "hover:bg-ink/5"
                      )}
                    >
                      <tab.icon className="w-4 h-4" />
                      {tab.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div className="flex-1 bg-line">
                <AnimatePresence mode="wait">
                  {activeTab === 'report' && (
                    <motion.div 
                      key="report-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="data-grid"
                    >
                      {report.dimensions.map((dim, idx) => (
                        <div key={idx} className="data-cell group">
                          <div className="flex justify-between items-start mb-6">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-accent">
                                <DimensionIcon title={dim.title} />
                                <span className="col-header">{dim.title}</span>
                              </div>
                              <h3 className="text-xl font-bold tracking-tight uppercase">{dim.title}</h3>
                            </div>
                            <div className="text-2xl font-bold font-mono group-hover:text-accent transition-colors">
                              {dim.score}%
                            </div>
                          </div>
                          
                          <p className="text-sm mb-6 leading-relaxed opacity-80">
                            {dim.summary}
                          </p>

                          <div className="space-y-4">
                            <div className="space-y-2">
                              <p className="text-[10px] font-mono uppercase tracking-widest opacity-50">Strengths</p>
                              <ul className="space-y-1">
                                {dim.pros.map((pro, i) => (
                                  <li key={i} className="text-xs flex items-start gap-2">
                                    <CheckCircle2 className="w-3 h-3 mt-0.5 shrink-0 text-green-500" />
                                    <span>{pro}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="space-y-2">
                              <p className="text-[10px] font-mono uppercase tracking-widest opacity-50">Challenges</p>
                              <ul className="space-y-1">
                                {dim.cons.map((con, i) => (
                                  <li key={i} className="text-xs flex items-start gap-2">
                                    <XCircle className="w-3 h-3 mt-0.5 shrink-0 text-red-500" />
                                    <span>{con}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="mt-8 pt-4 border-t border-line/10">
                            <p className="text-[10px] font-mono uppercase tracking-widest opacity-50 mb-1">Verdict</p>
                            <p className="text-xs italic font-serif">{dim.verdict}</p>
                          </div>
                        </div>
                      ))}

                      {/* India Insights if available */}
                      {isIndiaSpecific && report.indiaSpecificInsights && (
                        <div className="data-cell bg-ink text-bg col-span-full lg:col-span-1">
                          <div className="flex items-center gap-2 mb-6 text-accent">
                            <Globe className="w-5 h-5" />
                            <span className="col-header">India Market Layer</span>
                          </div>
                          <h3 className="text-xl font-bold uppercase tracking-tighter mb-4">Regional Insights</h3>
                          <ul className="space-y-4">
                            {report.indiaSpecificInsights.map((insight, i) => (
                              <li key={i} className="text-sm flex items-start gap-3 border-b border-bg/10 pb-4">
                                <span className="text-accent font-mono">0{i+1}</span>
                                <span className="opacity-80">{insight}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Risks & Next Steps */}
                      <div className="data-cell bg-accent text-ink">
                        <div className="space-y-8">
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <ShieldAlert className="w-5 h-5" />
                              <h3 className="text-xl font-bold uppercase tracking-tighter">Critical Risks</h3>
                            </div>
                            <ul className="space-y-3">
                              {report.criticalRisks.map((risk, i) => (
                                <li key={i} className="text-sm font-bold flex items-start gap-2 border-b border-ink/20 pb-2">
                                  <span className="font-mono opacity-50">0{i+1}</span>
                                  <span>{risk}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <Zap className="w-5 h-5" />
                              <h3 className="text-xl font-bold uppercase tracking-tighter">Next Steps</h3>
                            </div>
                            <ul className="space-y-3">
                              {report.nextSteps.map((step, i) => (
                                <li key={i} className="text-sm flex items-start gap-2 bg-ink/5 p-2 rounded">
                                  <ArrowRight className="w-4 h-4 mt-0.5 shrink-0" />
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'deck' && (
                    <motion.div 
                      key="deck-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-8 sm:p-12 max-w-5xl mx-auto w-full space-y-12 bg-bg min-h-screen"
                    >
                      <div className="space-y-2">
                        <h3 className="text-4xl font-bold uppercase tracking-tighter">Pitch Deck Blueprint</h3>
                        <p className="opacity-60 font-serif italic">A structured 10-slide narrative based on your validation results.</p>
                      </div>

                      <div className="space-y-6">
                        {report.pitchDeck.map((slide, i) => (
                          <div key={i} className="flex gap-8 group">
                            <div className="flex flex-col items-center">
                              <div className="w-10 h-10 bg-ink text-bg flex items-center justify-center font-mono font-bold text-sm">
                                {i + 1}
                              </div>
                              <div className="flex-1 w-px bg-line/20 my-2" />
                            </div>
                            <div className="flex-1 pb-12 border-b border-line/10 group-last:border-0">
                              <h4 className="text-2xl font-bold uppercase tracking-tight mb-2">{slide.title}</h4>
                              <p className="text-lg opacity-80 mb-4 leading-relaxed">{slide.content}</p>
                              <div className="p-4 bg-accent/5 border-l-4 border-accent">
                                <p className="text-[10px] font-mono uppercase tracking-widest opacity-50 mb-1">Key Insight</p>
                                <p className="text-sm font-bold italic">{slide.keyInsight}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'experiments' && (
                    <motion.div 
                      key="experiments-tab"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-8 sm:p-12 max-w-5xl mx-auto w-full space-y-12 bg-bg min-h-screen"
                    >
                      <div className="space-y-2">
                        <h3 className="text-4xl font-bold uppercase tracking-tighter">Validation Experiments</h3>
                        <p className="opacity-60 font-serif italic">Run these lean tests before writing a single line of code.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {report.experiments.map((exp, i) => (
                          <div key={i} className="border border-line p-8 space-y-6 flex flex-col hover:border-accent transition-colors">
                            <div className="flex justify-between items-start">
                              <span className="px-2 py-1 bg-ink text-bg text-[10px] font-mono">EXP_0{i+1}</span>
                              <span className={cn(
                                "px-2 py-1 text-[10px] font-mono font-bold",
                                exp.difficulty === 'Low' ? "text-green-600" : exp.difficulty === 'Medium' ? "text-orange-600" : "text-red-600"
                              )}>
                                {exp.difficulty.toUpperCase()}_EFFORT
                              </span>
                            </div>
                            <div className="flex-1 space-y-4">
                              <h4 className="text-xl font-bold uppercase leading-tight">{exp.name}</h4>
                              <p className="text-sm opacity-70 leading-relaxed">{exp.description}</p>
                            </div>
                            <div className="pt-4 border-t border-line/10">
                              <p className="text-[10px] font-mono uppercase tracking-widest opacity-50 mb-1">Success Metric</p>
                              <p className="text-sm font-bold">{exp.metric}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="p-8 border border-accent bg-accent/5 flex flex-col sm:flex-row items-center gap-8">
                        <div className="flex-1 space-y-2">
                          <h4 className="text-xl font-bold uppercase">Need more depth?</h4>
                          <p className="text-sm opacity-70">Our Accelerator White-Label platform provides 50+ experiment templates and real-time mentor feedback.</p>
                        </div>
                        <button className="px-8 py-4 bg-ink text-bg font-bold uppercase tracking-widest text-sm hover:bg-accent hover:text-ink transition-all">
                          Contact Sales
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer */}
              <footer className="p-12 border-t border-line text-center bg-bg">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-8 opacity-50">
                  <p className="text-[10px] font-mono uppercase tracking-widest">
                    Generated by IdeaValidator.AI Engine v2.0.4 // {new Date().toLocaleDateString()}
                  </p>
                  <div className="flex gap-8">
                    <span className="text-[10px] font-mono uppercase tracking-widest">Privacy Policy</span>
                    <span className="text-[10px] font-mono uppercase tracking-widest">Terms of Service</span>
                    <span className="text-[10px] font-mono uppercase tracking-widest">API Docs</span>
                  </div>
                </div>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
