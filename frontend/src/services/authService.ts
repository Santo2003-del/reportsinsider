import api from './api';
import type { User, UserRole } from '@/types';

export interface LoginResponse {
    token: string;
    user: User;
}

export async function login(
    email: string,
    password: string,
    _role: UserRole  // kept for API compat with existing hook signature
): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/auth/login', { email, password });
    return response.data;
}

export async function getMe(): Promise<User> {
    const response = await api.get<User>('/auth/me');
    return response.data;
}
