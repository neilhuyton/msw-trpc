// src/components/WeightForm.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';
import Navigation from './Navigation';

function WeightForm() {
  const { isLoggedIn, userId } = useAuthStore();
  const navigate = useNavigate();
  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  // Redirect to home if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      navigate({ to: '/' });
    }
  }, [isLoggedIn, navigate]);

  const weightMutation = trpc.weight.create.useMutation({
    onSuccess: () => {
      setMessage('Weight recorded successfully!');
      setWeight('');
      setNote('');
    },
    onError: (error) => {
      setMessage(`Failed to record weight: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setMessage('User ID not found. Please log in again.');
      return;
    }
    const weightKg = parseFloat(weight);
    if (isNaN(weightKg)) {
      setMessage('Please enter a valid weight.');
      return;
    }
    weightMutation.mutate({ weightKg, note: note || undefined });
  };

  return (
    <div className="form-container">
      <Navigation />
      <h2>Record Weight</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="number"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          placeholder="Enter your weight (kg)"
          required
          min="0"
          step="0.1"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note"
        />
        <button type="submit" disabled={weightMutation.isPending}>
          {weightMutation.isPending ? 'Submitting...' : 'Submit Weight'}
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default WeightForm;