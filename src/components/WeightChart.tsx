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
import { useWeightChart } from '../hooks/useWeightChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectTrigger, SelectValue } from '@/components/ui/select';

// Register Chart.js components
ChartJS.register(LineElement, PointElement, LinearScale, TimeScale, Title, Tooltip, Legend);

function WeightChart() {
  const { weights, isLoading, isError, error, chartData, chartOptions } = useWeightChart();

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-gray-50 flex items-center justify-center">
        <p className="text-lg text-gray-700">Loading weights...</p>
      </div>
    );
  }
  if (isError) {
    return (
      <div className="min-h-[100dvh] bg-gray-50 flex items-center justify-center">
        <p className="text-lg text-red-600">Error: {error?.message}</p>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-gray-50 flex flex-col">
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 pt-16 sm:pt-20">
        <Card className="w-full max-w-4xl bg-white shadow-lg mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center text-gray-900">
              Weight Chart
            </CardTitle>
            <div className="flex justify-end">
              <Select>
                <SelectTrigger className="w-[100px]" aria-label="Select weight unit" data-testid="unit-select">
                  <SelectValue placeholder="Unit" />
                </SelectTrigger>
                <SelectContent />
              </Select>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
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
              <p className="text-center text-lg text-gray-700">No weight measurements found</p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default WeightChart;