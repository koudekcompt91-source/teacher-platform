import { getCurrentUser, requireRole } from "@/lib/dal";
import { LogoutButton } from "@/app/_components/logout-button";

export default async function TeacherDashboardPage() {
  await requireRole(["TEACHER"]);
  const user = await getCurrentUser();

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-8">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-500">Teacher</p>
          <h1 className="text-2xl font-semibold">
            {user?.teacher?.displayName ?? user?.fullName}
          </h1>
        </div>
        <LogoutButton />
      </header>
      <p className="text-zinc-600 dark:text-zinc-400">
        Signed in as {user?.email}. Public slug:{" "}
        <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
          /{user?.teacher?.slug}
        </code>
        . Dashboard UI is not built yet.
      </p>
    </main>
  );
}
