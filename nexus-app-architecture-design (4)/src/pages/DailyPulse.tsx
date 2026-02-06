import { useState, useRef, useEffect } from "react";
import { Clock, UtensilsCrossed, Mail, Upload, Sparkles, Brain, ShieldCheck, Calendar, Bell, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface EmailSummary {
  id: string;
  sender: string;
  subject: string;
  summary: string;
  category: "urgent" | "academic" | "event" | "general";
  deadline?: string;
  time: string;
}

export function DailyPulse({ isDarkMode }: { isDarkMode: boolean }) {
  const [summaries, setSummaries] = useState<EmailSummary[]>(() => {
    const saved = localStorage.getItem("nexus_email_summaries");
    return saved ? JSON.parse(saved) : [
      {
        id: "1",
        sender: "Registrar Office",
        subject: "Examination Schedule",
        summary: "End semester exam schedule for Autumn 2024 is out. Exams start from Nov 20th. Admit cards will be available on the portal from next Monday.",
        category: "urgent",
        deadline: "Nov 20, 2024",
        time: "2h ago",
      },
      {
        id: "2",
        sender: "Prof. Alan Turing",
        subject: "CS301 Assignment Extension",
        summary: "The deadline for Assignment 3 (Neural Networks) has been moved to Friday midnight due to requests from many students.",
        category: "academic",
        deadline: "Friday, 11:59 PM",
        time: "4h ago",
      },
    ];
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem("nexus_email_summaries", JSON.stringify(summaries));
  }, [summaries]);

  const simulateAIProcessing = async (fileName: string) => {
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 3000));

    const mockNewSummary: EmailSummary = {
      id: Date.now().toString(),
      sender: "IIT Ropar Academic Section",
      subject: `Summary from ${fileName}`,
      summary: "AI Analysis: This document contains information about the upcoming 'Nexus 2024' hackathon. It highlights key registration dates, team formation rules, and a list of prize tracks available for computer science majors.",
      category: "event",
      deadline: "Dec 05, 2024",
      time: "Just now",
    };

    setSummaries(prev => [mockNewSummary, ...prev]);
    setIsProcessing(false);
    setShowUploadModal(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      simulateAIProcessing(file.name);
    }
  };

  return (
    <div className={`flex min-h-full flex-col gap-8 p-6 md:p-10 transition-colors duration-500 ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Header Section */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 text-[10px] font-bold uppercase tracking-wider border border-indigo-500/20">
              Dashboard
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-400" />
            <span className="text-xs font-medium text-slate-500">Wednesday, Oct 23</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight">
            Daily <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600">Pulse</span>
          </h1>
          <p className={`mt-2 text-sm font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Welcome back! Here's what's happening at <span className="text-indigo-500">IIT Ropar</span> today.
          </p>
        </motion.div>

        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-indigo-600/20 transition-all"
        >
          <Sparkles size={18} fill="currentColor" />
          Sync AI Pulse
        </motion.button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: AI Summarizer Feed */}
        <section className="lg:col-span-8 space-y-6">
          <div className={`rounded-3xl border ${isDarkMode ? 'border-white/5 bg-slate-900/50' : 'border-slate-200 bg-white'} overflow-hidden shadow-sm backdrop-blur-sm`}>
            <div className={`px-6 py-5 border-b ${isDarkMode ? 'border-white/5' : 'border-slate-100'} flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                  <Mail size={20} />
                </div>
                <h2 className="font-bold text-lg">AI Mail Summaries</h2>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${isDarkMode ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                {summaries.length} Total
              </span>
            </div>

            <div className="divide-y divide-transparent">
              {summaries.map((email, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={email.id} 
                  className={`p-6 hover:bg-indigo-500/[0.02] transition-colors cursor-pointer group`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-inner ${
                      email.category === 'urgent' ? 'bg-red-500/10 text-red-500' : 
                      email.category === 'academic' ? 'bg-blue-500/10 text-blue-500' : 
                      'bg-emerald-500/10 text-emerald-500'
                    }`}>
                      {email.sender[0]}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className={`text-sm font-bold truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{email.sender}</h4>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{email.time}</span>
                      </div>
                      <h3 className="text-sm font-semibold mb-2 line-clamp-1 group-hover:text-indigo-500 transition-colors">
                        {email.subject}
                      </h3>
                      <p className={`text-sm leading-relaxed line-clamp-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {email.summary}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-widest ${
                          email.category === "urgent" ? "bg-red-500/10 text-red-500" : 
                          email.category === "academic" ? "bg-blue-500/10 text-blue-500" : 
                          "bg-emerald-500/10 text-emerald-500"
                        }`}>
                          {email.category}
                        </span>
                        {email.deadline && (
                          <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${isDarkMode ? 'bg-amber-500/10 text-amber-500' : 'bg-amber-50 text-amber-700'}`}>
                            <Calendar size={12} />
                            {email.deadline}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="self-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronRight size={20} className="text-slate-400" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Widgets */}
        <aside className="lg:col-span-4 space-y-8">
          {/* Snapshot Widget */}
          <div className={`p-6 rounded-3xl border ${isDarkMode ? 'border-indigo-500/20 bg-indigo-500/5' : 'border-indigo-100 bg-white shadow-xl shadow-indigo-500/5'} relative overflow-hidden group`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-indigo-500/20 transition-all" />
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Clock size={20} className="text-indigo-500" />
              Your Snapshot
            </h3>
            
            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'} border ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Classes</p>
                <p className="text-2xl font-black text-indigo-500">02</p>
                <p className="text-[10px] text-slate-400 font-medium">Remaining today</p>
              </div>
              <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'} border ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Tasks</p>
                <p className="text-2xl font-black text-purple-500">01</p>
                <p className="text-[10px] text-slate-400 font-medium">Pending items</p>
              </div>
            </div>
            
            <button className={`w-full mt-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
              isDarkMode ? 'bg-white text-indigo-600' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:scale-[1.02]'
            }`}>
              View Full Schedule <ChevronRight size={14} />
            </button>
          </div>

          {/* Mess Menu Widget */}
          <div className={`rounded-3xl border ${isDarkMode ? 'border-white/5 bg-slate-900/50' : 'border-slate-200 bg-white shadow-sm'}`}>
            <div className="px-6 py-5 border-b border-inherit flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                <UtensilsCrossed size={20} />
              </div>
              <h3 className="font-bold">IIT Ropar Mess</h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="relative pl-6 border-l-2 border-indigo-500/20">
                <div className="absolute top-0 left-[-5px] w-2 h-2 rounded-full bg-indigo-500" />
                <h4 className="text-[10px] font-bold uppercase text-indigo-500 tracking-widest mb-1">Lunch (12:30 PM)</h4>
                <p className="text-sm font-semibold mb-1">Paneer Butter Masala</p>
                <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Dal Tadka, Roti, Jeera Rice, Curd</p>
              </div>
              <div className="relative pl-6 border-l-2 border-purple-500/20">
                <div className="absolute top-0 left-[-5px] w-2 h-2 rounded-full bg-purple-500" />
                <h4 className="text-[10px] font-bold uppercase text-purple-500 tracking-widest mb-1">Dinner (07:30 PM)</h4>
                <p className="text-sm font-semibold mb-1">Veg Biryani & Raita</p>
                <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Mixed Curry, Gulab Jamun, Salad</p>
              </div>
            </div>
          </div>

          {/* Notification Quick Access */}
          <div className={`p-5 rounded-3xl ${isDarkMode ? 'bg-slate-900 border border-white/5' : 'bg-slate-100'} flex items-center justify-between`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Bell size={18} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-tighter text-slate-500">Campus Alerts</p>
                <p className="text-sm font-bold">4 New Notifications</p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-black">4</div>
          </div>
        </aside>
      </div>

      {/* AI Processing Overlay */}
      <AnimatePresence>
        {isProcessing && (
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
                  className="absolute inset-0 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Brain className="text-indigo-500 animate-pulse" size={48} />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight text-white">AI Engine Processing...</h3>
                <p className="text-slate-400 text-sm leading-relaxed font-medium">
                  Nexus AI is analyzing your documents, identifying key deadlines, and generating concise summaries for your dashboard.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUploadModal(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`relative w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden ${isDarkMode ? 'bg-slate-900 border border-white/10' : 'bg-white'}`}
            >
              <div className="bg-indigo-600 p-10 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
                <div className="relative z-10 text-center">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-md">
                    <Mail size={32} />
                  </div>
                  <h3 className="text-3xl font-black tracking-tight mb-2">Sync Your Pulse</h3>
                  <p className="text-indigo-100 text-sm font-medium opacity-80">
                    Upload Gmail exports or academic PDFs for high-precision AI summarization.
                  </p>
                </div>
              </div>

              <div className="p-10">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  className="hidden" 
                  accept=".pdf,.json,.txt"
                />
                <motion.div 
                  whileHover={{ scale: 1.01, borderColor: 'rgb(79 70 229)' }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-[2rem] p-12 flex flex-col items-center gap-4 cursor-pointer transition-all group ${
                    isDarkMode ? 'border-slate-800 hover:bg-white/5' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Upload className="text-indigo-600" size={28} />
                  </div>
                  <div className="text-center">
                    <p className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Select Documents</p>
                    <p className="text-xs text-slate-500 mt-1 font-medium tracking-wide">Supports PDF, JSON, and TXT (Max 10MB)</p>
                  </div>
                </motion.div>

                <div className={`mt-8 flex items-center gap-3 p-4 rounded-2xl border ${isDarkMode ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-emerald-50 border-emerald-100'}`}>
                  <div className="shrink-0 w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                    <ShieldCheck size={18} />
                  </div>
                  <p className={`text-[11px] font-semibold leading-relaxed ${isDarkMode ? 'text-emerald-400/80' : 'text-emerald-700/80'}`}>
                    Privacy Guaranteed: AI processing happens securely. Your sensitive data remains encrypted and private.
                  </p>
                </div>

                <button 
                  onClick={() => setShowUploadModal(false)}
                  className={`w-full mt-8 py-3 text-sm font-bold transition-all ${
                    isDarkMode ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Close & Go Back
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
