// __tests__/main.test.tsx
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { createMemoryHistory } from '@tanstack/history';
import { router } from '../src/router';
import { server } from '../__mocks__/server';
import '@testing-library/jest-dom';
import { http, HttpResponse } from 'msw';
import { act } from 'react-dom/test-utils';
import { useAuthStore } from '../src/store/authStore';

describe('main.tsx', () => {
  beforeAll(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    server.listen({ onUnhandledRequest: 'warn' });
  });

  afterEach(() => {
    server.resetHandlers();
    useAuthStore.setState({ isLoggedIn: false });
    vi.clearAllMocks();
  });

  afterAll(() => {
    vi.restoreAllMocks();
    server.close();
  });

  it('renders login form by default on home route', async () => {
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

    const mockRootElement = document.createElement('div');
    mockRootElement.id = 'root';
    document.body.appendChild(mockRootElement);

    await act(async () => {
      render(<RouterProvider router={router} />, { container: mockRootElement });
    });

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

    document.body.removeChild(mockRootElement);
  });

  it('navigates to users route and displays user list when logged in', async () => {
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

    await act(async () => {
      useAuthStore.setState({ isLoggedIn: true });
    });

    const mockRootElement = document.createElement('div');
    mockRootElement.id = 'root';
    document.body.appendChild(mockRootElement);

    await act(async () => {
      render(<RouterProvider router={router} />, { container: mockRootElement });
    });

    await waitFor(() => {
      expect(screen.getByText('Users')).toBeInTheDocument();
    });

    await act(async () => {
      await fireEvent.click(screen.getByText('Users'));
    });

    await waitFor(
      () => {
        expect(screen.getByText('User List')).toBeInTheDocument();
        expect(screen.getByText('user1@example.com')).toBeInTheDocument();
        expect(screen.getByText('user2@example.com')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    document.body.removeChild(mockRootElement);
  });

  it('redirects to home when accessing users route while not logged in', async () => {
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

    const mockRootElement = document.createElement('div');
    mockRootElement.id = 'root';
    document.body.appendChild(mockRootElement);

    const history = createMemoryHistory({ initialEntries: ['/users'] });
    const testRouter = createRouter({
      ...router.options,
      history,
      routeTree: router.routeTree,
    });

    await act(async () => {
      render(<RouterProvider router={testRouter} />, { container: mockRootElement });
    });

    await waitFor(
      () => {
        expect(history.location.pathname).toBe('/');
        expect(screen.getByPlaceholderText('Enter your email for login')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    document.body.removeChild(mockRootElement);
  });
});