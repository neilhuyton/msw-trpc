// src/hooks/useWeightChart.ts
import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';
import type { TooltipModel } from 'chart.js';

// Define the Weight type based on the actual data shape
interface Weight {
  id: string;
  weightKg: number;
  note?: string | null;
  userId: string;
  createdAt: string;
}

export function useWeightChart() {
  const { isLoggedIn } = useAuthStore();
  const navigate = useNavigate();
  const {
    data: weights,
    isLoading,
    isError,
    error,
  } = trpc.weight.getWeights.useQuery();

  // Redirect to home if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate({ to: '/' });
    }
  }, [isLoggedIn, navigate]);

  const sortedWeights: Weight[] = weights
    ? [...weights].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      )
    : [];

  const chartData = {
    datasets: [
      {
        label: 'Weight (kg)',
        data: sortedWeights.map((weight) => ({
          x: new Date(weight.createdAt),
          y: weight.weightKg,
        })),
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    scales: {
      x: {
        type: 'time' as const,
        time: {
          unit: 'day' as const,
        },
        title: {
          display: true,
          text: 'Date',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Weight (kg)',
        },
        beginAtZero: false,
      },
    },
    plugins: {
      legend: {
        display: true,
      },
      tooltip: {
        callbacks: {
          label: (context: TooltipModel<'line'>) => {
            const index = context.dataPoints[0].dataIndex;
            const weight = sortedWeights[index];
            return `${weight.weightKg} kg${weight.note ? ` (${weight.note})` : ''}`;
          },
        },
      },
    },
  };

  return {
    weights: sortedWeights,
    isLoading,
    isError,
    error,
    chartData,
    chartOptions,
  };
}