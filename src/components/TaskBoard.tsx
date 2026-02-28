import { AnimatePresence } from 'framer-motion';
import { TaskCard } from './TaskCard';
import { useTasks } from '../hooks/useTasks';
import { Loader2 } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import type { TaskStatus } from '../types';

interface TaskBoardProps {
    searchQuery: string;
    viewMode: 'kanban' | 'list';
}

export function TaskBoard({ searchQuery, viewMode }: TaskBoardProps) {
    const { tasks, isLoading, updateTask } = useTasks();

    const filteredTasks = tasks.filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const columns: { id: TaskStatus; title: string; color: string }[] = [
        { id: 'todo', title: 'To Do', color: 'text-slate-500 dark:text-slate-400' },
        { id: 'in_progress', title: 'In Progress', color: 'text-amber-600 dark:text-amber-400' },
        { id: 'done', title: 'Completed', color: 'text-emerald-600 dark:text-emerald-400' }
    ];

    const onDragEnd = (result: DropResult) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index) return;

        const newStatus = destination.droppableId as TaskStatus;
        updateTask({ id: draggableId, status: newStatus });
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-32">
                <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
                <p className="mt-4 text-slate-400 font-medium">Syncing workspace...</p>
            </div>
        );
    }

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className={viewMode === 'kanban' ? "grid grid-cols-1 md:grid-cols-3 gap-6 items-start" : "flex flex-col space-y-6"}>
                {columns.map(column => {
                    const columnTasks = filteredTasks.filter(t => t.status === column.id);

                    return (
                        <div key={column.id} className="flex flex-col h-full">
                            <div className="flex items-center justify-between mb-4 px-1">
                                <h2 className={`text-sm font-bold uppercase tracking-wider ${column.color}`}>
                                    {column.title}
                                </h2>
                                <span className="text-xs font-semibold py-1 px-2.5 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                    {columnTasks.length}
                                </span>
                            </div>

                            <Droppable droppableId={column.id}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={`flex-1 min-h-[100px] p-3 rounded-2xl border transition-colors duration-200 ${snapshot.isDraggingOver
                                            ? 'bg-slate-100/80 border-brand-400 dark:bg-slate-800/50 dark:border-brand-500/50'
                                            : 'bg-white border-slate-200 dark:bg-slate-900/30 dark:border-slate-800/50'
                                            } ${viewMode === 'list' ? 'flex flex-col gap-2' : ''}`}
                                    >
                                        <AnimatePresence mode="popLayout">
                                            {columnTasks.map((task, index) => (
                                                <Draggable key={task.id} draggableId={task.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            className={`mb-3 outline-none ${snapshot.isDragging ? 'z-50' : ''}`}
                                                            style={{ ...provided.draggableProps.style }}
                                                        >
                                                            <TaskCard
                                                                task={task}
                                                                isDragging={snapshot.isDragging}
                                                                viewMode={viewMode}
                                                            />
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}
                                        </AnimatePresence>
                                        {provided.placeholder}
                                        {columnTasks.length === 0 && !snapshot.isDraggingOver && (
                                            <div className="h-24 flex items-center justify-center text-slate-400 dark:text-slate-600 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl m-2">
                                                <span className="text-sm">Drop tasks here</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    );
                })}
            </div>
        </DragDropContext>
    );
}
