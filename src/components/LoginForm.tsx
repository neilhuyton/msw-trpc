// src/components/LoginForm.tsx
import { useState } from 'react';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';

function LoginForm({ onSwitchToRegister }: { onSwitchToRegister: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const { login } = useAuthStore();

  const loginMutation = trpc.login.useMutation({
    onSuccess: (data) => {
      console.log('Login successful, setting userId:', data.id);
      setEmail('');
      setPassword('');
      login(data.id); // Store userId
      setMessage('Login successful!');
    },
    onError: (error) => {
      console.error('Login error:', error);
      setMessage(`Login failed: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting login with:', { email });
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
      {message && <p>{message}</p>}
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