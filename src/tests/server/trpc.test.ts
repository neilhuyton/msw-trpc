import { describe, it, expect, vi } from 'vitest';
import { appRouter } from '../../../server/trpc';
import { PrismaClient } from '@prisma/client';

// Mock PrismaClient
vi.mock('@prisma/client', () => {
  const mockPrisma = {
    user: {
      findMany: vi.fn(),
    },
  };
  return {
    PrismaClient: vi.fn(() => mockPrisma),
  };
});

describe('server/trpc.ts', () => {
  it('initializes appRouter with getUsers procedure', async () => {
    // Verify appRouter is defined
    expect(appRouter).toBeDefined();
    expect(appRouter).toHaveProperty('getUsers');

    // Get the mocked Prisma client
    const mockPrisma = new (vi.mocked(PrismaClient))();

    // Mock the user.findMany method to return sample data
    const mockUsers = [
      {
        id: '1',
        email: 'user1@example.com',
        password: 'password1',
        verificationToken: null,
        isEmailVerified: false,
        resetPasswordToken: null,
        resetPasswordTokenExpiresAt: null,
        createdAt: new Date('2025-01-01T00:00:00Z'),
        updatedAt: new Date('2025-01-01T00:00:00Z'),
      },
      {
        id: '2',
        email: 'user2@example.com',
        password: 'password2',
        verificationToken: null,
        isEmailVerified: false,
        resetPasswordToken: null,
        resetPasswordTokenExpiresAt: null,
        createdAt: new Date('2025-01-02T00:00:00Z'),
        updatedAt: new Date('2025-01-02T00:00:00Z'),
      },
    ];
    vi.mocked(mockPrisma.user.findMany).mockResolvedValue(mockUsers);

    // Create a caller with the mocked Prisma context
    const caller = appRouter.createCaller({ prisma: mockPrisma });

    // Call the getUsers procedure
    const result = await caller.getUsers();

    // Verify the result
    expect(result).toEqual(mockUsers);

    // Verify that prisma.user.findMany was called
    expect(mockPrisma.user.findMany).toHaveBeenCalled();
  });
});