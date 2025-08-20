// src/hooks/useWeightChart.ts
import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';
import type { TooltipItem } from 'chart.js';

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
        borderColor: '#2563eb', // blue-600
        backgroundColor: 'rgba(37, 99, 235, 0.2)', // blue-600 with opacity
        tension: 0.1,
        pointBackgroundColor: '#2563eb',
        pointBorderColor: '#ffffff',
        pointHoverBackgroundColor: '#1d4ed8', // blue-700
        pointHoverBorderColor: '#2563eb',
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
          color: '#374151', // gray-700
          font: {
            size: 14,
            weight: 500, // Changed from '500' to 500
          },
        },
        grid: {
          color: '#e5e7eb', // gray-200
        },
      },
      y: {
        title: {
          display: true,
          text: 'Weight (kg)',
          color: '#374151', // gray-700
          font: {
            size: 14,
            weight: 500, // Changed from '500' to 500
          },
        },
        beginAtZero: false,
        grid: {
          color: '#e5e7eb', // gray-200
        },
      },
    },
    plugins: {
      legend: {
        display: true,
        labels: {
          color: '#374151', // gray-700
          font: {
            size: 14,
          },
        },
      },
      tooltip: {
        backgroundColor: '#1f2937', // gray-800 (matches navigation)
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#2563eb', // blue-600
        borderWidth: 1,
        callbacks: {
          label: (tooltipItem: TooltipItem<'line'>): string => {
            const index = tooltipItem.dataIndex;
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