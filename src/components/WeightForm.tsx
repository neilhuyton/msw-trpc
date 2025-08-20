// src/components/WeightForm.tsx
import Navigation from './Navigation';
import { useWeightForm } from '../hooks/useWeightForm';

function WeightForm() {
  const { weight, note, message, isSubmitting, handleSubmit, handleWeightChange, handleNoteChange } =
    useWeightForm();

  return (
    <div className="form-container">
      <Navigation />
      <h2>Record Weight</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="number"
          value={weight}
          onChange={handleWeightChange}
          placeholder="Enter your weight (kg)"
          required
          min="0"
          step="0.1"
        />
        <input
          type="text"
          value={note}
          onChange={handleNoteChange}
          placeholder="Optional note"
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Weight'}
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default WeightForm;