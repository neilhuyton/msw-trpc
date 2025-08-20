// src/router.tsx
import { createRouter, createRootRoute, createRoute, redirect, Outlet } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from './trpc';
import Home from './components/Home';
import Hello from './components/Hello';
import UserList from './components/UserList';
import WeightForm from './components/WeightForm';
import { useAuthStore } from './store/authStore';

// Create tRPC client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});
const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: import.meta.env.VITE_TRPC_URL || 'http://localhost:8888/.netlify/functions/trpc',
      fetch: async (url, options) => {
        const { userId } = useAuthStore.getState();
        const headers = {
          ...options?.headers,
          ...(userId ? { Authorization: `Bearer ${userId}` } : {}),
        };
        console.log('tRPC fetching:', { url: url.toString(), options: { ...options, headers }, signal: options?.signal });
        // Omit signal entirely to avoid AbortSignal errors
        const fetchOptions = {
          ...options,
          headers,
          // Explicitly set signal to undefined
          signal: undefined,
        };
        return fetch(url, fetchOptions);
      },
    }),
  ],
});

// Define routes
const rootRoute = createRootRoute({
  component: () => (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <Outlet />
      </QueryClientProvider>
    </trpc.Provider>
  ),
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Home,
});

const helloRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'hello',
  beforeLoad: () => {
    const { isLoggedIn } = useAuthStore.getState();
    if (!isLoggedIn) {
      throw redirect({ to: '/' });
    }
  },
  component: Hello,
});

const usersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'users',
  beforeLoad: () => {
    const { isLoggedIn } = useAuthStore.getState();
    if (!isLoggedIn) {
      throw redirect({ to: '/' });
    }
  },
  component: UserList,
});

const weightRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'weight',
  beforeLoad: () => {
    const { isLoggedIn } = useAuthStore.getState();
    if (!isLoggedIn) {
      throw redirect({ to: '/' });
    }
  },
  component: WeightForm,
});

// Create route tree
const routeTree = rootRoute.addChildren([homeRoute, helloRoute, usersRoute, weightRoute]);

// Create router
export const router = createRouter({ routeTree });

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}