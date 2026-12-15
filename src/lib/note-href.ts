/** Convert a vault relative path (e.g. "Essays/on-thinking.md") into a clean URL path ("/Essays/on-thinking"). */
export function pathToNoteHref(notePath: string, hash?: string): string {
  const clean = notePath.replace(/^\/+/, "").replace(/\.md$/i, "");
  const encoded = clean
    .split("/")
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join("/");
  const base = encoded ? `/${encoded}` : "/";
  return hash ? `${base}#${hash}` : base;
}
