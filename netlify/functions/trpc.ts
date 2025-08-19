import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import type { HandlerEvent, HandlerResponse } from '@netlify/functions';
import { appRouter } from '../../server/trpc';
import { PrismaClient } from '@prisma/client';

// Create a single PrismaClient instance with connection pooling optimized
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  log: ['error'], // Log errors only to reduce noise
});

// Handle Prisma client disconnection on process exit
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
});

export const handler = async (event: HandlerEvent): Promise<HandlerResponse> => {
  const queryString = event.queryStringParameters
    ? new URLSearchParams(event.queryStringParameters as Record<string, string>).toString()
    : '';
  const path = event.path.replace('/.netlify/functions/trpc', '/trpc');
  const url = `https://${event.headers.host || 'localhost:8888'}${path}${queryString ? `?${queryString}` : ''}`;

  const headers = Object.fromEntries(
    Object.entries(event.headers || {}).filter(([, value]) => value !== undefined)
  ) as Record<string, string>;

  const corsHeaders = {
    'Access-Control-Allow-Origin': process.env.APP_URL || 'http://localhost:5173',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  // Handle CORS preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: corsHeaders,
      body: '',
    };
  }

  try {
    const response = await fetchRequestHandler({
      endpoint: '/trpc',
      req: new Request(url, {
        method: event.httpMethod,
        headers,
        body: event.httpMethod !== 'GET' && event.body ? event.body : undefined,
      }),
      router: appRouter,
      createContext: () => ({ prisma }),
      onError: ({ error, path }) => {
        console.error(`tRPC error on path "${path}":`, error);
      },
    });

    return {
      statusCode: response.status,
      headers: { ...Object.fromEntries(response.headers), ...corsHeaders },
      body: await response.text(),
    };
  } catch (error) {
    console.error('Handler error:', error);
    return {
      statusCode: 500,
      headers: { 'content-type': 'application/json', ...corsHeaders },
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  } finally {
    // Ensure Prisma connection is reused, not closed
    // No explicit disconnect needed in Netlify functions due to connection pooling
  }
};