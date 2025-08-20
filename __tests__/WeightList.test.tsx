// __tests__/WeightList.test.tsx
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { createMemoryHistory } from '@tanstack/history';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from '../src/trpc';
import { router } from '../src/router';
import WeightList from '../src/components/WeightList';
import { server } from '../__mocks__/server';
import '@testing-library/jest-dom';
import { http, HttpResponse } from 'msw';
import { useAuthStore } from '../src/store/authStore';
import { act } from 'react';

describe('WeightList Component', () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const trpcClient = trpc.createClient({
    links: [
      httpBatchLink({
        url: 'http://localhost:8888/.netlify/functions/trpc',
        fetch: async (url, options) => {
          return fetch(url, { ...options, signal: null });
        },
      }),
    ],
  });

  const setup = async (initialPath: string = '/weights') => {
    const history = createMemoryHistory({ initialEntries: [initialPath] });
    const testRouter = createRouter({
      ...router.options,
      history,
      routeTree: router.routeTree,
    });

    await act(async () => {
      render(
        <trpc.Provider client={trpcClient} queryClient={queryClient}>
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={testRouter} />
          </QueryClientProvider>
        </trpc.Provider>
      );
    });

    return { history };
  };

  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
  });

  afterEach(() => {
    server.resetHandlers();
    useAuthStore.setState({ isLoggedIn: false, userId: null });
    queryClient.clear();
  });

  afterAll(() => {
    server.close();
  });

  it('displays weight measurements in a table when logged in', async () => {
    // Mock successful login state
    await act(async () => {
      useAuthStore.setState({ isLoggedIn: true, userId: 'test-user-id' });
    });

    // Mock tRPC response for weight measurements
    server.use(
      http.get('http://localhost:8888/.netlify/functions/trpc/weight.getWeights', () => {
        return HttpResponse.json([
          {
            result: {
              data: [
                { id: '1', weightKg: 70.5, note: 'Morning weigh-in', createdAt: '2025-08-20T10:00:00Z' },
                { id: '2', weightKg: 71.0, note: 'Evening weigh-in', createdAt: '2025-08-19T18:00:00Z' },
              ],
            },
          },
        ]);
      })
    );

    await setup('/weights');

    await waitFor(
      () => {
        expect(screen.getByRole('table')).toBeInTheDocument();
        expect(screen.getByText('Weight (kg)')).toBeInTheDocument();
        expect(screen.getByText('Note')).toBeInTheDocument();
        expect(screen.getByText('Date')).toBeInTheDocument();
        expect(screen.getByText('70.5')).toBeInTheDocument();
        expect(screen.getByText('Morning weigh-in')).toBeInTheDocument();
        // Use a regex to match either '71' or '71.0'
        expect(screen.getByText(/71(\.0)?/)).toBeInTheDocument();
        expect(screen.getByText('Evening weigh-in')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('redirects to home when not logged in', async () => {
    const { history } = await setup('/weights');

    await waitFor(
      () => {
        expect(history.location.pathname).toBe('/');
        expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });
});