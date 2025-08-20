// __tests__/main.test.tsx
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { createMemoryHistory } from '@tanstack/history';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { trpc } from '../src/trpc';
import { router } from '../src/router';
import { server } from '../__mocks__/server';
import '@testing-library/jest-dom';
import { http, HttpResponse } from 'msw';
import { act } from 'react';
import { useAuthStore } from '../src/store/authStore';
import { httpBatchLink } from '@trpc/client';

describe('main.tsx', () => {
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
        fetch: async (input: RequestInfo | URL, options?: RequestInit) => {
          console.log('tRPC fetching:', { url: input.toString(), options });
          return fetch(input, { ...options, signal: options?.signal ?? null });
        },
      }),
    ],
  });

  const setup = async (initialPath: string = '/') => {
    const mockRootElement = document.createElement('div');
    mockRootElement.id = 'root';
    document.body.appendChild(mockRootElement);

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
        </trpc.Provider>,
        { container: mockRootElement }
      );
    });

    return { history, mockRootElement };
  };

  beforeAll(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    server.listen({ onUnhandledRequest: 'error' });
  });

  afterEach(() => {
    server.resetHandlers();
    useAuthStore.setState({ isLoggedIn: false });
    queryClient.clear();
    vi.clearAllMocks();
  });

  afterAll(() => {
    vi.restoreAllMocks();
    server.close();
  });

  it('renders login form by default on home route', async () => {
    const { mockRootElement } = await setup('/');

    await act(async () => {
      await waitFor(
        () => {
          expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
          expect(screen.getByPlaceholderText('Enter your password for login')).toBeInTheDocument();
          expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
          expect(screen.getByRole('button', { name: 'Sign up' })).toBeInTheDocument();
          expect(screen.getByText('Home')).toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });

    document.body.removeChild(mockRootElement);
  });

  it('navigates to users route and displays user list when logged in', async () => {
    await act(async () => {
      useAuthStore.setState({ isLoggedIn: true });
    });

    server.use(
      http.get('http://localhost:8888/.netlify/functions/trpc/getUsers', () => {
        return HttpResponse.json([
          {
            result: {
              data: [
                { id: '1', email: 'user1@example.com' },
                { id: '2', email: 'user2@example.com' },
              ],
            },
          },
        ]);
      })
    );

    const { mockRootElement } = await setup('/');

    await act(async () => {
      await waitFor(() => {
        expect(screen.getByText('Users')).toBeInTheDocument();
      });
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Users'));
    });

    await act(async () => {
      await waitFor(
        () => {
          expect(screen.getByText('User List')).toBeInTheDocument();
          expect(screen.getByText('user1@example.com')).toBeInTheDocument();
          expect(screen.getByText('user2@example.com')).toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });

    document.body.removeChild(mockRootElement);
  });

  it('redirects to home when accessing users route while not logged in', async () => {
    const { history, mockRootElement } = await setup('/users');

    await act(async () => {
      await waitFor(
        () => {
          expect(history.location.pathname).toBe('/');
          expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
        },
        { timeout: 2000 }
      );
    });

    document.body.removeChild(mockRootElement);
  });
});