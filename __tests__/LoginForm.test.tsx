// __tests__/LoginForm.test.tsx
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from '../src/trpc';
import LoginForm from '../src/components/LoginForm';
import { server } from '../__mocks__/server';
import '@testing-library/jest-dom';
import { http, HttpResponse } from 'msw';
import { useAuthStore } from '../src/store/authStore';

describe('LoginForm Component', () => {
  const setup = (onSwitchToRegister = vi.fn()) => {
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
            console.log('tRPC fetching:', { url: url.toString(), options });
            return fetch(url, { ...options, signal: null });
          },
        }),
      ],
    });

    render(
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <LoginForm onSwitchToRegister={onSwitchToRegister} />
        </QueryClientProvider>
      </trpc.Provider>
    );

    return { queryClient, onSwitchToRegister };
  };

  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  it('renders login form with email, password inputs, and submit button', () => {
    setup();
    expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your password for login')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign up' })).toBeInTheDocument();
  });

  it('handles successful login and updates auth state', async () => {
    server.use(
      http.post('http://localhost:8888/.netlify/functions/trpc/:procedure', async ({ request, params }) => {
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
                code: -32601,
                data: { code: 'NOT_FOUND', httpStatus: 404, path: 'login' },
              },
            },
          ],
          { status: 404 }
        );
      })
    );

    setup();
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
        expect(useAuthStore.getState().isLoggedIn).toBe(true);
      },
      { timeout: 2000 }
    );
  });

  it('displays error message on invalid login credentials', async () => {
    server.use(
      http.post('http://localhost:8888/.netlify/functions/trpc/:procedure', async ({ request, params }) => {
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
                  code: -32001,
                  data: { code: 'UNAUTHORIZED', httpStatus: 401, path: 'login' },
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
                code: -32601,
                data: { code: 'NOT_FOUND', httpStatus: 404, path: 'login' },
              },
            },
          ],
          { status: 404 }
        );
      })
    );

    setup();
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

  it('switches to register form when sign up button is clicked', () => {
    const { onSwitchToRegister } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }));
    expect(onSwitchToRegister).toHaveBeenCalled();
  });
});