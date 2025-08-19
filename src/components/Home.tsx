// src/components/Home.tsx

import { Link } from '@tanstack/react-router';
import LoginForm from './LoginForm';
import Register from './Register';

function Home() {
  return (
    <div>
      <nav>
        <Link to="/">Home</Link> | <Link to="/hello">Hello</Link> | <Link to="/users">Users</Link>
      </nav>
      <Register />
      <LoginForm />
    </div>
  );
}

export default Home;