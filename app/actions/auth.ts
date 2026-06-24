"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/app/generated/prisma/client";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, deleteSession } from "@/lib/session";
import { dashboardPathForRole } from "@/lib/roles";
import {
  LoginSchema,
  StudentRegisterSchema,
  TeacherRegisterSchema,
} from "@/lib/validation";

export type AuthFormState =
  | {
      errors?: Record<string, string[] | undefined>;
      message?: string;
      values?: Record<string, string>;
    }
  | undefined;

function isUniqueConstraintError(error: unknown, target?: string): boolean {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    if (!target) return true;
    const fields = (error.meta?.target as string[] | undefined) ?? [];
    return fields.some((f) => f.toLowerCase().includes(target));
  }
  return false;
}

// ---------------------------------------------------------------------------
// Student registration
// ---------------------------------------------------------------------------
export async function registerStudent(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = StudentRegisterSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { fullName, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { errors: { email: ["This email is already registered."] } };
  }

  const passwordHash = await hashPassword(password);

  let role: "STUDENT" = "STUDENT";
  let userId: string;
  try {
    const user = await prisma.user.create({
      data: { fullName, email, passwordHash, role },
      select: { id: true, role: true },
    });
    userId = user.id;
    role = user.role as "STUDENT";
  } catch (error) {
    if (isUniqueConstraintError(error, "email")) {
      return { errors: { email: ["This email is already registered."] } };
    }
    return { message: "An error occurred while creating your account." };
  }

  await createSession(userId, role);
  redirect(dashboardPathForRole(role));
}

// ---------------------------------------------------------------------------
// Teacher registration (creates User + Teacher + TeacherWallet atomically)
// ---------------------------------------------------------------------------
export async function registerTeacher(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = TeacherRegisterSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    phone: formData.get("phone"),
    wilaya: formData.get("wilaya"),
    specialization: formData.get("specialization"),
    slug: formData.get("slug"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { fullName, email, password, phone, wilaya, specialization, slug } =
    parsed.data;

  // Pre-checks for friendly, field-level errors (DB constraints are the source
  // of truth and are still enforced in the transaction below).
  const [existingUser, existingSlug] = await Promise.all([
    prisma.user.findUnique({ where: { email }, select: { id: true } }),
    prisma.teacher.findUnique({ where: { slug }, select: { id: true } }),
  ]);

  const errors: Record<string, string[]> = {};
  if (existingUser) errors.email = ["This email is already registered."];
  if (existingSlug) errors.slug = ["This slug is already taken."];
  if (Object.keys(errors).length > 0) return { errors };

  const passwordHash = await hashPassword(password);

  let userId: string;
  try {
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { fullName, email, phone, passwordHash, role: "TEACHER" },
        select: { id: true },
      });

      await tx.teacher.create({
        data: {
          userId: created.id,
          slug,
          displayName: fullName,
          specialization,
          wilaya,
          wallet: { create: {} }, // initialize the teacher's wallet
        },
      });

      return created;
    });
    userId = user.id;
  } catch (error) {
    if (isUniqueConstraintError(error, "slug")) {
      return { errors: { slug: ["This slug is already taken."] } };
    }
    if (isUniqueConstraintError(error, "email")) {
      return { errors: { email: ["This email is already registered."] } };
    }
    return { message: "An error occurred while creating your account." };
  }

  await createSession(userId, "TEACHER");
  redirect(dashboardPathForRole("TEACHER"));
}

// ---------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------
export async function login(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true, passwordHash: true, isActive: true },
  });

  // Generic message to avoid leaking which accounts exist.
  if (!user || !user.passwordHash) {
    return { message: "Invalid email or password." };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return { message: "Invalid email or password." };
  }

  if (!user.isActive) {
    return { message: "This account has been disabled." };
  }

  await createSession(user.id, user.role);
  redirect(dashboardPathForRole(user.role));
}

// ---------------------------------------------------------------------------
// Logout
// ---------------------------------------------------------------------------
export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
