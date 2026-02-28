import type { Task, CreateTaskInput, UpdateTaskInput } from '../types';

const STORAGE_KEY = 'task_tracker_data';

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Get all tasks
export const getTasks = async (): Promise<Task[]> => {
    await delay(800); // Simulate network latency
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    try {
        return JSON.parse(data) as Task[];
    } catch {
        return [];
    }
};

// Create task
export const createTask = async (input: CreateTaskInput): Promise<Task> => {
    await delay(600);
    const tasks = await getTasks();

    const newTask: Task = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
    };

    const updatedTasks = [newTask, ...tasks];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
    return newTask;
};

// Update task
export const updateTask = async (id: string, input: UpdateTaskInput): Promise<Task> => {
    await delay(500);
    const tasks = await getTasks();
    let updatedTask: Task | null = null;

    const updatedTasks = tasks.map(task => {
        if (task.id === id) {
            updatedTask = { ...task, ...input };
            return updatedTask;
        }
        return task;
    });

    if (!updatedTask) throw new Error('Task not found');

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
    return updatedTask;
};

// Delete task
export const deleteTask = async (id: string): Promise<void> => {
    await delay(500);
    const tasks = await getTasks();
    const updatedTasks = tasks.filter(task => task.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
};

// Mock initial data if empty
export const seedInitialTasks = async (): Promise<void> => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data || JSON.parse(data).length === 0) {
        const defaultTasks: Task[] = [
            {
                id: crypto.randomUUID(),
                title: 'Learn React Query',
                description: 'Understand caching, background fetching, and mutations.',
                status: 'done',
                priority: 'high',
                createdAt: new Date().toISOString()
            },
            {
                id: crypto.randomUUID(),
                title: 'Build Kanban Board',
                description: 'Implement drag and drop or simple status updates.',
                status: 'in_progress',
                priority: 'medium',
                createdAt: new Date().toISOString()
            },
            {
                id: crypto.randomUUID(),
                title: 'Add Framer Motion',
                description: 'Create smooth micro-interactions for adding/removing items.',
                status: 'todo',
                priority: 'low',
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultTasks));
    }
};
