// src/router.tsx

import { createRouter, createRootRoute, createRoute } from '@tanstack/react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from './trpc';
import Home from './components/Home';
import Hello from './components/Hello';
import UserList from './components/UserList';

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
        console.log('tRPC fetching:', { url: url.toString(), options });
        return fetch(url, { ...options, signal: null });
      },
    }),
  ],
});

// Define routes
const rootRoute = createRootRoute({});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <Home />
      </QueryClientProvider>
    </trpc.Provider>
  ),
});

const helloRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'hello',
  component: () => (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <Hello />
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
const routeTree = rootRoute.addChildren([homeRoute, helloRoute, usersRoute]);

// Create router
export const router = createRouter({ routeTree });

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}