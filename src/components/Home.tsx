// src/components/Home.tsx
import LoginForm from "./LoginForm";
import Register from "./Register";
import Navigation from "./Navigation";
import { useAuthView } from "../hooks/useAuthView";
import { Button } from "@/components/ui/button";

function Home() {
  const { isLoggedIn, showLogin, switchToRegister, switchToLogin } =
    useAuthView();

  return (
    <div>
      <Navigation />
      <h1 className="bg-red-500">User Management</h1>
      {isLoggedIn ? (
        <div>
          <h2>Login successful!</h2>
        </div>
      ) : (
        <div>
          {showLogin ? (
            <LoginForm onSwitchToRegister={switchToRegister} />
          ) : (
            <Register onSwitchToLogin={switchToLogin} />
          )}
        </div>
      )}
    </div>
  );
}

export default Home;
