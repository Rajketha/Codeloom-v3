"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Terminal, 
  Code2, 
  Zap,
  ChevronRight,
  BookOpen,
  Award,
  CircleDot,
  X,
  Play,
  CheckCircle2,
  Info,
  ChevronLeft,
  Settings,
  Sparkles,
  Search,
  AlertCircle,
  Trophy,
  Moon,
  Sun,
  Flame,
  LayoutGrid
} from "lucide-react";
import curriculumDataSource from "@/data/curriculum.json";
import { useNexus } from "@/context/NexusContext";
import { usePyodide } from "@/hooks/usePyodide";

// --- TYPES & DATA ---
const curriculumData = curriculumDataSource as Record<string, any>;
type ViewState = "intro" | "dashboard" | "topics" | "lesson" | "evaluation";

// --- HELPERS ---
const getRank = (xp: number) => {
  if (xp < 500) return "Protocol Initiate";
  if (xp < 1500) return "Syntax Weaver";
  if (xp < 3000) return "Matrix Guardian";
  return "Learning Oracle";
};

// --- COMPONENTS ---

const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div 
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <motion.div
        className="relative w-32 h-32 mb-8"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="absolute inset-0 bg-azure blur-3xl opacity-20" />
        <Code2 className="w-full h-full text-azure relative z-10" />
      </motion.div>
      <motion.h1 
        className="text-4xl md:text-6xl font-display font-bold tracking-tighter text-white text-center"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        CODELOOM <span className="text-azure">PRIME</span>
      </motion.h1>
      <motion.p
        className="mt-4 text-slate-400 font-mono text-xs uppercase tracking-[0.3em]"
        animate={{ opacity: [0, 1, 0.5] }}
        transition={{ delay: 0.8, duration: 1.5, repeat: Infinity }}
      >
        System Calibration: Stable
      </motion.p>
    </motion.div>
  );
};

export default function Home() {
  const { completedTopics, xp, streak, theme, toggleTheme, completeTopic, addXP } = useNexus();
  
  const [view, setView] = useState<ViewState>("intro");
  const [selectedLang, setSelectedLang] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [evalType, setEvalType] = useState<"practice" | "quiz">("practice");
  const [currentStep, setCurrentStep] = useState(0);
  const [userCode, setUserCode] = useState("");
  const [feedback, setFeedback] = useState<"idle" | "correct" | "error">("idle");
  const [shake, setShake] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  // Search & Modal logic
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [consoleOutput, setConsoleOutput] = useState("");

  const { runCode, isLoading: isPyodideLoading } = usePyodide((out) => setConsoleOutput(prev => prev + out));

  // --- SEARCH INDEXING ---
  const allTopics = useMemo(() => {
    const list: any[] = [];
    Object.entries(curriculumData).forEach(([lang, data]) => {
      data.topics.forEach((t: any) => list.push({ ...t, lang }));
    });
    return list;
  }, []);

  const filteredSearch = useMemo(() => {
    if (!searchQuery) return [];
    return allTopics.filter(t => 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      t.lang.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 8);
  }, [searchQuery, allTopics]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  if (view === "intro") return <SplashScreen onComplete={() => setView("dashboard")} />;

  const languageData = selectedLang ? curriculumData[selectedLang] : null;
  const topics = languageData?.topics || [];
  const evalData = evalType === "practice" ? selectedTopic?.practice : selectedTopic?.quiz;
  const currentTask = evalData?.[currentStep];

  // --- HANDLERS ---
  const handleExecute = async () => {
    setConsoleOutput("> Running script...\n");
    const result = await runCode(userCode);
    
    // Auto-validate logic
    const sanitizedInput = userCode.trim().toLowerCase();
    const sanitizedExpected = currentTask.expected_output.trim().toLowerCase();
    
    // Fix: Use the immediate 'result' from runCode rather than delayed state consoleOutput
    if (sanitizedInput.includes(sanitizedExpected) || result.toLowerCase().includes(sanitizedExpected)) {
      handleSuccess();
    } else {
      handleError();
    }
  };

  const handleSuccess = () => {
    setFeedback("correct");
    addXP(10); // Task XP
    setTimeout(() => {
      if (currentStep < evalData.length - 1) {
        setCurrentStep(currentStep + 1);
        setFeedback("idle");
        setUserCode("");
        setConsoleOutput("");
      } else {
        setIsCompleted(true);
        completeTopic(selectedTopic.title); // Persistent Context Topic Completion
      }
    }, 1500);
  };

  const handleError = () => {
    setFeedback("error");
    setShake(true);
    setTimeout(() => {
      setShake(false);
      setFeedback("idle");
    }, 1000);
  };

  return (
    <main className={`min-h-screen relative overflow-x-hidden transition-all duration-300 ${theme === "light" ? "light bg-white text-slate-900" : "bg-slate-950 text-slate-50"}`}>
      {/* Background Ambience */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-azure/5 blur-[120px] pointer-events-none" />

      {/* Global Header */}
      <nav className="fixed top-0 left-0 right-0 z-40 p-4 flex items-center justify-between glass border-x-0 border-t-0 p-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-azure flex items-center justify-center text-white shadow-lg shadow-azure/20">
            <Code2 size={18} />
          </div>
          <span className="font-display font-black text-sm tracking-tighter uppercase whitespace-nowrap">CodeLoom <span className="text-azure">Prime</span></span>
        </div>

        <div className="flex items-center gap-2">
           <button 
             onClick={() => setSearchOpen(true)}
             className="px-3 md:px-4 h-10 rounded-xl bg-slate-900/10 dark:bg-slate-900/50 border border-current/10 flex items-center gap-3 text-current/60 hover:border-azure transition-all"
           >
             <Search size={16} />
             <span className="hidden md:inline text-[10px] uppercase font-bold tracking-widest">Search Control</span>
             <kbd className="hidden md:flex h-5 items-center gap-1 rounded bg-slate-950/10 px-1.5 font-mono text-[8px] border border-current/10 uppercase">Ctrl+K</kbd>
           </button>
           <button onClick={toggleTheme} className="w-10 h-10 rounded-xl bg-slate-900/10 dark:bg-slate-900/50 border border-current/10 flex items-center justify-center text-current/60 hover:text-azure transition-colors">
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
           </button>
        </div>
      </nav>

      {/* Command Palette */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4 bg-black/60 backdrop-blur-xl"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.95, y: -20 }} animate={{ scale: 1, y: 0 }}
              className="w-full max-w-xl bg-card border border-card-border rounded-[2.5rem] shadow-2xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-card-border flex items-center gap-4">
                <Search className="text-azure" />
                <input 
                  autoFocus
                  placeholder="Recall topic..."
                  className="bg-transparent border-none text-xl outline-none w-full text-foreground placeholder:text-foreground/30"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
                {filteredSearch.map((t, i) => (
                  <button 
                    key={i}
                    onClick={() => {
                        setSelectedLang(t.lang);
                        setSelectedTopic(t);
                        setView("lesson");
                        setSearchOpen(false);
                    }}
                    className="w-full p-4 rounded-2xl hover:bg-current/5 flex items-center justify-between group transition-colors"
                  >
                    <div className="flex items-center gap-4 text-left">
                       <div className="w-10 h-10 rounded-xl bg-slate-900/10 flex items-center justify-center text-azure"><Terminal size={18} /></div>
                       <div>
                          <div className="text-[10px] font-mono text-foreground/40 uppercase tracking-widest">{t.lang} • {t.level}</div>
                          <div className="font-bold text-foreground">{t.title}</div>
                       </div>
                    </div>
                    <ChevronRight size={16} className="text-foreground/20 group-hover:text-azure group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
                {filteredSearch.length === 0 && searchQuery && <div className="p-12 text-center text-foreground/40 font-mono text-xs uppercase tracking-widest">No Node Detected</div>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pt-24 min-h-screen">
        <AnimatePresence mode="wait">
          {/* --- NEXUS PRIME DASHBOARD --- */}
          {view === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-5xl mx-auto p-6 pb-32"
            >
              <header className="mb-12">
                 <h1 className="text-5xl font-display font-black tracking-tighter mb-2">Nexus <span className="text-azure">Prime</span></h1>
                 <p className="text-foreground/50 font-mono text-xs uppercase tracking-widest">Universal Synapse Cluster: Online</p>
              </header>

              {/* Profile Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                <div className="p-6 rounded-[2rem] bg-card border border-card-border flex flex-col items-center shadow-sm">
                  <div className="text-[10px] font-mono text-azure uppercase tracking-widest mb-2">XP CORE</div>
                  <div className="text-3xl font-display font-black text-foreground">{xp}</div>
                </div>
                <div className="p-6 rounded-[2rem] bg-card border border-card-border flex flex-col items-center shadow-sm">
                  <div className="text-[10px] font-mono text-emerald-accent uppercase tracking-widest mb-2">STREAK</div>
                  <div className="text-3xl font-display font-black text-foreground flex items-center gap-2">
                    {streak} <Flame size={24} className="text-amber-accent" />
                  </div>
                </div>
                <div className="p-6 rounded-[2rem] bg-card border border-card-border flex flex-col items-center shadow-sm">
                  <div className="text-[10px] font-mono text-amber-accent uppercase tracking-widest mb-2">NODES</div>
                  <div className="text-3xl font-display font-black text-foreground">{completedTopics.length}</div>
                </div>
                <div className="p-6 rounded-[2rem] bg-emerald-accent/5 border border-emerald-accent/20 flex flex-col items-center justify-center">
                  <div className="text-[10px] font-mono text-emerald-accent uppercase tracking-widest mb-1 italic">CURRICULUM RANK</div>
                  <div className="font-bold text-xs uppercase text-foreground/60">{getRank(xp)}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-8">
                 <LayoutGrid className="text-azure" size={20} />
                 <h2 className="text-2xl font-display font-bold">Universal Learning <span className="text-foreground/40 text-slate-500">Threads</span></h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(curriculumData).map(([lang, data]) => (
                  <motion.button
                    key={lang}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { setSelectedLang(lang); setView("topics"); }}
                    className="group relative flex flex-col items-start p-8 rounded-[2.5rem] bg-card border border-card-border hover:border-azure/40 transition-all overflow-hidden shadow-sm"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                       <Code2 size={120} />
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-current/5 border border-card-border flex items-center justify-center text-azure mb-6 shadow-xl group-hover:bg-azure/10 transition-all">
                      <Terminal size={28} />
                    </div>
                    <h3 className="text-2xl font-bold mb-2 text-foreground">{lang}</h3>
                    <p className="text-foreground/50 text-xs leading-relaxed line-clamp-2">{data.metadata?.intro_text}</p>
                    <div className="mt-6 flex items-center gap-2">
                       <div className="flex -space-x-2">
                          {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-lg bg-card border border-card-border flex items-center justify-center text-[8px] font-bold">L{i}</div>)}
                       </div>
                       <span className="text-[10px] font-mono text-azure uppercase tracking-widest">Level 1 Protocol Available</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* --- TOPIC LIST --- */}
          {view === "topics" && selectedLang && (
            <motion.div
              key="topics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto p-6 pb-24"
            >
              <button onClick={() => setView("dashboard")} className="mb-8 flex items-center gap-2 text-azure text-xs font-bold uppercase tracking-widest group">
                <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Nexus
              </button>
              
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-4xl font-display font-black text-foreground">{selectedLang}</h2>
                  <p className="text-foreground/40 font-mono text-[10px] uppercase tracking-[0.3em]">Synapse Mapping In Progress</p>
                </div>
                <div className="w-16 h-16 rounded-full border-4 border-card-border border-t-azure flex items-center justify-center text-[10px] font-bold">12%</div>
              </div>

              <div className="space-y-3">
                {topics.map((t: any) => {
                  const isDone = completedTopics.includes(t.title);
                  return (
                    <motion.button
                      key={t.id}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => { setSelectedTopic(t); setView("lesson"); }}
                      className={`w-full flex items-center gap-5 p-6 rounded-[2.1rem] border transition-all text-left relative overflow-hidden group ${
                        isDone ? "bg-emerald-accent/5 border-emerald-accent/20" : "bg-card border-card-border hover:border-azure/30 shadow-sm"
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                        isDone ? "bg-emerald-accent text-white" : "bg-current/5 text-foreground/40 group-hover:text-azure"
                      }`}>
                        {isDone ? <CheckCircle2 size={24} /> : <CircleDot size={18} />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                           <span className="text-[10px] font-mono text-foreground/40 uppercase tracking-tighter">{t.level} Node</span>
                           {isDone && <span className="text-[8px] font-bold bg-emerald-accent/10 text-emerald-accent px-1.5 py-0.5 rounded uppercase">Mastered</span>}
                        </div>
                        <div className="font-bold text-lg text-foreground">{t.title}</div>
                      </div>
                      <ChevronRight size={18} className="text-foreground/20" />
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* --- IMMERSIVE LESSON --- */}
          {view === "lesson" && selectedTopic && (
            <motion.div
              key="lesson"
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`fixed inset-0 z-50 flex flex-col ${theme === "light" ? "bg-white text-slate-900" : "bg-slate-950 text-slate-50"}`}
            >
              <header className="p-4 flex items-center justify-between glass border-x-0 border-t-0 p-6">
                <button onClick={() => setView("topics")} className="p-3 bg-current/5 rounded-2xl border border-card-border transition-colors hover:bg-current/10"><X size={24} /></button>
                <div className="text-center">
                  <div className="text-[10px] font-mono text-azure uppercase tracking-widest">{selectedTopic.level} SYNC</div>
                  <div className="font-bold text-lg text-foreground">{selectedTopic.title}</div>
                </div>
                <div className="w-12 h-12" />
              </header>

              <div className="flex-1 overflow-y-auto p-6 pt-12 pb-32">
                <div className="max-w-3xl mx-auto space-y-12">
                   <div className="p-8 rounded-[3rem] bg-azure/5 border border-azure/10 flex gap-6">
                      <div className="w-16 h-16 rounded-3xl bg-azure flex items-center justify-center text-white shadow-2xl shadow-azure/40 shrink-0"><BookOpen size={32} /></div>
                      <div>
                        <h4 className="font-display font-black text-azure uppercase tracking-widest text-xs mb-2">Neural Directive</h4>
                        <p className="text-lg font-bold leading-tight m-0">{selectedTopic.meta?.one_liner}</p>
                      </div>
                   </div>

                   <div className="space-y-8">
                     <section>
                        <h3 className="text-xs font-mono text-foreground/40 uppercase tracking-widest mb-4">Functional Theory</h3>
                        <div className="text-xl text-foreground/80 leading-relaxed whitespace-pre-wrap">{selectedTopic.content}</div>
                     </section>
                   </div>
                </div>
              </div>

              <div className="p-6 pb-12 glass flex gap-4 md:px-24">
                <button 
                  onClick={() => { setEvalType("practice"); setCurrentStep(0); setView("evaluation"); }}
                  className="flex-[2] h-20 rounded-[2.5rem] bg-azure text-white font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-2xl shadow-azure/30 hover:scale-105 transition-transform"
                >
                  Enter Practice <Play className="fill-current" size={18} />
                </button>
                <button 
                  onClick={() => { setEvalType("quiz"); setCurrentStep(0); setView("evaluation"); }}
                  className="flex-1 h-20 rounded-[2.5rem] bg-current/5 border border-card-border text-foreground/50 font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-current/10 transition-colors"
                >
                  Quiz <Zap size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {/* --- EVALUATION ENGINE --- */}
          {view === "evaluation" && selectedTopic && (
            <motion.div
              key="evaluation"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className={`fixed inset-0 z-50 p-6 flex flex-col ${theme === "light" ? "bg-white text-slate-900" : "bg-slate-950 text-slate-50"}`}
            >
              <nav className="mb-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-foreground/30">
                <button onClick={() => setView("lesson")} className="text-azure flex items-center gap-1 font-bold">
                  <ChevronLeft size={16} /> ABORT NODE
                </button>
                <div className="flex flex-col items-center">
                  <span className="text-[8px] mb-1">{evalType} PROTOCOL</span>
                  <div className="w-32 h-1.5 bg-current/5 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-azure"
                      animate={{ width: `${((currentStep + 1) / evalData.length) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="font-bold text-foreground/50">{currentStep + 1} / {evalData.length}</div>
              </nav>

              <AnimatePresence mode="wait">
                {isCompleted ? (
                   <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    className="flex-1 flex flex-col items-center justify-center text-center px-8"
                   >
                     <motion.div 
                        animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }} 
                        transition={{ repeat: Infinity, duration: 4 }}
                        className="w-28 h-28 rounded-[3rem] bg-amber-accent/20 flex items-center justify-center text-amber-accent mb-8 shadow-2xl shadow-amber-accent/20"
                     >
                       <Trophy size={48} />
                     </motion.div>
                     <h2 className="text-5xl font-display font-black mb-4 uppercase tracking-tighter text-foreground">Neural Mastery</h2>
                     <p className="text-foreground/50 mb-12 max-w-sm text-lg">The {selectedTopic.title} protocol is fully assimilated. Synapse strength increased (+100 XP).</p>
                     <button 
                       onClick={() => { addXP(100); setView("dashboard"); setIsCompleted(false); }}
                       className="w-full max-w-sm h-16 rounded-[2rem] bg-emerald-accent text-white font-black tracking-widest flex items-center justify-center gap-2 hover:scale-105 transition-transform"
                     >
                       CONTINUE ASCENT <ChevronRight size={20} />
                     </button>
                   </motion.div>
                ) : (
                  <motion.div 
                    key={currentStep}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="flex-1 flex flex-col"
                  >
                    <div className="mb-8">
                       <div className="text-xs font-mono text-azure mb-3 uppercase tracking-widest flex items-center gap-2">
                          <Zap size={14} /> Directive {currentStep + 1}
                       </div>
                       <p className="text-2xl md:text-3xl font-display font-bold leading-tight text-foreground">
                         {currentTask?.question}
                       </p>
                    </div>

                    <div className="flex-1">
                      {evalType === "quiz" ? (
                        <div className="space-y-3">
                          {currentTask?.options.map((opt: string, i: number) => (
                             <motion.button
                              key={i}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                if (opt === currentTask.answer) handleSuccess();
                                else handleError();
                              }}
                              className={`w-full p-6 text-left rounded-3xl border transition-all flex items-center gap-4 group ${
                                feedback === "correct" && opt === currentTask.answer 
                                  ? "bg-emerald-accent/10 border-emerald-accent text-emerald-accent"
                                  : feedback === "error" && opt !== currentTask.answer
                                  ? "bg-red-500/5 border-red-500/10 text-foreground/30"
                                  : "bg-card border-card-border hover:border-azure/30"
                              }`}
                             >
                                <div className={`w-8 h-8 rounded-xl font-mono flex items-center justify-center text-xs border transition-all ${
                                  feedback === "correct" && opt === currentTask.answer ? "bg-emerald-accent text-white border-emerald-accent" : "bg-current/5 border-card-border"
                                }`}>
                                  {String.fromCharCode(65 + i)}
                                </div>
                                <span className="font-bold flex-1">{opt}</span>
                                {feedback === "correct" && opt === currentTask.answer && <CheckCircle2 size={18} />}
                             </motion.button>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-col h-full gap-4">
                           <div className="p-6 rounded-3xl bg-current/5 border border-card-border font-mono text-emerald-accent relative overflow-hidden group">
                              <div className="absolute top-0 right-0 p-2 text-[8px] bg-slate-900 text-white font-bold uppercase tracking-widest border-l border-b border-card-border">REFERENCE NODE</div>
                              <pre className="text-sm overflow-x-auto m-0 text-emerald-accent"><code>{currentTask?.syntax || selectedTopic?.syntax || selectedTopic.example}</code></pre>
                           </div>
                           <motion.div animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}} className="flex-1 flex flex-col gap-4">
                              <textarea 
                                value={userCode}
                                onChange={(e) => setUserCode(e.target.value)}
                                className={`w-full flex-1 p-6 rounded-[2.5rem] bg-card border focus:outline-none font-mono text-lg transition-all text-foreground ${
                                  feedback === "error" ? "border-red-500/30 text-red-500" : feedback === "correct" ? "border-emerald-accent/50 text-emerald-accent" : "border-card-border focus:border-azure/50 shadow-sm"
                                }`}
                                placeholder="Type script..."
                              />

                              {/* Live Console Output */}
                              <div className="h-32 rounded-3xl bg-black border border-white/10 p-4 font-mono text-[10px] text-slate-400 overflow-y-auto">
                                <div className="text-slate-600 mb-1 flex items-center gap-2">
                                   <Terminal size={10} /> {isPyodideLoading ? 'Initializing Python Core...' : 'NEXUS_TERMINAL_01'}
                                </div>
                                <pre className="whitespace-pre-wrap">{consoleOutput}</pre>
                                {!consoleOutput && <div className="animate-pulse">_</div>}
                              </div>
                           </motion.div>
                        </div>
                      )}
                    </div>

                    <div className="pt-6 pb-12 flex gap-4">
                       {evalType === "practice" && (
                         <>
                            <button 
                              onClick={handleExecute}
                              disabled={isPyodideLoading || !userCode}
                              className={`w-full h-16 rounded-[2rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all disabled:opacity-50 group shadow-lg shadow-azure/10 ${
                                feedback === "correct" ? "bg-emerald-accent text-white" : "bg-foreground text-background hover:opacity-90"
                              }`}
                            >
                              {feedback === "correct" ? "STABILIZED" : "RUN SCRIPT"} <Play size={16} className={`fill-current group-hover:scale-110 transition-transform ${feedback === "correct" ? "hidden" : ""}`} />
                            </button>
                         </>
                       )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
