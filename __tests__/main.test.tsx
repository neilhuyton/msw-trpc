// __tests__/main.test.tsx

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, act, waitFor, fireEvent } from '@testing-library/react';
import { RouterProvider } from '@tanstack/react-router';
import { router } from '../src/router';
import { server } from '../__mocks__/server';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import { http, HttpResponse } from 'msw';

describe('main.tsx', () => {
  beforeAll(() => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    server.listen({ onUnhandledRequest: 'warn' });
  });

  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
  });

  afterAll(() => {
    vi.restoreAllMocks();
    server.close();
  });

  it('renders login and register forms on home route', async () => {
    const mockRootElement = document.createElement('div');
    mockRootElement.id = 'root';
    document.body.appendChild(mockRootElement);

    await act(async () => {
      render(<RouterProvider router={router} />, { container: mockRootElement });
    });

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
        expect(screen.getByText('Users')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    document.body.removeChild(mockRootElement);
  });

  it('navigates to users route and displays user list', async () => {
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

    await act(async () => {
      fireEvent.click(screen.getByText('Users'));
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
});