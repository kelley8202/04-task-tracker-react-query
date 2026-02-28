import { useState, useEffect } from 'react';
import { Plus, Search, Activity, CheckCircle, Clock, LayoutGrid, List, Sun, Moon } from 'lucide-react';
import { TaskBoard } from './components/TaskBoard';
import { CreateTaskModal } from './components/CreateTaskModal';
import { ActivityLog } from './components/ActivityLog';
import { useTasks } from './hooks/useTasks';
import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const { tasks, isLoading } = useTasks();

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  // Apply theme class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return (
    <div className={`min-h-screen selection:bg-brand-500/30 font-sans font-light pb-20 transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Toaster theme={theme} position="bottom-right" />
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">

        {/* Header Section */}
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/20 text-brand-600 dark:text-brand-500 text-sm font-medium">
              <Activity className="w-4 h-4" />
              <span>Workspace Active (v2.0)</span>
            </motion.div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 via-teal-500 to-indigo-600 dark:from-brand-500 dark:via-teal-400 dark:to-indigo-500 bg-clip-text text-transparent">
              Task Tracker
            </h1>
            <p className={`mt-2 max-w-lg ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
              Enterprise-grade task management. Optimized with React Query, Framer Motion, and Hello Pangea DnD.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-full border transition-colors ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-amber-400' : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-500'}`}
              title="Toggle Theme"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={theme} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.2 }}>
                  {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </motion.div>
              </AnimatePresence>
            </button>

            {/* View Switcher */}
            <div className={`flex items-center p-1 rounded-full border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <button
                onClick={() => setViewMode('kanban')}
                className={`p-2 rounded-full transition-colors ${viewMode === 'kanban' ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'}`}
                title="Kanban View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-full transition-colors ${viewMode === 'list' ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'}`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full border rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all ${theme === 'dark'
                  ? 'bg-slate-900 border-slate-800 text-slate-200 placeholder:text-slate-600'
                  : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                  }`}
              />
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-400 text-white font-semibold px-6 py-2 rounded-full transition-all hover:scale-105 active:scale-95 shadow-lg shadow-brand-500/20"
            >
              <Plus className="w-5 h-5" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            {/* Analytics Overview Component */}
            {!isLoading && totalTasks > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
              >
                <div className={`border rounded-2xl p-6 relative overflow-hidden group transition-colors ${theme === 'dark' ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                  <div className="absolute inset-0 bg-gradient-to-br from-brand-50 to-transparent dark:from-brand-500/5 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex items-center justify-between">
                    <p className={`font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Total Tasks</p>
                    <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-brand-50'}`}><Activity className="w-5 h-5 text-brand-600 dark:text-indigo-500" /></div>
                  </div>
                  <p className={`text-3xl font-bold mt-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{totalTasks}</p>
                </div>

                <div className={`border rounded-2xl p-6 relative overflow-hidden group transition-colors ${theme === 'dark' ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-transparent dark:from-amber-500/5 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex items-center justify-between">
                    <p className={`font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>In Progress</p>
                    <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-amber-50'}`}><Clock className="w-5 h-5 text-amber-600 dark:text-amber-500" /></div>
                  </div>
                  <p className="text-3xl font-bold mt-4 text-amber-600 dark:text-amber-500">{inProgressTasks}</p>
                </div>

                <div className={`border rounded-2xl p-6 relative overflow-hidden group flex flex-col justify-between transition-colors ${theme === 'dark' ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent dark:from-emerald-500/5 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex items-center justify-between">
                    <p className={`font-medium ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Completed</p>
                    <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-800' : 'bg-emerald-50'}`}><CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-500" /></div>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-500">{completedTasks}</p>
                    <p className="text-sm text-slate-500 mb-1">{progressPercent}% done</p>
                  </div>
                  <div className={`w-full h-1.5 rounded-full mt-3 overflow-hidden ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className="h-full bg-emerald-500 rounded-full"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Main Content Area */}
            <main>
              <TaskBoard searchQuery={searchQuery} viewMode={viewMode} />
            </main>
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-80 flex-shrink-0">
            <ActivityLog />
          </aside>
        </div>
      </div>

      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
