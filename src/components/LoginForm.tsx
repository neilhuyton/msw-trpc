// src/components/LoginForm.tsx
import { useState } from 'react';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';

function LoginForm({ onSwitchToRegister }: { onSwitchToRegister: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuthStore();

  const loginMutation = trpc.login.useMutation({
    onSuccess: () => {
      setEmail('');
      setPassword('');
      login(); // Update Zustand store
    },
    onError: (error) => {
      console.error('Login error:', error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div>
      <h2>User Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email for login"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password for login"
          required
        />
        <button type="submit" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? 'Logging in...' : 'Login'}
        </button>
      </form>
      {loginMutation.isSuccess && <p>Login successful!</p>}
      {loginMutation.isError && <p>Login failed: {loginMutation.error.message}</p>}
      <p>
        Don't have an account?{' '}
        <button type="button" onClick={onSwitchToRegister}>
          Sign up
        </button>
      </p>
    </div>
  );
}

export default LoginForm;