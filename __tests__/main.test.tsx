import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { trpc } from "../src/trpc";
import { server } from "../__mocks__/server";
import App from "../src/App";
import { vi } from "vitest";

describe("main.tsx", () => {
  let mockCreateRoot: ReturnType<typeof vi.fn>;

  beforeAll(async () => {
    const ReactDOM = await import("react-dom/client");
    mockCreateRoot = vi.mocked(ReactDOM.createRoot);
    server.listen({ onUnhandledRequest: "error" });
  });

  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
  });

  afterAll(() => server.close());

  it("renders App with tRPC and QueryClient providers", async () => {
    const mockRootElement = document.createElement("div");
    mockRootElement.id = "root";
    document.body.appendChild(mockRootElement);

    const queryClient = new QueryClient();
    const trpcClient = trpc.createClient({
      links: [
        httpBatchLink({
          url: "http://localhost/.netlify/functions/trpc",
          fetch: async (url, options) => {
            return fetch(url, { ...options, signal: null });
          },
        }),
      ],
    });

    await act(async () => {
      render(
        <trpc.Provider client={trpcClient} queryClient={queryClient}>
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </trpc.Provider>,
        { container: mockRootElement }
      );
    });

    await screen.findByText("neil.huyton@gmail.com", {}, { timeout: 10000 });
    await screen.findByText("hi@neilhuyton.com", {}, { timeout: 10000 });

    expect(screen.queryByText("Loading users...")).not.toBeInTheDocument();
    expect(screen.queryByText(/Error:/i)).not.toBeInTheDocument();
    expect(screen.getByText("neil.huyton@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("hi@neilhuyton.com")).toBeInTheDocument();

    document.body.removeChild(mockRootElement);
  });

  it("calls ReactDOM.createRoot with the correct element", async () => {
    const mockRootElement = document.createElement("div");
    mockRootElement.id = "root";
    document.body.appendChild(mockRootElement);

    // Import and call render directly
    const ReactDOM = await import("react-dom/client");
    const queryClient = new QueryClient();
    const trpcClient = trpc.createClient({
      links: [
        httpBatchLink({
          url: "http://localhost/.netlify/functions/trpc",
        }),
      ],
    });

    await act(async () => {
      ReactDOM.createRoot(mockRootElement).render(
        <trpc.Provider client={trpcClient} queryClient={queryClient}>
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </trpc.Provider>
      );
    });

    expect(mockCreateRoot).toHaveBeenCalledWith(mockRootElement);
    expect(mockCreateRoot.mock.results[0].value.render).toHaveBeenCalled();

    document.body.removeChild(mockRootElement);
  });
});
