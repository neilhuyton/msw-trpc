import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { trpc } from "../src/trpc";
import App from "../src/App";
import { server } from "../__mocks__/server";
import "@testing-library/jest-dom";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("App Component", () => {
  it("renders user list from tRPC", async () => {
    const queryClient = new QueryClient();
    const trpcClient = trpc.createClient({
      links: [
        httpBatchLink({
          url: "http://localhost/.netlify/functions/trpc",
          fetch: async (url, options) => {
            console.log("tRPC fetching:", { url: url.toString(), options });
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

    await waitFor(
      () => {
        expect(screen.queryByText("Loading users...")).not.toBeInTheDocument();
        expect(screen.queryByText(/Error:/i)).not.toBeInTheDocument();
      },
      { timeout: 10000 }
    );

    expect(screen.getByText("neil.huyton@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("hi@neilhuyton.com")).toBeInTheDocument();
  });
});
