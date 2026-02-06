import { 
  LayoutDashboard, 
  Repeat, 
  Map as MapIcon, 
  GraduationCap, 
  LogOut,
  Moon,
  Sun,
  Zap,
  ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";

export type Page = "daily-pulse" | "student-exchange" | "explorer-guide" | "academic-cockpit";

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  user: { name: string; role: string; email: string };
  onLogout: () => void;
}

export function Sidebar({ currentPage, setCurrentPage, isDarkMode, toggleTheme, user, onLogout }: SidebarProps) {
  const navItems = [
    { id: "daily-pulse", label: "Daily Pulse", icon: LayoutDashboard, color: "text-blue-500" },
    { id: "student-exchange", label: "Exchange", icon: Repeat, color: "text-purple-500" },
    { id: "explorer-guide", label: "Explorer", icon: MapIcon, color: "text-emerald-500" },
    { id: "academic-cockpit", label: "Academic", icon: GraduationCap, color: "text-orange-500" },
  ];

  return (
    <aside className={`
      relative h-screen w-72 flex flex-col transition-all duration-500 ease-in-out
      ${isDarkMode ? 'bg-slate-950 border-white/5' : 'bg-white border-slate-200'}
      border-r shadow-2xl z-50
    `}>
      {/* Brand Header */}
      <div className="p-8">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Zap size={20} fill="currentColor" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full animate-pulse" />
          </div>
          <div>
            <h1 className={`text-xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              Project Nexus
            </h1>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 bg-indigo-500/10 px-1.5 py-0.5 rounded">
              v2.0 Beta
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-2 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id as Page)}
              className={`
                w-full flex items-center justify-between group px-4 py-3.5 rounded-2xl 
                transition-all duration-300 relative overflow-hidden
                ${isActive 
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                  : isDarkMode 
                    ? 'text-slate-400 hover:bg-white/5 hover:text-white' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'}
              `}
            >
              <div className="flex items-center gap-3 z-10">
                <Icon 
                  size={20} 
                  className={`${isActive ? 'text-white' : item.color} group-hover:scale-110 transition-transform duration-300`} 
                />
                <span className="font-semibold text-sm tracking-wide">{item.label}</span>
              </div>
              
              <div className="z-10 flex items-center">
                {isActive ? (
                  <motion.div
                    layoutId="activeCircle"
                    className="w-1.5 h-1.5 rounded-full bg-white"
                  />
                ) : (
                  <ChevronRight size={14} className={`transition-all duration-300 -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100`} />
                )}
              </div>

              {isActive && (
                <motion.div 
                  layoutId="activeTabBg" 
                  className="absolute inset-0 bg-indigo-600 z-0"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className={`p-6 space-y-6 border-t ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
        {/* Theme Toggle */}
        <div className={`
          p-1.5 rounded-2xl flex items-center gap-1
          ${isDarkMode ? 'bg-slate-900' : 'bg-slate-100'}
        `}>
          <button
            onClick={() => isDarkMode && toggleTheme()}
            className={`
              flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all duration-300
              ${!isDarkMode ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-400'}
            `}
          >
            <Sun size={14} /> Light
          </button>
          <button
            onClick={() => !isDarkMode && toggleTheme()}
            className={`
              flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all duration-300
              ${isDarkMode ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-600'}
            `}
          >
            <Moon size={14} /> Dark
          </button>
        </div>
        
        {/* Profile */}
        <div className="flex items-center gap-3 px-2 group cursor-pointer">
          <div className="relative">
            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold ring-2 ring-transparent group-hover:ring-indigo-500 transition-all duration-300">
              {user.name.charAt(0)}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full" />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className={`text-sm font-bold truncate transition-colors duration-300 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{user.name}</p>
            <p className="text-[10px] text-slate-500 font-medium truncate uppercase tracking-tighter">{user.role} Account</p>
          </div>
          <button 
            onClick={onLogout}
            className={`p-2 rounded-lg transition-colors duration-300 ${isDarkMode ? 'text-slate-500 hover:text-white hover:bg-white/5' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'}`}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
