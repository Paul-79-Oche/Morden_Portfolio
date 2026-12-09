import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { ApiResponse } from '@portfolio/types';

export function useContentList<T>(resource: string, params?: Record<string, string | undefined>) {
  return useQuery({
    queryKey: [resource, params],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<T[]>>(`/${resource}`, { params });
      if (!data.success) {
        throw new Error(data.error.message);
      }
      return data.data;
    },
    staleTime: 60 * 1000,
  });
}

export function useContentItem<T>(resource: string, id: string | null) {
  return useQuery({
    queryKey: [resource, id],
    queryFn: async () => {
      if (!id) return null;
      const { data } = await api.get<ApiResponse<T>>(`/${resource}/${id}`);
      if (!data.success) {
        throw new Error(data.error.message);
      }
      return data.data;
    },
    enabled: Boolean(id),
  });
}

export function useContentMutations<T, CreateInput, UpdateInput>(resource: string) {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (payload: CreateInput) => {
      const { data } = await api.post<ApiResponse<T>>(`/${resource}`, payload);
      if (!data.success) {
        throw new Error(data.error.message);
      }
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [resource] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateInput }) => {
      const { data } = await api.put<ApiResponse<T>>(`/${resource}/${id}`, payload);
      if (!data.success) {
        throw new Error(data.error.message);
      }
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [resource] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<ApiResponse<T>>(`/${resource}/${id}`);
      if (!data.success) {
        throw new Error(data.error.message);
      }
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [resource] });
    },
  });

  return {
    create: createMutation.mutateAsync,
    update: updateMutation.mutateAsync,
    remove: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

