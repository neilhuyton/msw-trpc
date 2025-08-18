// __tests__/App.test.tsx

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from '../src/trpc';
import App from '../src/App';
import { server } from '../__mocks__/server';
import '@testing-library/jest-dom';
import { http, HttpResponse } from 'msw';

describe('App Component', () => {
  const setup = () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    const trpcClient = trpc.createClient({
      links: [
        httpBatchLink({
          url: 'http://localhost/.netlify/functions/trpc',
          fetch: async (url, options) => {
            console.log('tRPC fetching:', { url: url.toString(), options });
            return fetch(url, { ...options, signal: null });
          },
        }),
      ],
    });

    render(
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </trpc.Provider>
    );

    return { queryClient };
  };

  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  it('renders user list and forms from tRPC', async () => {
    setup();
    await waitFor(
      () => {
        expect(screen.queryByText('Loading users...')).not.toBeInTheDocument();
        expect(screen.queryByText(/Error:/i)).not.toBeInTheDocument();
        expect(screen.getByText('User Management')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Register' })).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your password for login')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
        expect(screen.getByText('neil.huyton@gmail.com')).toBeInTheDocument();
        expect(screen.getByText('hi@neilhuyton.com')).toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });

  it('handles user registration', async () => {
    server.use(
      http.post('http://localhost/.netlify/functions/trpc/:procedure', async ({ request, params }) => {
        const body = (await request.json()) as { [key: string]: { id?: number; email: string; password: string } };
        console.log('MSW intercepted:', { method: request.method, url: request.url, body, params });
        const input = body['0'];
        const id = input?.id ?? 0;
        if (params.procedure === 'register' && input?.email === 'newuser@example.com') {
          return HttpResponse.json([
            {
              id,
              result: {
                data: { id: 'new-user-id', email: 'newuser@example.com' },
              },
            },
          ]);
        }
        return HttpResponse.json(
          [
            {
              id,
              error: {
                message: 'Procedure not found',
                code: -32601, // JSON-RPC method not found
                data: { code: 'NOT_FOUND', httpStatus: 404, path: params.procedure },
              },
            },
          ],
          { status: 404 }
        );
      })
    );

    setup();
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'newuser@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));

    await waitFor(
      () => {
        expect(screen.getByText('Registration successful!')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('handles successful login', async () => {
    server.use(
      http.post('http://localhost/.netlify/functions/trpc/:procedure', async ({ request, params }) => {
        const body = (await request.json()) as { [key: string]: { id?: number; email: string; password: string } };
        console.log('MSW intercepted:', { method: request.method, url: request.url, body, params });
        const input = body['0'];
        const id = input?.id ?? 0;
        if (
          params.procedure === 'login' &&
          input?.email === 'testuser@example.com' &&
          input?.password === 'password123'
        ) {
          return HttpResponse.json([
            {
              id,
              result: {
                data: { id: 'test-user-id', email: 'testuser@example.com' },
              },
            },
          ]);
        }
        return HttpResponse.json(
          [
            {
              id,
              error: {
                message: 'Procedure not found',
                code: -32601, // JSON-RPC method not found
                data: { code: 'NOT_FOUND', httpStatus: 404, path: 'login' },
              },
            },
          ],
          { status: 404 }
        );
      })
    );

    setup();
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter your password for login')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('Enter your email for login'), {
      target: { value: 'testuser@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password for login'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(
      () => {
        expect(screen.getByText('Login successful!')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('handles invalid login credentials', async () => {
    server.use(
      http.post('http://localhost/.netlify/functions/trpc/:procedure', async ({ request, params }) => {
        const body = (await request.json()) as { [key: string]: { id?: number; email: string; password: string } };
        console.log('MSW intercepted:', { method: request.method, url: request.url, body, params });
        const input = body['0'];
        const id = input?.id ?? 0;
        if (params.procedure === 'login') {
          return HttpResponse.json(
            [
              {
                id,
                error: {
                  message: 'Invalid email or password',
                  code: -32001, // JSON-RPC server error
                  data: {
                    code: 'UNAUTHORIZED',
                    httpStatus: 401,
                    path: 'login',
                  },
                },
              },
            ],
            { status: 401 }
          );
        }
        return HttpResponse.json(
          [
            {
              id,
              error: {
                message: 'Procedure not found',
                code: -32601, // JSON-RPC method not found
                data: { code: 'NOT_FOUND', httpStatus: 404, path: 'login' },
              },
            },
          ],
          { status: 404 }
        );
      })
    );

    setup();
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter your password for login')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('Enter your email for login'), {
      target: { value: 'wronguser@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password for login'), {
      target: { value: 'wrongpassword' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(
      () => {
        expect(screen.getByText(/Login failed:.*Invalid email or password/i)).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });
});