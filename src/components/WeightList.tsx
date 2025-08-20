import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';
import Navigation from './Navigation';

function WeightList() {
  const { isLoggedIn } = useAuthStore();
  const navigate = useNavigate();
  const { data: weights, isLoading, isError, error } = trpc.weight.getWeights.useQuery();
  const utils = trpc.useUtils(); // Use trpc utils for invalidation

  const deleteMutation = trpc.weight.delete.useMutation({
    onSuccess: () => {
      // Invalidate the weight.getWeights query using trpc utils
      utils.weight.getWeights.invalidate();
    },
    onError: (error) => {
      console.error('Delete error:', error);
      alert(`Failed to delete weight: ${error.message}`);
    },
  });

  // Redirect to home if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate({ to: '/' });
    }
  }, [isLoggedIn, navigate]);

  if (isLoading) return <div>Loading weights...</div>;
  if (isError) return <div>Error: {error.message}</div>;

  // Helper function to format date as DD/MM/YYYY
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleDelete = (weightId: string) => {
    if (window.confirm('Are you sure you want to delete this weight measurement?')) {
      deleteMutation.mutate({ weightId });
    }
  };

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
                    disabled={deleteMutation.isPending}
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