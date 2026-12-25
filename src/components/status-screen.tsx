import type { ReactNode } from "react";

/** Full-page message (error / not found) with our look (issue #113, U2). */
export function StatusScreen({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-4 px-6 py-12">
      <p className="font-heading text-sm font-semibold text-primary">
        Vitrine 3D
      </p>
      <h1 className="font-heading text-3xl font-bold tracking-tight font-stretch-semi-expanded">
        {title}
      </h1>
      <div className="text-muted-foreground">{children}</div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </main>
  );
}
