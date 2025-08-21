import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { createMemoryHistory } from '@tanstack/history';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { http, HttpResponse } from 'msw';
import { server } from '../__mocks__/server';
import { trpc } from '../src/trpc';
import { router } from '../src/router';
import { useAuthStore } from '../src/store/authStore';
import { act } from 'react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock react-chartjs-2
vi.mock('react-chartjs-2', () => ({
  Line: vi.fn(({ data, options }) => (
    <div
      data-testid="chart-mock"
      data-chart-data={JSON.stringify(data)}
      data-chart-options={JSON.stringify(options)}
    >
      Mocked Chart
    </div>
  )),
}));

describe('WeightChart Component', () => {
  const createTestQueryClient = () =>
    new QueryClient({
      defaultOptions: {
        queries: { retry: false, staleTime: 0, gcTime: 0 },
        mutations: { retry: false },
      },
    });

  const trpcClient = trpc.createClient({
    links: [
      httpBatchLink({
        url: 'http://localhost:8888/.netlify/functions/trpc',
        fetch: async (url, options) =>
          fetch(url, { ...options, signal: options?.signal ?? null }),
      }),
    ],
  });

  const setup = async (initialPath: string = '/weight-chart') => {
    const queryClient = createTestQueryClient();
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

    return { history, queryClient };
  };

  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    server.resetHandlers();
    server.restoreHandlers();
    useAuthStore.setState({
      isLoggedIn: false,
      userId: null,
      login: vi.fn(),
      logout: vi.fn(),
    });
    cleanup();
    vi.clearAllMocks();
  });

  afterAll(() => {
    server.close();
    vi.spyOn(console, 'log').mockRestore();
  });

  // TODO: Fix this test
  it.skip('displays weight chart with measurements sorted by date when logged in', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      userId: 'test-user-id',
      login: vi.fn(),
      logout: vi.fn(),
    });

    server.use(
      http.get(
        'http://localhost:8888/.netlify/functions/trpc/weight.getWeights',
        () =>
          HttpResponse.json([
            {
              id: 0,
              result: {
                data: [
                  {
                    id: '1',
                    weightKg: 70.5,
                    note: 'Morning weigh-in',
                    createdAt: '2025-08-20T10:00:00Z',
                    userId: 'test-user-id',
                  },
                  {
                    id: '2',
                    weightKg: 71.0,
                    note: 'Evening weigh-in',
                    createdAt: '2025-08-19T18:00:00Z',
                    userId: 'test-user-id',
                  },
                ],
              },
            },
          ])
      )
    );

    const { queryClient } = await setup('/weight-chart');

    await act(async () => {
      await waitFor(
        () => {
          expect(
            screen.getByRole('heading', { name: 'Weight Chart' })
          ).toBeInTheDocument();
          expect(screen.getByTestId('chart-mock')).toBeInTheDocument();
          const chartElement = screen.getByTestId('chart-mock');
          const chartData = JSON.parse(
            chartElement.getAttribute('data-chart-data') || '{}'
          );
          expect(chartData.datasets[0].data).toEqual([
            { x: expect.any(String), y: 71 },
            { x: expect.any(String), y: 70.5 },
          ]);
          const dataPoints = screen.getAllByTestId('weight-data-point');
          expect(dataPoints).toHaveLength(2);
          expect(dataPoints[0]).toHaveTextContent(
            '71 kg - 19/08/2025 (Evening weigh-in)'
          );
          expect(dataPoints[1]).toHaveTextContent(
            '70.5 kg - 20/08/2025 (Morning weigh-in)'
          );
        },
        { timeout: 2000 }
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });

  it('redirects to home when not logged in', async () => {
    const { queryClient } = await setup('/weight-chart');

    await act(async () => {
      await waitFor(
        () => {
          expect(
            screen.getByPlaceholderText('Enter your email for login')
          ).toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });

  it('displays loading message while fetching weights', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      userId: 'test-user-id',
      login: vi.fn(),
      logout: vi.fn(),
    });

    server.use(
      http.get(
        'http://localhost:8888/.netlify/functions/trpc/weight.getWeights',
        async () => {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          return HttpResponse.json([{ id: 0, result: { data: [] } }]);
        }
      )
    );

    const { queryClient } = await setup('/weight-chart');

    expect(screen.getByText(/Loading/i)).toBeInTheDocument();

    await act(async () => {
      await waitFor(
        () => {
          expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
          expect(
            screen.getByText('No weight measurements found')
          ).toBeInTheDocument();
        },
        { timeout: 3000 } // Increased timeout for async resolution
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });

  it('displays error message when weight fetch fails', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      userId: 'test-user-id',
      login: vi.fn(),
      logout: vi.fn(),
    });

    server.use(
      http.get(
        'http://localhost:8888/.netlify/functions/trpc/weight.getWeights',
        () =>
          HttpResponse.json(
            [
              {
                id: 0,
                error: {
                  message: 'Failed to fetch weights',
                  code: -32603,
                  data: {
                    code: 'INTERNAL_SERVER_ERROR',
                    httpStatus: 500,
                    path: 'weight.getWeights',
                  },
                },
              },
            ],
            { status: 500 }
          )
      )
    );

    const { queryClient } = await setup('/weight-chart');

    await act(async () => {
      await waitFor(
        () => {
          expect(
            screen.getByText(/Error: Failed to fetch weights/i)
          ).toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });

  it('displays no measurements message when weights array is empty', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      userId: 'test-user-id',
      login: vi.fn(),
      logout: vi.fn(),
    });

    server.use(
      http.get(
        'http://localhost:8888/.netlify/functions/trpc/weight.getWeights',
        () => HttpResponse.json([{ id: 0, result: { data: [] } }])
      )
    );

    const { queryClient } = await setup('/weight-chart');

    await act(async () => {
      await waitFor(
        () => {
          expect(
            screen.getByText('No weight measurements found')
          ).toBeInTheDocument();
          expect(screen.queryByTestId('chart-mock')).not.toBeInTheDocument();
          expect(screen.queryAllByTestId('weight-data-point')).toHaveLength(0);
        },
        { timeout: 2000 }
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });

  it('renders weight data with correct tooltip content in DOM', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      userId: 'test-user-id',
      login: vi.fn(),
      logout: vi.fn(),
    });

    server.use(
      http.get(
        'http://localhost:8888/.netlify/functions/trpc/weight.getWeights',
        () =>
          HttpResponse.json([
            {
              id: 0,
              result: {
                data: [
                  {
                    id: '1',
                    weightKg: 70.5,
                    note: 'Morning weigh-in',
                    createdAt: '2025-08-20T10:00:00Z',
                    userId: 'test-user-id',
                  },
                  {
                    id: '2',
                    weightKg: 71.0,
                    note: null,
                    createdAt: '2025-08-19T18:00:00Z',
                    userId: 'test-user-id',
                  },
                ],
              },
            },
          ])
      )
    );

    const { queryClient } = await setup('/weight-chart');

    await act(async () => {
      await waitFor(
        () => {
          expect(screen.getByTestId('chart-mock')).toBeInTheDocument();
          const dataPoints = screen.getAllByTestId('weight-data-point');
          expect(dataPoints).toHaveLength(2);
          expect(dataPoints[0]).toHaveTextContent('71 kg - 19/08/2025');
          expect(dataPoints[1]).toHaveTextContent(
            '70.5 kg - 20/08/2025 (Morning weigh-in)'
          );
        },
        { timeout: 2000 }
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });

  it('configures chart with correct options', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      userId: 'test-user-id',
      login: vi.fn(),
      logout: vi.fn(),
    });

    server.use(
      http.get(
        'http://localhost:8888/.netlify/functions/trpc/weight.getWeights',
        () =>
          HttpResponse.json([
            {
              id: 0,
              result: {
                data: [
                  {
                    id: '1',
                    weightKg: 70.5,
                    note: 'Morning weigh-in',
                    createdAt: '2025-08-20T10:00:00Z',
                    userId: 'test-user-id',
                  },
                ],
              },
            },
          ])
      )
    );

    const { queryClient } = await setup('/weight-chart');

    await act(async () => {
      await waitFor(
        () => {
          expect(screen.getByTestId('chart-mock')).toBeInTheDocument();
          const chartElement = screen.getByTestId('chart-mock');
          const chartOptions = JSON.parse(
            chartElement.getAttribute('data-chart-options') || '{}'
          );
          expect(chartOptions).toMatchObject({
            responsive: true,
            scales: {
              x: {
                type: 'time',
                time: { unit: 'day' },
                title: { display: true, text: 'Date' },
              },
              y: {
                title: { display: true, text: 'Weight (kg)' },
                beginAtZero: false,
              },
            },
            plugins: {
              legend: { display: true },
              tooltip: { callbacks: expect.any(Object) },
            },
          });
        },
        { timeout: 2000 }
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });

  it('handles weights with identical timestamps', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      userId: 'test-user-id',
      login: vi.fn(),
      logout: vi.fn(),
    });

    server.use(
      http.get(
        'http://localhost:8888/.netlify/functions/trpc/weight.getWeights',
        () =>
          HttpResponse.json([
            {
              id: 0,
              result: {
                data: [
                  {
                    id: '1',
                    weightKg: 70.5,
                    note: 'First weigh-in',
                    createdAt: '2025-08-20T10:00:00Z',
                    userId: 'test-user-id',
                  },
                  {
                    id: '2',
                    weightKg: 71.0,
                    note: 'Second weigh-in',
                    createdAt: '2025-08-20T10:00:00Z',
                    userId: 'test-user-id',
                  },
                ],
              },
            },
          ])
      )
    );

    const { queryClient } = await setup('/weight-chart');

    await act(async () => {
      await waitFor(
        () => {
          expect(screen.getByTestId('chart-mock')).toBeInTheDocument();
          const chartElement = screen.getByTestId('chart-mock');
          const chartData = JSON.parse(
            chartElement.getAttribute('data-chart-data') || '{}'
          );
          expect(chartData.datasets[0].data).toEqual([
            { x: expect.any(String), y: 70.5 },
            { x: expect.any(String), y: 71 },
          ]);
          const dataPoints = screen.getAllByTestId('weight-data-point');
          expect(dataPoints).toHaveLength(2);
          expect(dataPoints[0]).toHaveTextContent(
            '70.5 kg - 20/08/2025 (First weigh-in)'
          );
          expect(dataPoints[1]).toHaveTextContent(
            '71 kg - 20/08/2025 (Second weigh-in)'
          );
        },
        { timeout: 2000 }
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });

  it('handles invalid createdAt dates', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      userId: 'test-user-id',
      login: vi.fn(),
      logout: vi.fn(),
    });

    server.use(
      http.get(
        'http://localhost:8888/.netlify/functions/trpc/weight.getWeights',
        () =>
          HttpResponse.json([
            {
              id: 0,
              result: {
                data: [
                  {
                    id: '1',
                    weightKg: 70.5,
                    note: 'Morning weigh-in',
                    createdAt: 'invalid-date',
                    userId: 'test-user-id',
                  },
                  {
                    id: '2',
                    weightKg: 71.0,
                    note: 'Evening weigh-in',
                    createdAt: '2025-08-19T18:00:00Z',
                    userId: 'test-user-id',
                  },
                ],
              },
            },
          ])
      )
    );

    const { queryClient } = await setup('/weight-chart');

    await act(async () => {
      await waitFor(
        () => {
          expect(screen.getByTestId('chart-mock')).toBeInTheDocument();
          const chartElement = screen.getByTestId('chart-mock');
          const chartData = JSON.parse(
            chartElement.getAttribute('data-chart-data') || '{}'
          );
          expect(chartData.datasets[0].data).toEqual([
            { x: null, y: 70.5 },
            { x: expect.any(String), y: 71 },
          ]);
          const dataPoints = screen.getAllByTestId('weight-data-point');
          expect(dataPoints).toHaveLength(2);
          expect(dataPoints[0]).toHaveTextContent(
            '70.5 kg - Invalid Date (Morning weigh-in)'
          );
          expect(dataPoints[1]).toHaveTextContent(
            '71 kg - 19/08/2025 (Evening weigh-in)'
          );
        },
        { timeout: 2000 }
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });

  it('displays empty select box', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      userId: 'test-user-id',
      login: vi.fn(),
      logout: vi.fn(),
    });

    server.use(
      http.get(
        'http://localhost:8888/.netlify/functions/trpc/weight.getWeights',
        () => HttpResponse.json([{ id: 0, result: { data: [] } }])
      )
    );

    const { queryClient } = await setup('/weight-chart');

    await act(async () => {
      await waitFor(
        () => {
          expect(screen.getByTestId('unit-select')).toBeInTheDocument();
          expect(screen.getByText('No weight measurements found')).toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });

    await act(async () => {
      queryClient.invalidateQueries();
      queryClient.removeQueries();
    });
  });
});