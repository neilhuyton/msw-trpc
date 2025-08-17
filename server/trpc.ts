// server/trpc.ts
import { initTRPC } from '@trpc/server';
import { PrismaClient } from '@prisma/client';

const t = initTRPC.context<{ prisma: PrismaClient }>().create();

export const appRouter = t.router({
  getUsers: t.procedure.query(async ({ ctx }) => {
    return ctx.prisma.user.findMany();
  }),
});

export type AppRouter = typeof appRouter;