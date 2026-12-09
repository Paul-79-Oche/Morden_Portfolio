import { useQuery } from '@tanstack/react-query';
import { fetchBootstrap, type BootstrapData } from '../lib/api';

export function useBootstrap() {
  return useQuery<BootstrapData>({
    queryKey: ['bootstrap'],
    queryFn: fetchBootstrap,
    staleTime: 1000 * 60 * 30, // 30 minutes
    refetchOnWindowFocus: false,
  });
}

