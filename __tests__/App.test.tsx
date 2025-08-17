import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { trpc } from '../src/trpc';
import App from '../src/App';
import { server } from '../__mocks__/server';
import '@testing-library/jest-dom';
import { http, HttpResponse } from 'msw';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('App Component', () => {
  const setup = () => {
    const queryClient = new QueryClient();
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

  it('renders user list from tRPC', async () => {
    setup();
    await waitFor(
      () => {
        expect(screen.queryByText('Loading users...')).not.toBeInTheDocument();
        expect(screen.queryByText(/Error:/i)).not.toBeInTheDocument();
      },
      { timeout: 10000 }
    );

    expect(screen.getByText('neil.huyton@gmail.com')).toBeInTheDocument();
    expect(screen.getByText('hi@neilhuyton.com')).toBeInTheDocument();
  });

  it('handles user registration', async () => {
    server.use(
      http.post('http://localhost/.netlify/functions/trpc', async ({ request }) => {
        const body = (await request.json()) as unknown;
        const json = body as { json: { path: string; input: { email: string; password: string } } };
        if (json.json?.path === 'register' && json.json.input.email === 'newuser@example.com') {
          return HttpResponse.json({
            result: { data: { id: 'new-user-id', email: 'newuser@example.com' } },
          });
        }
        return HttpResponse.json({ error: { message: 'Procedure not found', code: 'NOT_FOUND' } }, { status: 404 });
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
    fireEvent.click(screen.getByText('Register'));

    await waitFor(() => {
      expect(screen.getByText('neil.huyton@gmail.com')).toBeInTheDocument();
    });
  });
});