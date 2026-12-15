/** Original multi-faceted violet crystal mark for xnocode Vault. */
export function VaultMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Top highlight facet */}
      <polygon points="12,1.5 18.5,7 12,10.5 5.5,7" fill="#C4B5FD" />
      {/* Left mid-tone facet */}
      <polygon points="5.5,7 12,10.5 12,22.5 4.5,14.5" fill="#A78BFA" />
      {/* Right rich violet facet */}
      <polygon points="18.5,7 19.5,14.5 12,22.5 12,10.5" fill="#7C3AED" />
      {/* Subtle top-right bevel */}
      <polygon points="12,1.5 18.5,7 19.5,14.5 15.5,8.5" fill="#8B5CF6" opacity="0.55" />
    </svg>
  );
}
