// __tests__/App.test.tsx

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { RouterProvider } from '@tanstack/react-router';
import { createMemoryHistory } from '@tanstack/history';
import { router } from '../src/router';
import { server } from '../__mocks__/server';
import '@testing-library/jest-dom';
import { http, HttpResponse } from 'msw';
import { act } from 'react';

describe('App Component with Router', () => {
  const setup = (initialPath: string) => {
    const history = createMemoryHistory({ initialEntries: [initialPath] });
    render(<RouterProvider router={router} history={history} />);
    return { history };
  };

  beforeAll(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    server.listen({ onUnhandledRequest: 'warn' }); // Changed to 'warn' for debugging
  });
  afterEach(() => server.resetHandlers());
  afterAll(() => {
    vi.restoreAllMocks();
    server.close();
  });

  it('renders login and register forms on home route', async () => {
    setup('/');
    await waitFor(
      () => {
        expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Register' })).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter your password for login')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
        expect(screen.getByText('Home')).toBeInTheDocument();
        expect(screen.getByText('Hello')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('navigates to hello route and displays hello message', async () => {
    setup('/');
    await act(async () => {
      fireEvent.click(screen.getByText('Hello'));
    });
    await waitFor(
      () => {
        expect(screen.getByText('hello')).toBeInTheDocument();
        expect(screen.queryByPlaceholderText('Enter your email')).not.toBeInTheDocument();
        expect(screen.queryByPlaceholderText('Enter your email for login')).not.toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('handles user registration on home route', async () => {
    server.use(
      http.post('http://localhost:8888/.netlify/functions/trpc/*', async ({ request, params }) => {
        const body = (await request.json()) as { [key: string]: { id?: number; email: string; password: string } };
        console.log('MSW intercepted:', { method: request.method, url: request.url, body, params });
        const input = body['0'];
        const id = input?.id ?? 0;
        if (params[0] === 'register' && input?.email === 'newuser@example.com') {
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
                code: -32601,
                data: { code: 'NOT_FOUND', httpStatus: 404, path: params[0] },
              },
            },
          ],
          { status: 404 }
        );
      })
    );

    const { history } = setup('/');
    await waitFor(
      () => {
        expect(history.location.pathname).toBe('/'); // Verify we're on the home route
        expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
        target: { value: 'newuser@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
        target: { value: 'password123' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Register' }));
    });
    await waitFor(
      () => {
        expect(history.location.pathname).toBe('/'); // Verify we stay on the home route
        expect(screen.getByText('Registration successful!')).toBeInTheDocument();
        expect(window.alert).toHaveBeenCalledWith('Registration successful!');
      },
      { timeout: 2000 }
    );
  });

  it('handles successful login on home route', async () => {
    server.use(
      http.post('http://localhost:8888/.netlify/functions/trpc/*', async ({ request, params }) => {
        const body = (await request.json()) as { [key: string]: { id?: number; email: string; password: string } };
        console.log('MSW intercepted:', { method: request.method, url: request.url, body, params });
        const input = body['0'];
        const id = input?.id ?? 0;
        if (
          params[0] === 'login' &&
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
                data: { code: 'NOT_FOUND', httpStatus: 404, path: params[0] },
              },
            },
          ],
          { status: 404 }
        );
      })
    );

    setup('/');
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
    });
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Enter your email for login'), {
        target: { value: 'testuser@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Enter your password for login'), {
        target: { value: 'password123' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Login' }));
    });
    await waitFor(
      () => {
        expect(screen.getByText('Login successful!')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('handles invalid login credentials on home route', async () => {
    server.use(
      http.post('http://localhost:8888/.netlify/functions/trpc/*', async ({ request, params }) => {
        const body = (await request.json()) as { [key: string]: { id?: number; email: string; password: string } };
        console.log('MSW intercepted:', { method: request.method, url: request.url, body, params });
        const input = body['0'];
        const id = input?.id ?? 0;
        if (params[0] === 'login') {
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
                data: { code: 'NOT_FOUND', httpStatus: 404, path: params[0] },
              },
            },
          ],
          { status: 404 }
        );
      })
    );

    setup('/');
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
    });
    await act(async () => {
      fireEvent.change(screen.getByPlaceholderText('Enter your email for login'), {
        target: { value: 'wronguser@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText('Enter your password for login'), {
        target: { value: 'wrongpassword' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Login' }));
    });
    await waitFor(
      () => {
        expect(screen.getByText(/Login failed:.*Invalid email or password/i)).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });
});