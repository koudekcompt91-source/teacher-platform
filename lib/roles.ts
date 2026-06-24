import type { Role } from "@/app/generated/prisma/enums";

// Where each role lands after authentication. Imported by both the server
// actions and `proxy.ts`, so it stays dependency-free (type-only import).
export const DASHBOARD_PATHS: Record<Role, string> = {
  ADMIN: "/admin",
  TEACHER: "/teacher/dashboard",
  STUDENT: "/student/dashboard",
};

export function dashboardPathForRole(role: Role): string {
  return DASHBOARD_PATHS[role] ?? "/";
}
