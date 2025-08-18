// src/App.tsx

import { trpc } from './trpc';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import LoginForm from './components/LoginForm';

function App() {
  const queryClient = useQueryClient();
  const { data: users, isLoading: loadingUsers, error, isError, isFetching } = trpc.getUsers.useQuery();
  const registerMutation = trpc.register.useMutation({
    onSuccess: () => {
      alert('Registration successful!');
      setEmail('');
      setPassword('');
      queryClient.invalidateQueries({ queryKey: ['getUsers'] });
    },
    onError: (error) => {
      alert(`Registration failed: ${error.message}`);
    },
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({ email, password });
  };

  console.log('tRPC query status:', {
    data: users,
    isLoading: loadingUsers,
    isFetching,
    isError,
    error: error?.message,
    errorDetails: error ? JSON.stringify(error, Object.getOwnPropertyNames(error), 2) : undefined,
  });

  if (loadingUsers || isFetching) return <div>Loading users...</div>;
  if (isError) {
    console.error('tRPC render error:', error);
    return (
      <div>
        <h1>Error Loading Users</h1>
        <p>Error: {error.message}</p>
        <pre>{JSON.stringify(error, Object.getOwnPropertyNames(error), 2)}</pre>
      </div>
    );
  }

  return (
    <div>
      <h1>User Management</h1>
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
      
      <LoginForm />
      
      <h2>User List</h2>
      <ul>
        {users?.map((user) => (
          <li key={user.id}>{user.email || 'Unnamed'}</li>
        ))}
        {users?.length === 0 && <li>No users found</li>}
      </ul>
    </div>
  );
}

export default App;