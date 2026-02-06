import { useState, useEffect } from "react";
import { Sidebar, type Page } from "./components/Sidebar";
import { DailyPulse } from "./pages/DailyPulse";
import { StudentExchange } from "./pages/StudentExchange";
import { ExplorerGuide } from "./pages/ExplorerGuide";
import { AcademicCockpit } from "./pages/AcademicCockpit";
import Login from "./pages/Login";
import { Search, Bell, Command, Settings, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function App() {
  const [user, setUser] = useState<{ name: string; role: string; email: string } | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>("daily-pulse");
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("nexus_theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('nexus_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("nexus_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("nexus_theme", "light");
    }
  }, [isDarkMode]);

  const handleLogin = (userData: { name: string; role: string; email: string }) => {
    setUser(userData);
    localStorage.setItem('nexus_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('nexus_user');
  };

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const navItems = [
    { id: 'daily-pulse', label: 'Daily Pulse', path: '/pulse' },
    { id: 'student-exchange', label: 'Student Exchange', path: '/exchange' },
    { id: 'explorer-guide', label: 'Explorer Guide', path: '/explorer' },
    { id: 'academic-cockpit', label: 'Academic Cockpit', path: '/academic' },
  ];

  const filteredNav = navItems.filter(item => 
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`flex h-screen w-full font-sans overflow-hidden transition-colors duration-300 ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        isDarkMode={isDarkMode} 
        toggleTheme={toggleTheme} 
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top Navigation Bar */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between px-6 z-20">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search (e.g. 'library', 'market', 'exam')..."
                className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-700 border focus:border-indigo-500 dark:focus:border-indigo-400 rounded-xl outline-none transition-all text-sm dark:text-white"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearch(e.target.value.length > 0);
                }}
                onFocus={() => searchQuery.length > 0 && setShowSearch(true)}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] text-slate-400 font-mono">
                <Command className="w-2.5 h-2.5" /> K
              </div>

              {/* Functional Search Dropdown */}
              <AnimatePresence>
                {showSearch && (
                  <>
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setShowSearch(false)}
                      className="fixed inset-0 z-10" 
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full mt-2 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-20 overflow-hidden"
                    >
                      <div className="p-2">
                        <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Navigation</div>
                        {filteredNav.length > 0 ? filteredNav.map(item => (
                          <button
                            key={item.id}
                            onClick={() => {
                              setCurrentPage(item.id as Page);
                              setSearchQuery('');
                              setShowSearch(false);
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                          >
                            <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                              <Zap size={16} />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-slate-700 dark:text-slate-200">{item.label}</div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400">Jump to {item.path}</div>
                            </div>
                          </button>
                        )) : (
                          <div className="px-3 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            No results found for "{searchQuery}"
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 border-2 border-white dark:border-slate-900 rounded-full" />
            </button>
            <button className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <Settings size={20} />
            </button>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-2" />
            <div className="flex items-center gap-3 pl-2">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{user.name}</span>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider">{user.role}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/20">
                {user.name.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        <main className={`flex-1 overflow-y-auto relative transition-colors duration-300 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50/50'}`}>
          <div className="mx-auto max-w-7xl h-full p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {currentPage === "daily-pulse" && <DailyPulse isDarkMode={isDarkMode} />}
                {currentPage === "student-exchange" && <StudentExchange isDarkMode={isDarkMode} />}
                {currentPage === "explorer-guide" && <ExplorerGuide isDarkMode={isDarkMode} />}
                {currentPage === "academic-cockpit" && <AcademicCockpit isDarkMode={isDarkMode} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </main>
    </div>
  );
}
