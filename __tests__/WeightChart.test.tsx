// __tests__/WeightChart.test.tsx
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { createMemoryHistory } from '@tanstack/history';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { http, HttpResponse } from 'msw';
import { server } from '../__mocks__/server';
import { trpc } from '../src/trpc';
import { router } from '../src/router';
import { useAuthStore } from '../src/store/authStore';
import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock react-chartjs-2
vi.mock('react-chartjs-2', () => ({
  Line: vi.fn(({ data, options }) => (
    <div data-testid="chart-mock" data-chart-data={JSON.stringify(data)} data-chart-options={JSON.stringify(options)}>
      Mocked Chart
    </div>
  )),
}));

// Mock Navigation
vi.mock('../components/Navigation', () => ({
  default: () => <nav data-testid="navigation">Mocked Navigation</nav>,
}));

describe('WeightChart Component', () => {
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
          return fetch(url, { ...options, signal: options?.signal ?? null });
        },
      }),
    ],
  });

  const setup = async (initialPath: string = '/weight-chart') => {
    const history = createMemoryHistory({ initialEntries: [initialPath] });
    const testRouter = createRouter({
      ...router.options,
      history,
      routeTree: router.routeTree,
    });

    render(
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={testRouter} />
        </QueryClientProvider>
      </trpc.Provider>
    );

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

  it('displays weight chart with measurements sorted by date when logged in', async () => {
    useAuthStore.setState({ isLoggedIn: true, userId: 'test-user-id' });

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

    await setup('/weight-chart');

    await waitFor(
      () => {
        expect(screen.getByRole('heading', { name: 'Weight Chart' })).toBeInTheDocument();
        expect(screen.getByTestId('chart-mock')).toBeInTheDocument();
        const chartElement = screen.getByTestId('chart-mock');
        const chartData = JSON.parse(chartElement.getAttribute('data-chart-data') || '{}');
        expect(chartData.datasets[0].data).toEqual([
          { x: expect.any(String), y: 71 }, // Sorted by date (earlier first)
          { x: expect.any(String), y: 70.5 },
        ]);
        const dataPoints = screen.getAllByTestId('weight-data-point');
        expect(dataPoints).toHaveLength(2);
        expect(dataPoints[0]).toHaveTextContent('71');
        expect(dataPoints[1]).toHaveTextContent('70.5');
      },
      { timeout: 2000 }
    );
  });

  it('redirects to home when not logged in', async () => {
    const { history } = await setup('/weight-chart');

    await waitFor(
      () => {
        expect(history.location.pathname).toBe('/');
        expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });
});