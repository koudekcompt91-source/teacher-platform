import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Role } from "@/app/generated/prisma/enums";

// Data Access Layer: centralizes session verification + the "who am I" query.
// `cache` dedupes calls within a single render pass.

export const verifySession = cache(async () => {
  const session = await getSession();

  if (!session?.userId) {
    redirect("/login");
  }

  return { userId: session.userId, role: session.role };
});

/**
 * Verifies the session AND that the user holds one of the allowed roles.
 * Redirects unauthorized users to their own dashboard (or /login).
 */
export const requireRole = cache(async (allowed: Role[]) => {
  const session = await verifySession();

  if (!allowed.includes(session.role)) {
    redirect("/login");
  }

  return session;
});

export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session?.userId) return null;

  return prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      avatarUrl: true,
      teacher: {
        select: { id: true, slug: true, displayName: true, wilaya: true },
      },
    },
  });
});
