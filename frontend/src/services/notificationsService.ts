import api from './api';
import type { Notification } from '@/types';

export async function getNotifications(): Promise<Notification[]> {
    const response = await api.get<Notification[]>('/notifications');
    return response.data;
}

export async function markAsRead(notificationId: string): Promise<Notification> {
    const response = await api.put<Notification>(`/notifications/${notificationId}/read`);
    return response.data;
}

export async function markAllAsRead(): Promise<void> {
    await api.put('/notifications/read-all');
}
