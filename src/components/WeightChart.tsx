// src/components/WeightChart.tsx
import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import 'chartjs-adapter-date-fns';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';
import Navigation from './Navigation';

console.log('HELLO 1')

// Register Chart.js components
ChartJS.register(LineElement, PointElement, LinearScale, TimeScale, Title, Tooltip, Legend);

console.log('HELLO 2')

function WeightChart() {

    console.log('HELLO 3')
  const { isLoggedIn } = useAuthStore();
  const navigate = useNavigate();
  const {
    data: weights,
    isLoading,
    isError,
    error,
  } = trpc.weight.getWeights.useQuery();



  console.log('WeightChart: isLoggedIn=', isLoggedIn, 'weights=', weights);

  useEffect(() => {
    if (!isLoggedIn) {
      console.log('WeightChart: Redirecting to /');
      navigate({ to: '/' });
    }
  }, [isLoggedIn, navigate]);

  if (isLoading) {
    console.log('WeightChart: Loading weights...');
    return <div>Loading weights...</div>;
  }
  if (isError) {
    console.log('WeightChart: Error=', error.message);
    return <div>Error: {error.message}</div>;
  }

  const sortedWeights = weights
    ? [...weights].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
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
          label: (context: any) => {
            const weight = sortedWeights[context.dataIndex];
            return `${weight.weightKg} kg${weight.note ? ` (${weight.note})` : ''}`;
          },
        },
      },
    },
  };

  console.log('WeightChart: Rendering chart with weights=', sortedWeights);

  return (
    <div className="weight-chart">
      <Navigation />
      <h2>Weight Chart</h2>
      {sortedWeights.length > 0 ? (
        <div>
          <Line data={chartData} options={chartOptions} />
          <ul style={{ display: 'none' }}>
            {sortedWeights.map((weight) => (
              <li key={weight.id} data-testid="weight-data-point">
                {weight.weightKg} kg - {new Date(weight.createdAt).toLocaleDateString()}
                {weight.note && ` (${weight.note})`}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p>No weight measurements found</p>
      )}
    </div>
  );
}

export default WeightChart;