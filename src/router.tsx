// src/router.tsx

import { createRouter, createRootRoute, createRoute, RouterProvider } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from './trpc';
import App from './App';
import Register from './components/Register';
import LoginForm from './components/LoginForm';
import UserList from './components/UserList';

// Create tRPC client (shared across routes)
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});
const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: import.meta.env.VITE_TRPC_URL || '/.netlify/functions/trpc',
      fetch: async (url, options) => {
        console.log('tRPC fetching:', { url: url.toString(), options });
        return fetch(url, options);
      },
    }),
  ],
});

// Define routes
const rootRoute = createRootRoute({
  component: () => (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </trpc.Provider>
  ),
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'register',
  component: () => (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <Register />
      </QueryClientProvider>
    </trpc.Provider>
  ),
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'login',
  component: () => (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <LoginForm />
      </QueryClientProvider>
    </trpc.Provider>
  ),
});

const usersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'users',
  component: () => (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <UserList />
      </QueryClientProvider>
    </trpc.Provider>
  ),
});

// Create route tree
const routeTree = rootRoute.addChildren([registerRoute, loginRoute, usersRoute]);

// Create router
export const router = createRouter({ routeTree });

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}