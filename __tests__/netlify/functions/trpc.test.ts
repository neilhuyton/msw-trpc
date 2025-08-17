import { describe, it, expect, vi } from "vitest";
import { handler } from "../../../netlify/functions/trpc";
import type { HandlerEvent, HandlerResponse } from "@netlify/functions";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { PrismaClient } from "@prisma/client";
import { appRouter } from "../../../server/trpc";

// Mock PrismaClient
vi.mock("@prisma/client", () => {
  const mockPrisma = {
    user: {
      findMany: vi.fn(),
    },
    $connect: vi.fn(async () => {}),
    $disconnect: vi.fn(async () => {}),
  };
  return {
    PrismaClient: vi.fn(() => mockPrisma),
  };
});

// Mock fetchRequestHandler
vi.mock("@trpc/server/adapters/fetch", () => ({
  fetchRequestHandler: vi.fn(),
}));

describe("netlify/functions/trpc.ts", () => {
  it("handles valid tRPC getUsers request", async () => {
    // Mock Prisma data
    const mockUsers = [
      {
        id: "27e72eb9-a0ad-4714-bd7a-c148ac1b903e",
        email: "neil.huyton@gmail.com",
        password:
          "$2b$10$3T7JTgXV0uQsQD4jIwE9H.4A8S7L5/sPEbU/x/IaI21ey9rintyZO",
        verificationToken: "42c6b154-c097-4a71-9b34-5b28669ea467",
        isEmailVerified: false,
        resetPasswordToken: null,
        resetPasswordTokenExpiresAt: null,
        createdAt: new Date("2025-08-16T10:40:39.214Z"),
        updatedAt: new Date("2025-08-16T10:40:39.214Z"),
      },
      {
        id: "fb208768-1bf8-4f8d-bcad-1f94c882ed93",
        email: "hi@neilhuyton.com",
        password:
          "$2b$10$RBmt.5/HTA/qk5Y47NYgvuZ5TA0AurgAUy0vDeytiUKsvZUeR.lrG",
        verificationToken: null,
        isEmailVerified: true,
        resetPasswordToken: null,
        resetPasswordTokenExpiresAt: null,
        createdAt: new Date("2025-08-16T19:57:56.561Z"),
        updatedAt: new Date("2025-08-16T19:58:22.721Z"),
      },
    ];
    const mockPrisma = new (vi.mocked(PrismaClient))();
    vi.mocked(mockPrisma.user.findMany).mockResolvedValue(mockUsers);

    // Mock fetchRequestHandler response
    const mockResponse = new Response(
      JSON.stringify([{ result: { data: mockUsers } }]),
      {
        status: 200,
        headers: { "content-type": "application/json" },
        statusText: "OK",
      }
    );
    vi.mocked(fetchRequestHandler).mockResolvedValue(mockResponse);

    // Simulate Netlify HandlerEvent for getUsers
    const event: HandlerEvent = {
      httpMethod: "GET",
      path: "/.netlify/functions/trpc/getUsers",
      headers: { host: "localhost:9999", "content-type": "application/json" },
      queryStringParameters: { batch: "1", input: "{}" },
      body: null,
      rawUrl:
        "https://localhost:9999/.netlify/functions/trpc/getUsers?batch=1&input=%7B%7D",
      rawQuery: "batch=1&input=%7B%7D",
      multiValueHeaders: {
        host: ["localhost:9999"],
        "content-type": ["application/json"],
      },
      multiValueQueryStringParameters: { batch: ["1"], input: ["{}"] },
      isBase64Encoded: false,
    };

    // Call the handler
    const response: HandlerResponse = await handler(event);

    // Verify response
    expect(response).toEqual({
      statusCode: 200,
      headers: expect.objectContaining({
        "content-type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      }),
      body: JSON.stringify([{ result: { data: mockUsers } }]),
    });

    // Verify fetchRequestHandler was called with correct arguments
    expect(fetchRequestHandler).toHaveBeenCalledWith({
      endpoint: "/trpc",
      req: expect.any(Request),
      router: appRouter,
      createContext: expect.any(Function),
      onError: expect.any(Function),
    });

    // Verify the Request object
    const calledRequest = vi.mocked(fetchRequestHandler).mock.calls[0][0]
      .req as Request;
    expect(calledRequest.url).toBe(
      "https://localhost:9999/trpc/getUsers?batch=1&input=%7B%7D"
    );
    expect(calledRequest.method).toBe("GET");
    expect(calledRequest.headers.get("content-type")).toBe("application/json");

    // Verify Prisma disconnect was called
    expect(mockPrisma.$disconnect).toHaveBeenCalled();
  });

  it("handles tRPC error and returns 500 status", async () => {
    // Mock Prisma client
    const mockPrisma = new (vi.mocked(PrismaClient))();
    vi.mocked(mockPrisma.$connect).mockResolvedValue(undefined);

    // Mock fetchRequestHandler to throw an error
    vi.mocked(fetchRequestHandler).mockRejectedValue(new Error("tRPC error"));

    // Simulate Netlify HandlerEvent
    const event: HandlerEvent = {
      httpMethod: "GET",
      path: "/.netlify/functions/trpc/getUsers",
      headers: { host: "localhost:9999" },
      queryStringParameters: null,
      body: null,
      rawUrl: "https://localhost:9999/.netlify/functions/trpc/getUsers",
      rawQuery: "",
      multiValueHeaders: { host: ["localhost:9999"] },
      multiValueQueryStringParameters: null,
      isBase64Encoded: false,
    };

    // Call the handler
    const response: HandlerResponse = await handler(event);

    // Verify error response
    expect(response).toEqual({
      statusCode: 500,
      headers: expect.objectContaining({
        "content-type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      }),
      body: JSON.stringify({ error: "Internal server error" }),
    });

    // Verify Prisma disconnect was called
    expect(mockPrisma.$disconnect).toHaveBeenCalled();
  });
});
