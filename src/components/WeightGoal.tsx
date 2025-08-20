// src/components/WeightGoal.tsx
import Navigation from './Navigation';
import { useWeightGoal } from '../hooks/useWeightGoal';

function WeightGoal() {
  const { goal, isLoading, error, goalWeight, message, isSettingGoal, handleSubmit, handleInputChange } =
    useWeightGoal();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <div>
        <Navigation />
        <h1>Set Weight Goal</h1>
        <p>Error loading goal: {error.message}</p>
        <form onSubmit={handleSubmit}>
          <input
            type="number"
            value={goalWeight}
            onChange={handleInputChange}
            placeholder="Enter your goal weight (kg)"
            required
          />
          <button type="submit" disabled={isSettingGoal}>
            {isSettingGoal ? 'Setting Goal...' : 'Set Goal'}
          </button>
        </form>
        {message && <p>{message}</p>}
      </div>
    );
  }

  return (
    <div>
      <Navigation />
      <h1>Set Weight Goal</h1>
      {goal && <p>Current Goal: {goal.goalWeightKg} kg</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="number"
          value={goalWeight}
          onChange={handleInputChange}
          placeholder="Enter your goal weight (kg)"
          required
        />
        <button type="submit" disabled={isSettingGoal}>
          {isSettingGoal ? 'Setting Goal...' : 'Set Goal'}
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default WeightGoal;