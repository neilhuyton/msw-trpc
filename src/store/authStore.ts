import { create } from 'zustand';

interface AuthState {
  isLoggedIn: boolean;
  userId: string | null;
  login: (userId: string) => void;
  logout: () => void;
}

const initializeState = () => {
  const storedUserId = localStorage.getItem('userId');
  console.log('authStore: storedUserId=', storedUserId); // Debug
  return {
    isLoggedIn: !!storedUserId,
    userId: storedUserId || null,
  };
};

export const useAuthStore = create<AuthState>((set) => ({
  ...initializeState(),
  login: (userId: string) => {
    console.log('authStore: Logging in with userId=', userId); // Debug
    set({ isLoggedIn: true, userId });
    localStorage.setItem('userId', userId);
  },
  logout: () => {
    console.log('authStore: Logging out'); // Debug
    set({ isLoggedIn: false, userId: null });
    localStorage.removeItem('userId');
  },
}));