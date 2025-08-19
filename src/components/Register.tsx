// src/components/Register.tsx
import { useState } from 'react';
import { trpc } from '../trpc';
import { useQueryClient } from '@tanstack/react-query';

function Register({ onSwitchToLogin }: { onSwitchToLogin: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const queryClient = useQueryClient();
  const registerMutation = trpc.register.useMutation({
    onSuccess: () => {
      console.log('Registration successful');
      alert('Registration successful!');
      setEmail('');
      setPassword('');
      queryClient.invalidateQueries({ queryKey: ['getUsers'] });
    },
    onError: (error) => {
      console.log('Registration error:', error);
      alert(`Registration failed: ${error.message}`);
    },
  });

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting register form:', { email, password });
    registerMutation.mutate({ email, password });
  };

  return (
    <div className="form-container">
      <h2>User Registration</h2>
      <form onSubmit={handleRegister}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />
        <button type="submit" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? 'Registering...' : 'Register'}
        </button>
      </form>
      {registerMutation.isSuccess && <p>Registration successful!</p>}
      {registerMutation.isError && <p>Registration failed: {registerMutation.error.message}</p>}
      <p>
        Already have an account?{' '}
        <button type="button" onClick={() => {
          console.log('Switching to login');
          onSwitchToLogin();
        }}>
          Log in
        </button>
      </p>
    </div>
  );
}

export default Register;