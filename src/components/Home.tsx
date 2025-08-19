// src/components/Home.tsx
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import LoginForm from './LoginForm';
import Register from './Register';
import { useAuthStore } from '../store/authStore';
import { trpc } from '../trpc';

function Home() {
  const [showLogin, setShowLogin] = useState(true);
  const { isLoggedIn, logout } = useAuthStore();
  const { data: users, isLoading: loadingUsers, error, isError, isFetching } = trpc.getUsers.useQuery();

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
      <nav>
        <Link to="/">Home</Link> |{' '}
        {isLoggedIn ? (
          <>
            <Link to="/hello">Hello</Link> | <Link to="/users">Users</Link>
          </>
        ) : (
          <>
            <span style={{ color: 'gray' }}>Hello</span> | <span style={{ color: 'gray' }}>Users</span>
          </>
        )}
      </nav>
      {isLoggedIn && (
        <button onClick={logout} style={{ marginBottom: '1rem' }}>
          Logout
        </button>
      )}
      {showLogin ? (
        <LoginForm onSwitchToRegister={() => setShowLogin(false)} />
      ) : (
        <Register onSwitchToLogin={() => setShowLogin(true)} />
      )}
      {isLoggedIn && (
        <>
          <h2>User List</h2>
          <ul>
            {users?.map((user) => (
              <li key={user.id}>{user.email || 'Unnamed'}</li>
            ))}
            {users?.length === 0 && <li>No users found</li>}
          </ul>
        </>
      )}
    </div>
  );
}

export default Home;