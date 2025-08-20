// src/components/Navigation.tsx
import { Link } from '@tanstack/react-router';
import { useAuthStore } from '../store/authStore';

function Navigation() {
  const { isLoggedIn, logout } = useAuthStore();
  console.log('Navigation: isLoggedIn=', isLoggedIn); // Debug

  return (
    <div>
      <nav>
        <Link to="/">Home</Link> |{' '}
        {isLoggedIn ? (
          <>
            <Link to="/hello">Hello</Link> | <Link to="/users">Users</Link> |{' '}
            <Link to="/weight">Weight</Link> | <Link to="/weights">Weights</Link> |{' '}
            <Link to="/weight-chart">Weight Chart</Link> |{' '}
            <Link to="/weight-goal">Weight Goal</Link>
          </>
        ) : (
          <>
            <span style={{ color: 'gray' }}>Hello</span> | <span style={{ color: 'gray' }}>Users</span> |{' '}
            <span style={{ color: 'gray' }}>Weight</span> | <span style={{ color: 'gray' }}>Weights</span> |{' '}
            <span style={{ color: 'gray' }}>Weight Chart</span> |{' '}
            <span style={{ color: 'gray' }}>Weight Goal</span>
          </>
        )}
      </nav>
      {isLoggedIn && (
        <button onClick={logout} style={{ marginBottom: '1rem' }}>
          Logout
        </button>
      )}
    </div>
  );
}

export default Navigation;