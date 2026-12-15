"use client";

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  badge?: string;
  category?: "feature" | "ai" | "core" | "security" | string;
  changes: string[];
}

interface ChangelogViewProps {
  entries: ChangelogEntry[];
}

export function ChangelogView({ entries }: ChangelogViewProps) {
  return (
    <div className="garden-fade-in max-w-[72ch]">
      <header className="mb-8 border-b border-border pb-5">
        <h1 className="font-serif text-3xl sm:text-[2.25rem] font-bold tracking-tight text-heading leading-tight">
          Changelog
        </h1>
        <p className="mt-2 text-[15px] text-muted-foreground">
          Release history and updates across the vault.
        </p>
      </header>

      <div className="divide-y divide-border">
        {entries.map((entry) => (
          <section key={entry.version} className="py-7 first:pt-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-semibold text-garden">
                  {entry.version}
                </span>
                {entry.badge && (
                  <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    {entry.badge}
                  </span>
                )}
              </div>
              <time className="font-mono text-xs text-muted-foreground">
                {entry.date}
              </time>
            </div>

            <h2 className="mt-2 text-lg font-semibold tracking-tight text-heading">
              {entry.title}
            </h2>

            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-muted-foreground marker:text-border">
              {entry.changes.map((change, cIdx) => (
                <li key={cIdx}>{change}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
