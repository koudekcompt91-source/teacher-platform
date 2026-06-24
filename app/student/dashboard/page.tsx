import { getCurrentUser, requireRole } from "@/lib/dal";
import { LogoutButton } from "@/app/_components/logout-button";

export default async function StudentDashboardPage() {
  await requireRole(["STUDENT"]);
  const user = await getCurrentUser();

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-8">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-500">Student</p>
          <h1 className="text-2xl font-semibold">{user?.fullName}</h1>
        </div>
        <LogoutButton />
      </header>
      <p className="text-zinc-600 dark:text-zinc-400">
        Signed in as {user?.email}. Dashboard UI is not built yet.
      </p>
    </main>
  );
}
