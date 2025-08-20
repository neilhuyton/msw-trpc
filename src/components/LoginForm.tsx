// src/components/LoginForm.tsx
import { useLogin } from '../hooks/useLogin';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const { email, password, message, isPending, setEmail, setPassword, handleSubmit } = useLogin();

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
        <button type="submit" disabled={isPending}>
          {isPending ? 'Logging in...' : 'Login'}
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