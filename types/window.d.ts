// types/window.d.ts
interface Window {
  __authStore?: {
    state: { isLoggedIn: boolean; userId: string | null };
    setState: (state: { isLoggedIn: boolean; userId: string | null }) => void;
  };
}