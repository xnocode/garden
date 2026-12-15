import { useId } from "react";

/** Original asymmetric 3D faceted violet crystal shard mark for xnocode Vault. */
export function VaultMark({ className = "h-5 w-5" }: { className?: string }) {
  const uid = useId();
  const gTop = `${uid}-top`;
  const gMain = `${uid}-main`;
  const gDark = `${uid}-dark`;

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gTop} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
        <linearGradient id={gMain} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#9F7AEA" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient id={gDark} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5B21B6" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
      </defs>

      {/* Top-left bright crown facet */}
      <polygon points="10.2,1.5 16.4,5.4 10.6,9.2 6.0,6.6" fill={`url(#${gTop})`} />
      {/* Upper-left shoulder facet */}
      <polygon points="6.0,6.6 10.6,9.2 8.2,16.8 3.6,12.8" fill="#8B5CF6" />
      {/* Center-right primary facet */}
      <polygon points="16.4,5.4 20.4,11.6 14.2,19.4 10.6,9.2" fill={`url(#${gMain})`} />
      {/* Center-left bridge facet */}
      <polygon points="10.6,9.2 14.2,19.4 8.2,16.8" fill="#7C3AED" />
      {/* Bottom-left deep shadow facet */}
      <polygon points="3.6,12.8 8.2,16.8 11.4,22.5 5.4,18.4" fill={`url(#${gDark})`} />
      {/* Bottom-right base facet */}
      <polygon points="8.2,16.8 14.2,19.4 11.4,22.5" fill="#4C1D95" />
    </svg>
  );
}
