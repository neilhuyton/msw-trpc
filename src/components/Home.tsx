// src/components/Home.tsx
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import LoginForm from './LoginForm';
import Register from './Register';
import { useAuthStore } from '../store/authStore';

function Home() {
  const [showLogin, setShowLogin] = useState(true);
  const { isLoggedIn, logout } = useAuthStore();

  return (
    <div>
      <h1>User Management</h1>
      <nav>
        <Link to="/">Home</Link> |{' '}
        {isLoggedIn ? (
          <>
            <Link to="/hello">Hello</Link> | <Link to="/users">Users</Link> | <Link to="/weight">Weight</Link> |{' '}
            <Link to="/weights">Weights</Link>
          </>
        ) : (
          <>
            <span style={{ color: 'gray' }}>Hello</span> | <span style={{ color: 'gray' }}>Users</span> |{' '}
            <span style={{ color: 'gray' }}>Weight</span> | <span style={{ color: 'gray' }}>Weights</span>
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
    </div>
  );
}

export default Home;