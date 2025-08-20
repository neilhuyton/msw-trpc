// src/hooks/useWeightList.ts
import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';

export function useWeightList() {
  const { isLoggedIn } = useAuthStore();
  const navigate = useNavigate();
  const {
    data: weights,
    isLoading,
    isError,
    error,
  } = trpc.weight.getWeights.useQuery();
  const utils = trpc.useUtils();
  const deleteMutation = trpc.weight.delete.useMutation({
    onSuccess: () => {
      console.log('Delete mutation successful');
      utils.weight.getWeights.invalidate();
    },
    onError: (error) => {
      console.error('Delete mutation error:', error);
      alert(`Failed to delete weight: ${error.message}`);
    },
  });

  // Redirect to home if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate({ to: '/' });
    }
  }, [isLoggedIn, navigate]);

  // Format date as DD/MM/YYYY
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleDelete = (weightId: string) => {
    console.log('Initiating delete mutation for weightId:', weightId);
    console.log('Calling window.confirm');
    if (window.confirm('Are you sure you want to delete this weight measurement?')) {
      console.log('IN HERE');
      deleteMutation.mutate({ weightId });
    } else {
      console.log('window.confirm returned false or was cancelled');
    }
  };

  return {
    weights,
    isLoading,
    isError,
    error,
    formatDate,
    handleDelete,
    isDeleting: deleteMutation.isPending,
  };
}