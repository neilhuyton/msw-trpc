// src/components/WeightList.tsx
import { useEffect } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';

function WeightList() {
  const { isLoggedIn, logout } = useAuthStore();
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

  return (
    <div className="weight-list">
      <nav>
        <Link to="/">Home</Link> | <Link to="/hello">Hello</Link> |{' '}
        <Link to="/users">Users</Link> | <Link to="/weight">Weight</Link> |{' '}
        <Link to="/weights">Weights</Link>
      </nav>
      {isLoggedIn && (
        <button onClick={logout} style={{ marginBottom: '1rem' }}>
          Logout
        </button>
      )}
      <h2>Weight Measurements</h2>
      <table>
        <thead>
          <tr>
            <th>Weight (kg)</th>
            <th>Note</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {weights && weights.length > 0 ? (
            weights.map((weight) => (
              <tr key={weight.id}>
                <td>{weight.weightKg}</td>
                <td>{weight.note || '-'}</td>
                <td>{formatDate(weight.createdAt)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={3}>No weight measurements found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default WeightList;