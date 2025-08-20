// src/hooks/useLogin.ts
import { useState } from 'react';
import { trpc } from '../trpc';
import { useAuthStore } from '../store/authStore';

interface LoginResponse {
  id: string; // Adjust based on your actual response type
}

interface UseLoginReturn {
  email: string;
  password: string;
  message: string | null;
  isPending: boolean;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
}

export const useLogin = (onSuccess?: () => void): UseLoginReturn => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const { login } = useAuthStore();

  const loginMutation = trpc.login.useMutation({
    onSuccess: (data: LoginResponse) => {
      console.log('Login successful, setting userId:', data.id);
      setEmail('');
      setPassword('');
      login(data.id); // Store userId
      setMessage('Login successful!');
      onSuccess?.();
    },
    onError: (error) => {
      console.error('Login error:', error);
      setMessage(`Login failed: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting login with:', { email });
    loginMutation.mutate({ email, password });
  };

  return {
    email,
    password,
    message,
    isPending: loginMutation.isPending,
    setEmail,
    setPassword,
    handleSubmit,
  };
};