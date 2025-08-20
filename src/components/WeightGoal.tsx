// src/components/WeightGoal.tsx
import { useState } from 'react';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';

function WeightGoal() {
  const [goalWeight, setGoalWeight] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const { userId } = useAuthStore();

  const { data: goal, isLoading } = trpc.weight.getGoal.useQuery(undefined, {
    enabled: !!userId,
  });

  const setGoalMutation = trpc.weight.setGoal.useMutation({
    onSuccess: () => {
      setGoalWeight('');
      setMessage('Goal set successfully!');
    },
    onError: (error) => {
      setMessage(`Failed to set goal: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const goalWeightKg = parseFloat(goalWeight);
    if (isNaN(goalWeightKg) || goalWeightKg <= 0) {
      setMessage('Goal weight must be a positive number');
      return;
    }
    setGoalMutation.mutate(
      { goalWeightKg },
      {
        onSuccess: () => {
          setGoalWeight('');
          setMessage('Goal set successfully!');
        },
      }
    );
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Set Weight Goal</h1>
      {goal && <p>Current Goal: {goal.goalWeightKg} kg</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="number"
          value={goalWeight}
          onChange={(e) => setGoalWeight(e.target.value)}
          placeholder="Enter your goal weight (kg)"
          required
        />
        <button type="submit" disabled={setGoalMutation.isPending}>
          {setGoalMutation.isPending ? 'Setting Goal...' : 'Set Goal'}
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default WeightGoal;