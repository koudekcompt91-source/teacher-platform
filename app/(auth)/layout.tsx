import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-black">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 block text-center text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          Teacher Platform
        </Link>
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
