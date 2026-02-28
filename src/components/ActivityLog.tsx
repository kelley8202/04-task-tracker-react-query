import { useActivities } from '../hooks/useActivities';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity as ActivityIcon, CheckCircle2, CopyPlus, Edit2, Trash2, Clock } from 'lucide-react';

const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
};

const actionIcons = {
    created: <CopyPlus className="w-3.5 h-3.5 text-blue-400" />,
    updated: <Edit2 className="w-3.5 h-3.5 text-amber-400" />,
    deleted: <Trash2 className="w-3.5 h-3.5 text-red-400" />,
    status_changed: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
};

export function ActivityLog() {
    const { activities, isLoading } = useActivities();

    return (
        <div className="bg-white/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl backdrop-blur-sm overflow-hidden flex flex-col h-full max-h-[600px] shadow-sm">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <ActivityIcon className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-200">Activity Log</h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {isLoading ? (
                    <div className="flex items-center justify-center p-4">
                        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : activities.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-4">No recent activity.</p>
                ) : (
                    <AnimatePresence>
                        {activities.map((act) => (
                            <motion.div
                                key={act.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="relative pl-6"
                            >
                                {/* Timeline line */}
                                <div className="absolute left-2.5 top-6 bottom-[-24px] w-px bg-slate-200 dark:bg-slate-800 last:hidden" />

                                {/* Timeline dot/icon */}
                                <div className="absolute left-0 top-1.5 w-5 h-5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center z-10 shadow-sm">
                                    {actionIcons[act.action]}
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                        <span className="text-slate-800 dark:text-slate-100">{act.taskTitle}</span>
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5">{act.details}</p>
                                    <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 dark:text-slate-600 font-medium tracking-wide">
                                        <Clock className="w-3 h-3" />
                                        {formatTime(act.createdAt)}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
}
