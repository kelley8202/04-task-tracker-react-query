export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
    id: string;
    title: string;
    description?: string;
    status: TaskStatus;
    priority: TaskPriority;
    createdAt: string;
}

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt'>;
export type UpdateTaskInput = Partial<CreateTaskInput>;

export type ActivityAction = 'created' | 'updated' | 'deleted' | 'status_changed';

export interface Activity {
    id: string;
    taskId?: string;
    taskTitle: string;
    action: ActivityAction;
    details?: string;
    createdAt: string;
}
