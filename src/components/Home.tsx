// src/components/Home.tsx
import LoginForm from './LoginForm';
import Register from './Register';
import { useAuthView } from '../hooks/useAuthView';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

function Home() {
  const { isLoggedIn, showLogin, switchToRegister, switchToLogin } = useAuthView();

  return (
    <div className="min-h-[100dvh] bg-gray-50 flex flex-col">
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 pt-16 sm:pt-20">
        <Card className="w-full max-w-md bg-white shadow-lg mx-auto">
          <CardHeader>
            <h1 className="text-2xl font-bold text-center text-gray-900">
              User Management
            </h1>
          </CardHeader>
          <CardContent className="space-y-6">
            {isLoggedIn ? (
              <p className="text-center text-lg text-gray-700">Login successful!</p>
            ) : (
              <div>
                {showLogin ? (
                  <LoginForm onSwitchToRegister={switchToRegister} />
                ) : (
                  <Register onSwitchToLogin={switchToLogin} />
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default Home;