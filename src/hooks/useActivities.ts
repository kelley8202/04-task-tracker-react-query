import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getActivities, logActivity } from '../api/activities';
import type { ActivityAction } from '../types';

export const useActivities = () => {
    const queryClient = useQueryClient();

    const { data: activities = [], isLoading } = useQuery({
        queryKey: ['activities'],
        queryFn: getActivities,
    });

    const addActivityMutation = useMutation({
        mutationFn: ({ action, title, id, details }: { action: ActivityAction, title: string, id?: string, details?: string }) =>
            logActivity(action, title, id, details),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['activities'] });
        },
    });

    return {
        activities,
        isLoading,
        logActivity: addActivityMutation.mutateAsync,
    };
};
