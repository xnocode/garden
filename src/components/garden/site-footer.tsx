/**
 * Copyright (c) 2026 xnocode. All rights reserved.
 * Source-Available License applies. See LICENSE file in repository root.
 */

import { GardenLink } from "./garden-link";

export function SiteFooter({ noteCount }: { noteCount: number }) {
  return (
    <footer className="mt-auto px-6 py-3 text-right text-[11px] text-muted-foreground/60">
      <span>
        {noteCount} notes ·{" "}
        <GardenLink href="/?view=changelog" className="hover:text-muted-foreground transition-colors">
          changelog
        </GardenLink>{" "}
        ·{" "}
        <GardenLink href="/?view=colophon" className="hover:text-muted-foreground transition-colors">
          colophon
        </GardenLink>
      </span>
    </footer>
  );
}
