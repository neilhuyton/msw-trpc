// src/components/WeightList.tsx
import { useWeightList } from '../hooks/useWeightList';
import Navigation from './Navigation';

function WeightList() {
  const { weights, isLoading, isError, error, formatDate, handleDelete, isDeleting } = useWeightList();

  if (isLoading) return <div>Loading weights...</div>;
  if (isError) return <div>Error: {error?.message}</div>;

  return (
    <div className="weight-list">
      <Navigation />
      <h2>Weight Measurements</h2>
      <table>
        <thead>
          <tr>
            <th>Weight (kg)</th>
            <th>Note</th>
            <th>Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {weights && weights.length > 0 ? (
            weights.map((weight) => (
              <tr key={weight.id}>
                <td>{weight.weightKg}</td>
                <td>{weight.note || '-'}</td>
                <td>{formatDate(weight.createdAt)}</td>
                <td>
                  <button
                    onClick={() => handleDelete(weight.id)}
                    disabled={isDeleting}
                    aria-label={`Delete weight measurement from ${formatDate(weight.createdAt)}`}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>No weight measurements found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default WeightList;