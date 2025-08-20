// src/components/Home.tsx
import { useState } from 'react';
import LoginForm from './LoginForm';
import Register from './Register';
import Navigation from './Navigation';

function Home() {
  const [showLogin, setShowLogin] = useState(true);

  return (
    <div>
      <h1>User Management</h1>
      <Navigation />
      {showLogin ? (
        <LoginForm onSwitchToRegister={() => setShowLogin(false)} />
      ) : (
        <Register onSwitchToLogin={() => setShowLogin(true)} />
      )}
    </div>
  );
}

export default Home;