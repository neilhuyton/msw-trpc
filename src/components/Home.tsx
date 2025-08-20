import { useState } from 'react';
import LoginForm from './LoginForm';
import Register from './Register';
import { useAuthStore } from '../store/authStore';
import Navigation from './Navigation';

function Home() {
  const [showLogin, setShowLogin] = useState(true);
  const { isLoggedIn } = useAuthStore();
  console.log('Home: isLoggedIn=', isLoggedIn); // Debug

  return (
    <div>
      <Navigation />
      <h1>User Management</h1>
      {isLoggedIn ? (
        <div>
          <h2>Login successful!</h2>
        </div>
      ) : (
        <div>
          {showLogin ? (
            <LoginForm onSwitchToRegister={() => setShowLogin(false)} />
          ) : (
            <Register onSwitchToLogin={() => setShowLogin(true)} />
          )}
        </div>
      )}
    </div>
  );
}

export default Home;