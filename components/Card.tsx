import { ThemeToggle } from "./theme/ThemeToggle";

export function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-sm">
        <a href="/" className="text-sm font-medium text-link hover:underline">LinkPocket</a>
        <h1 className="mb-6 mt-1">{title}</h1>
        {children}
      </div>
    </main>
  );
}
