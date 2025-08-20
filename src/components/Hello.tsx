import { Link } from '@tanstack/react-router';
import { useAuthStore } from '../store/authStore';

function Hello() {
  const { logout } = useAuthStore();

  return (
    <div>
      <nav>
        <Link to="/">Home</Link> | <Link to="/hello">Hello</Link> | <Link to="/users">Users</Link> |{' '}
        <Link to="/weight">Weight</Link>
      </nav>
      <button onClick={logout} style={{ marginBottom: '1rem' }}>
        Logout
      </button>
      <h1>Hello</h1>
    </div>
  );
}

export default Hello;