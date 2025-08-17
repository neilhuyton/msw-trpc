import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from './trpc';
import App from './App';
import React from 'react';

const queryClient = new QueryClient();
const trpcUrl = import.meta.env.VITE_TRPC_URL || '/.netlify/functions/trpc';
console.log('tRPC client URL:', trpcUrl); // Log the URL
const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: trpcUrl,
      fetch: async (url, options) => {
        console.log('tRPC fetching:', { url: url.toString(), options }); // Log fetch details
        return fetch(url, options);
      },
    }),
  ],
});

// Mount the app directly since no index.tsx
const rootElement = document.getElementById('root')!;
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </trpc.Provider>
  </React.StrictMode>
);