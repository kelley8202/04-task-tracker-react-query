import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTasks, createTask, updateTask, deleteTask, seedInitialTasks } from '../api/tasks';
import { logActivity } from '../api/activities';
import type { CreateTaskInput, UpdateTaskInput } from '../types';
import { toast } from 'sonner';

export const useTasks = () => {
    const queryClient = useQueryClient();

    const { data: tasks = [], isLoading, isError, error } = useQuery({
        queryKey: ['tasks'],
        queryFn: async () => {
            await seedInitialTasks();
            return getTasks();
        },
    });

    const createMutation = useMutation({
        mutationFn: (newTask: CreateTaskInput) => createTask(newTask),
        onSuccess: async (data) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            await logActivity('created', data.title, data.id, 'Task was created');
            queryClient.invalidateQueries({ queryKey: ['activities'] });
            toast.success('Task created successfully!', {
                description: data.title
            });
        },
        onError: () => toast.error('Failed to create task')
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, ...input }: UpdateTaskInput & { id: string }) => updateTask(id, input),
        onSuccess: async (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });

            let actionText = 'Task was updated';
            let actionType: 'updated' | 'status_changed' = 'updated';

            if (variables.status && variables.status !== data.status) {
                actionType = 'status_changed';
                actionText = `Status changed to ${variables.status}`;
            }

            await logActivity(actionType, data.title, data.id, actionText);
            queryClient.invalidateQueries({ queryKey: ['activities'] });

            if (data.status === 'done' && variables.status === 'done') {
                toast.success('Task completed! Great job 🎉', {
                    description: data.title
                });
            } else {
                toast.success('Task updated', {
                    description: data.title
                });
            }
        },
        onError: () => toast.error('Failed to update task')
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const task = tasks.find(t => t.id === id);
            await deleteTask(id);
            return task;
        },
        onSuccess: async (deletedTask) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            if (deletedTask) {
                await logActivity('deleted', deletedTask.title, deletedTask.id, 'Task was permanently deleted');
                queryClient.invalidateQueries({ queryKey: ['activities'] });
            }
            toast.success('Task deleted permanently');
        },
        onError: () => toast.error('Failed to delete task')
    });

    return {
        tasks,
        isLoading,
        isError,
        error,
        createTask: createMutation.mutateAsync,
        updateTask: updateMutation.mutateAsync,
        deleteTask: deleteMutation.mutateAsync,
        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
    };
};
