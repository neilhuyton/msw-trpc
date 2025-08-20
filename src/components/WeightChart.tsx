// src/components/WeightChart.tsx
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
import Navigation from './Navigation';
import { useWeightChart } from '../hooks/useWeightChart';

// Register Chart.js components
ChartJS.register(LineElement, PointElement, LinearScale, TimeScale, Title, Tooltip, Legend);

function WeightChart() {
  const { weights, isLoading, isError, error, chartData, chartOptions } = useWeightChart();

  if (isLoading) {
    console.log('WeightChart: Loading weights...');
    return <div>Loading weights...</div>;
  }
  if (isError) {
    console.log('WeightChart: Error=', error?.message);
    return <div>Error: {error?.message}</div>;
  }

  return (
    <div className="weight-chart">
      <Navigation />
      <h2>Weight Chart</h2>
      {weights.length > 0 ? (
        <div>
          <Line data={chartData} options={chartOptions} />
          <ul style={{ display: 'none' }}>
            {weights.map((weight) => (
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