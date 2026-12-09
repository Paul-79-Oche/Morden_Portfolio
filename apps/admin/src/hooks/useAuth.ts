import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { AuthSession, ApiResponse } from '@portfolio/types';
import { z } from 'zod';
import { LoginRequestSchema } from '@portfolio/validation';

type LoginData = z.infer<typeof LoginRequestSchema>;

export function useAuth() {
  const queryClient = useQueryClient();

  const { data: session, isLoading } = useQuery({
    queryKey: ['auth', 'session'],
    queryFn: async () => {
      try {
        const { data } = await api.get<ApiResponse<AuthSession>>('/auth/me');
        if (data.success) {
          return data.data;
        }
        return null;
      } catch (error) {
        // Expected if not logged in
        return null;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      const { data } = await api.post<ApiResponse<AuthSession>>('/auth/login', credentials);
      if (!data.success) {
        throw new Error(data.error.message);
      }
      return data.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['auth', 'session'], data);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout');
    },
    onSuccess: () => {
      queryClient.setQueryData(['auth', 'session'], null);
      queryClient.clear();
    },
  });

  return {
    user: session?.user ?? null,
    isLoading,
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
}
