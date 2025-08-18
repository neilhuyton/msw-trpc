import { initTRPC } from "@trpc/server";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import bcrypt from "bcrypt";

const t = initTRPC.context<{ prisma: PrismaClient }>().create();

export const appRouter = t.router({
  getUsers: t.procedure.query(async ({ ctx }) => {
    return ctx.prisma.user.findMany();
  }),
  register: t.procedure
    .input(
      z.object({
        email: z.string().email({ message: "Invalid email address" }),
        password: z
          .string()
          .min(8, { message: "Password must be at least 8 characters" }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;

      const existingUser = await ctx.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new Error("Email already registered");
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await ctx.prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          verificationToken: crypto.randomUUID(),
          isEmailVerified: false,
        },
      });

      return { id: user.id, email: user.email };
    }),
  login: t.procedure
    .input(
      z.object({
        email: z.string().email({ message: "Invalid email address" }),
        password: z
          .string()
          .min(8, { message: "Password must be at least 8 characters" }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;

      const user = await ctx.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new Error("Invalid email or password");
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error("Invalid email or password");
      }

      return { id: user.id, email: user.email };
    }),
});

export type AppRouter = typeof appRouter;
