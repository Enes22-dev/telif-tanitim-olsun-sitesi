import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/hash";
import { env, isProd } from "@/lib/env";
import { checkLoginRateLimit, recordLoginAttempt } from "@/lib/rate-limit";
import { clientIpFromHeaders, hashIp } from "@/lib/request";
import { recordAudit } from "@/lib/audit";
import type { Role } from "@/generated/prisma/enums";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});

// A bcrypt hash of a random string — compared against when the account does
// not exist, so a missing user costs the same time as a wrong password
// (no user-enumeration by timing).
const DUMMY_HASH =
  "$2b$12$ikI.8blzw3vV.173.Itd.OI07f49l9hKCUQILk5xpSx1uIIHKnlGW";

function ipFromRequest(request: Request): string {
  return clientIpFromHeaders((n) => request.headers.get(n));
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: env.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8, // 8 hours
  },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isProd,
      },
    },
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (raw, request) => {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase().trim();
        const ipHash = hashIp(ipFromRequest(request));

        const gate = await checkLoginRateLimit(email, ipHash);
        if (!gate.allowed) {
          await recordAudit({
            action: "admin.login",
            actorEmail: email,
            result: "FAILURE",
            metadata: { reason: "rate_limited" },
          });
          // Generic error — do not reveal lockout specifics to the client.
          return null;
        }

        const user = await prisma.adminUser.findUnique({ where: { email } });
        // Always run one bcrypt comparison so a missing/disabled account takes
        // the same time as a wrong password.
        const passwordMatches = await verifyPassword(
          parsed.data.password,
          user?.passwordHash ?? DUMMY_HASH,
        );
        const ok = !!user && user.isActive && passwordMatches;

        await recordLoginAttempt(email, ipHash, ok);

        if (!ok || !user) {
          await recordAudit({
            action: "admin.login",
            actorId: user?.id ?? null,
            actorEmail: email,
            result: "FAILURE",
          });
          return null;
        }

        await prisma.adminUser.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        await recordAudit({
          action: "admin.login",
          actorId: user.id,
          actorEmail: user.email,
          result: "SUCCESS",
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt: ({ token, user }) => {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role: Role }).role;
      }
      return token;
    },
    session: ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
});
