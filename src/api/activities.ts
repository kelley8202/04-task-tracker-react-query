import type { Activity, ActivityAction } from '../types';

const ACTIVITIES_KEY = 'task_tracker_activities';

export const getActivities = async (): Promise<Activity[]> => {
    const data = localStorage.getItem(ACTIVITIES_KEY);
    if (!data) return [];
    try {
        return JSON.parse(data) as Activity[];
    } catch {
        return [];
    }
};

export const logActivity = async (action: ActivityAction, taskTitle: string, taskId?: string, details?: string): Promise<Activity> => {
    const activities = await getActivities();

    const newActivity: Activity = {
        id: crypto.randomUUID(),
        taskId,
        taskTitle,
        action,
        details,
        createdAt: new Date().toISOString(),
    };

    const updatedActivities = [newActivity, ...activities].slice(0, 50); // Keep last 50
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(updatedActivities));
    return newActivity;
};

// Clear activities (optional util)
export const clearActivities = () => {
    localStorage.removeItem(ACTIVITIES_KEY);
};
