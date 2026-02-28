import type React from 'react';
import { motion } from 'framer-motion';
import { Trash2, GripVertical, CheckCircle2, Circle, Clock } from 'lucide-react';
import type { Task, TaskStatus, TaskPriority } from '../types';
import { cn } from '../lib/utils';
import { useTasks } from '../hooks/useTasks';

interface TaskCardProps {
    task: Task;
    isDragging?: boolean;
    viewMode?: 'kanban' | 'list';
}

const statusColors: Record<TaskStatus, { bg: string, border: string, icon: React.ReactNode }> = {
    todo: {
        bg: 'bg-white hover:bg-slate-50 dark:bg-slate-900/50 dark:hover:bg-slate-800/80',
        border: 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-600',
        icon: <Circle className="w-5 h-5" />
    },
    in_progress: {
        bg: 'bg-amber-50/50 hover:bg-amber-100/50 dark:bg-amber-950/20 dark:hover:bg-amber-950/40',
        border: 'border-amber-200 hover:border-amber-300 dark:border-amber-500/30 dark:hover:border-amber-500/60',
        icon: <Clock className="w-5 h-5 text-amber-500 dark:text-amber-400" />
    },
    done: {
        bg: 'bg-emerald-50/50 hover:bg-emerald-100/50 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40',
        border: 'border-emerald-200 hover:border-emerald-300 dark:border-emerald-500/30 dark:hover:border-emerald-500/60',
        icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
    },
};

const priorityConfig: Record<TaskPriority, { color: string, label: string }> = {
    high: { color: 'bg-rose-100 text-rose-600 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20', label: 'High' },
    medium: { color: 'bg-amber-100 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20', label: 'Medium' },
    low: { color: 'bg-blue-100 text-blue-600 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20', label: 'Low' },
};

export function TaskCard({ task, isDragging, viewMode = 'kanban' }: TaskCardProps) {
    const { updateTask, deleteTask, isDeleting, isUpdating } = useTasks();

    const toggleStatus = (e: React.MouseEvent) => {
        e.stopPropagation();
        // Cycle status: todo -> in_progress -> done -> todo
        const nextMap: Record<TaskStatus, TaskStatus> = {
            todo: 'in_progress',
            in_progress: 'done',
            done: 'todo'
        };
        updateTask({ id: task.id, status: nextMap[task.status] });
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        deleteTask(task.id);
    };

    const styleConfig = statusColors[task.status];

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
            className={cn(
                'group relative p-4 rounded-xl border shadow-sm transition-all cursor-grab active:cursor-grabbing',
                styleConfig.bg,
                styleConfig.border,
                isDragging && 'shadow-xl shadow-brand-500/10 dark:shadow-brand-500/20 scale-105 border-brand-400 bg-white dark:border-brand-500/50 dark:bg-slate-800 z-50 rotate-1',
                (isDeleting || isUpdating) && 'opacity-50 pointer-events-none'
            )}
        >
            <div className={cn("flex gap-3", viewMode === 'list' ? 'items-center' : 'items-start')}>
                <button
                    onClick={toggleStatus}
                    className="flex-shrink-0 text-slate-400 hover:text-brand-400 transition-colors"
                    title="Click to cycle status"
                >
                    {styleConfig.icon}
                </button>

                <div className={cn("flex-1 min-w-0", viewMode === 'list' && 'flex items-center gap-4')}>
                    <div className={cn(viewMode === 'list' && 'flex-1 min-w-[200px]')}>
                        <div className="flex items-center gap-2">
                            <h3 className={cn(
                                'text-sm font-semibold transition-colors truncate',
                                task.status === 'done' ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-200'
                            )}>
                                {task.title}
                            </h3>
                            {task.priority && (
                                <span className={cn(
                                    "text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider border",
                                    priorityConfig[task.priority].color
                                )}>
                                    {priorityConfig[task.priority].label}
                                </span>
                            )}
                        </div>
                        {task.description && viewMode === 'kanban' && (
                            <p className={cn(
                                "mt-1.5 text-xs line-clamp-2",
                                task.status === 'done' ? 'text-slate-400 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'
                            )}>
                                {task.description}
                            </p>
                        )}
                    </div>

                    {viewMode === 'list' && task.description && (
                        <p className={cn(
                            "flex-1 text-xs truncate hidden sm:block",
                            task.status === 'done' ? 'text-slate-400 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'
                        )}>
                            {task.description}
                        </p>
                    )}

                    <div className={cn(
                        "text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest whitespace-nowrap",
                        viewMode === 'kanban' ? "mt-3 flex items-center justify-between" : "hidden sm:block"
                    )}>
                        <span>{new Date(task.createdAt).toLocaleDateString()}</span>
                        {viewMode === 'kanban' && (
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity">
                                Drag to move
                            </span>
                        )}
                    </div>
                </div>

                <div className={cn(
                    "flex items-center gap-1 transition-opacity",
                    viewMode === 'kanban' ? "flex-col sm:opacity-0 sm:group-hover:opacity-100 opacity-100" : "flex-row opacity-100 sm:opacity-50 sm:group-hover:opacity-100"
                )}>
                    <div className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-brand-500 dark:hover:text-brand-400 cursor-grab active:cursor-grabbing transition-colors">
                        <GripVertical className="w-4 h-4" />
                    </div>
                    <button
                        onClick={handleDelete}
                        className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 rounded-md transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
