import { useState, useEffect } from "react";
import { 
  Calendar, 
  CheckCircle2, 
  FileText, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  Brain, 
  ChevronRight, 
  Target, 
  BookOpen, 
  Zap,
  RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface StudyPlan {
  id: string;
  subject: string;
  goal: string;
  duration: string;
  tasks: { id: string; text: string; completed: boolean }[];
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  priority: "Low" | "Medium" | "High";
}

export function AcademicCockpit({ isDarkMode }: { isDarkMode?: boolean }) {
  const [activeTab, setActiveTab] = useState("timetable");
  const [isGenerating, setIsGenerating] = useState(false);
  const [plans, setPlans] = useState<StudyPlan[]>(() => {
    const saved = localStorage.getItem("nexus_study_plans");
    return saved ? JSON.parse(saved) : [];
  });

  const [newPlanGoal, setNewPlanGoal] = useState("");
  const [newPlanSubject, setNewPlanSubject] = useState("");

  useEffect(() => {
    localStorage.setItem("nexus_study_plans", JSON.stringify(plans));
  }, [plans]);

  const generateAIPlan = async () => {
    if (!newPlanGoal.trim() || !newPlanSubject.trim()) return;
    
    setIsGenerating(true);
    // Simulate AI thinking time
    await new Promise(resolve => setTimeout(resolve, 3500));

    const aiGeneratedPlan: StudyPlan = {
      id: Date.now().toString(),
      subject: newPlanSubject,
      goal: newPlanGoal,
      duration: "4 Days",
      difficulty: "Intermediate",
      priority: "High",
      tasks: [
        { id: "1", text: `Review fundamental concepts of ${newPlanSubject}`, completed: false },
        { id: "2", text: "Practice 10 core problem sets from previous exams", completed: false },
        { id: "3", text: `Build a summary cheat-sheet for ${newPlanGoal}`, completed: false },
        { id: "4", text: "Take a mock self-assessment test", completed: false }
      ]
    };

    setPlans(prev => [aiGeneratedPlan, ...prev]);
    setIsGenerating(false);
    setNewPlanGoal("");
    setNewPlanSubject("");
    setActiveTab("ai-planner");
  };

  const toggleTask = (planId: string, taskId: string) => {
    setPlans(prev => prev.map(p => {
      if (p.id === planId) {
        return {
          ...p,
          tasks: p.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
        };
      }
      return p;
    }));
  };

  const deletePlan = (id: string) => {
    setPlans(prev => prev.filter(p => p.id !== id));
  };

  const classes = [
    { id: 1, subject: "Data Structures", time: "09:00 AM - 10:30 AM", room: "LT-1", professor: "Dr. Smith" },
    { id: 2, subject: "Computer Networks", time: "11:00 AM - 12:30 PM", room: "LT-3", professor: "Prof. Johnson" },
    { id: 3, subject: "Software Engineering Lab", time: "02:00 PM - 05:00 PM", room: "Lab-4", professor: "Ms. Davis" },
  ];

  const assignments = [
    { id: 1, title: "Graph Theory Problem Set", subject: "Data Structures", due: "Tomorrow, 11:59 PM", status: "pending" },
    { id: 2, title: "Network Topology Setup", subject: "Computer Networks", due: "Friday, 5:00 PM", status: "submitted" },
  ];

  return (
    <div className={`flex min-h-full flex-col gap-8 p-6 md:p-10 transition-colors duration-500 ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded-md bg-orange-500/10 text-orange-500 text-[10px] font-bold uppercase tracking-wider border border-orange-500/20">
              LMS Lite
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-400" />
            <span className="text-xs font-medium text-slate-500">Academic Hub</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">
            Academic <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-600">Cockpit</span>
          </h1>
          <p className={`mt-2 text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Track your grades, schedule, and optimize your study with <span className="text-orange-500">AI Planning</span>.
          </p>
        </motion.div>

        {/* Tab Switcher */}
        <div className={`p-1 rounded-2xl flex items-center gap-1 ${isDarkMode ? 'bg-slate-900 border border-white/5' : 'bg-slate-200/50'}`}>
          {[
            { id: "timetable", label: "Timetable", icon: Calendar },
            { id: "assignments", label: "Assignments", icon: FileText },
            { id: "ai-planner", label: "AI Planner", icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300
                  ${isActive 
                    ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' 
                    : 'text-slate-500 hover:text-orange-500'}
                `}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex-1 overflow-auto">
        {activeTab === "timetable" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                  <Clock size={20} />
                </div>
                <h2 className="text-xl font-bold">Today's Schedule</h2>
              </div>
              <div className={`text-xs font-bold px-3 py-1 rounded-lg ${isDarkMode ? 'bg-white/5 text-slate-400' : 'bg-slate-200 text-slate-600'}`}>
                3 Lectures Total
              </div>
            </div>

            <div className="relative border-l-2 border-orange-500/20 ml-5 space-y-8 pl-10 pb-4">
              {classes.map((cls, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ delay: idx * 0.1 }}
                  key={cls.id} 
                  className="relative group"
                >
                  <div className={`absolute -left-[45px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 bg-white transition-colors duration-300 ${isDarkMode ? 'bg-slate-950 border-orange-500 ring-4 ring-slate-950' : 'border-orange-500 ring-4 ring-slate-50'}`} />
                  <div className={`rounded-3xl border p-6 transition-all duration-300 group-hover:scale-[1.01] group-hover:shadow-xl group-hover:shadow-orange-500/5 ${isDarkMode ? 'border-white/5 bg-slate-900/50 group-hover:bg-slate-900' : 'border-slate-200 bg-white group-hover:bg-white'}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <h3 className="font-bold text-xl mb-1">{cls.subject}</h3>
                        <p className={`text-xs font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{cls.professor}</p>
                      </div>
                      <div className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm ${isDarkMode ? 'bg-orange-500/10 text-orange-400' : 'bg-orange-50 text-orange-600'}`}>
                        <Clock size={16} />
                        {cls.time}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`px-3 py-1 rounded-lg text-xs font-bold ${isDarkMode ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                        Room {cls.room}
                      </div>
                      <div className={`px-3 py-1 rounded-lg text-xs font-bold ${isDarkMode ? 'bg-emerald-500/10 text-emerald-500' : 'bg-emerald-50 text-emerald-600'}`}>
                        In Progress
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "assignments" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {assignments.map((task, idx) => (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }} 
                transition={{ delay: idx * 0.1 }}
                key={task.id} 
                className={`group p-6 rounded-[2.5rem] border transition-all duration-300 hover:shadow-2xl ${isDarkMode ? 'border-white/5 bg-slate-900/50 hover:bg-slate-900' : 'border-slate-200 bg-white hover:bg-white shadow-lg shadow-slate-200/50'}`}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${task.status === 'pending' ? 'bg-orange-500/10 text-orange-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {task.status === 'pending' ? <AlertCircle size={24} /> : <CheckCircle2 size={24} />}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${task.status === 'pending' ? 'bg-orange-500/10 text-orange-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {task.status}
                  </span>
                </div>
                <h3 className="font-bold text-xl mb-1 group-hover:text-orange-500 transition-colors">{task.title}</h3>
                <p className={`text-sm font-medium mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{task.subject}</p>
                
                <div className={`flex items-center justify-between pt-6 border-t ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <Calendar size={14} />
                    {task.due}
                  </div>
                  {task.status === 'pending' && (
                    <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-600/20">
                      Submit <ChevronRight size={14} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {activeTab === "ai-planner" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            {/* AI Input Section */}
            <div className={`p-8 rounded-[2.5rem] border relative overflow-hidden group ${isDarkMode ? 'border-orange-500/20 bg-orange-500/5' : 'border-orange-100 bg-white shadow-xl shadow-orange-500/5'}`}>
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-orange-500/20 transition-all" />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-600/30">
                    <Brain size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">AI Study Planner</h2>
                    <p className={`text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>What's your next academic goal?</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Subject</label>
                    <input 
                      type="text" 
                      placeholder="e.g., Quantum Mechanics" 
                      value={newPlanSubject}
                      onChange={(e) => setNewPlanSubject(e.target.value)}
                      className={`w-full p-4 rounded-2xl border transition-all text-sm font-bold ${isDarkMode ? 'bg-slate-900 border-white/5 focus:border-orange-500 outline-none' : 'bg-slate-50 border-slate-200 focus:border-orange-500 outline-none'}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-2">Specific Goal</label>
                    <input 
                      type="text" 
                      placeholder="e.g., Prep for End-Sem Exam" 
                      value={newPlanGoal}
                      onChange={(e) => setNewPlanGoal(e.target.value)}
                      className={`w-full p-4 rounded-2xl border transition-all text-sm font-bold ${isDarkMode ? 'bg-slate-900 border-white/5 focus:border-orange-500 outline-none' : 'bg-slate-50 border-slate-200 focus:border-orange-500 outline-none'}`}
                    />
                  </div>
                </div>

                <button 
                  onClick={generateAIPlan}
                  disabled={isGenerating || !newPlanGoal || !newPlanSubject}
                  className="mt-6 w-full md:w-auto px-10 py-4 rounded-2xl bg-orange-600 text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-orange-600/30 hover:bg-orange-700 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-3"
                >
                  {isGenerating ? (
                    <><RefreshCw size={20} className="animate-spin" /> Analyzing Syllabi...</>
                  ) : (
                    <><Sparkles size={20} fill="currentColor" /> Generate AI Roadmap</>
                  )}
                </button>
              </div>
            </div>

            {/* Generated Plans Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <AnimatePresence>
                {plans.map((plan) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={plan.id}
                    className={`p-8 rounded-[2.5rem] border relative group ${isDarkMode ? 'border-white/5 bg-slate-900/50' : 'border-slate-200 bg-white shadow-sm'}`}
                  >
                    <div className="flex items-start justify-between mb-8">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                          <Target size={24} />
                        </div>
                        <div>
                          <h3 className="font-bold text-xl">{plan.subject}</h3>
                          <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest">{plan.goal}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border ${isDarkMode ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                          {plan.difficulty}
                        </span>
                        <button onClick={() => deletePlan(plan.id)} className="p-1.5 text-slate-500 hover:text-red-500 transition-colors">
                          <AlertCircle size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4 mb-8">
                      {plan.tasks.map((task) => (
                        <div 
                          key={task.id} 
                          onClick={() => toggleTask(plan.id, task.id)}
                          className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${task.completed ? (isDarkMode ? 'bg-emerald-500/5 opacity-60' : 'bg-emerald-50 opacity-70') : (isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-50 hover:bg-slate-100')}`}
                        >
                          <div className={`shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-400'}`}>
                            {task.completed && <CheckCircle2 size={14} />}
                          </div>
                          <span className={`text-sm font-semibold ${task.completed ? 'line-through text-slate-500' : ''}`}>{task.text}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-inherit">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase">
                          <Clock size={12} /> {plan.duration}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-black text-orange-500 uppercase">
                          <Zap size={12} fill="currentColor" /> {plan.priority} Priority
                        </div>
                      </div>
                      <div className="flex -space-x-2">
                        {[1, 2, 3].map(i => (
                          <div key={i} className={`w-8 h-8 rounded-full border-2 ${isDarkMode ? 'border-slate-900' : 'border-white'} bg-slate-200 flex items-center justify-center`}>
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=Plan${i+plan.id}`} className="w-full h-full rounded-full" alt="Collaborator" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {plans.length === 0 && !isGenerating && (
                <div className="lg:col-span-2 py-20 flex flex-col items-center justify-center text-slate-500 gap-4">
                  <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                    <BookOpen size={40} className="opacity-20" />
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold">No active study roadmaps</p>
                    <p className="text-sm">Enter your subject and goal above to let AI plan your week.</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* AI Processing Overlay (Shared with DailyPulse style for consistency) */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-6"
          >
            <div className="text-center space-y-6 max-w-sm">
              <div className="relative mx-auto w-32 h-32">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                  className="absolute inset-0 border-4 border-orange-500/20 border-t-orange-500 rounded-full"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Brain className="text-orange-500 animate-pulse" size={48} />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight text-white">Synthesizing Roadmap...</h3>
                <p className="text-slate-400 text-sm leading-relaxed font-medium">
                  Nexus AI is cross-referencing campus syllabi, previous exam trends, and your specific goals to build a high-efficiency study plan.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
