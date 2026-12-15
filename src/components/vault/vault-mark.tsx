import { useId } from "react";

/** Original smooth-edged faceted violet crystal mark for xnocode Vault. */
export function VaultMark({ className = "h-[25px] w-[25px]" }: { className?: string }) {
  const uid = useId();
  const gLight = `${uid}-light`;
  const gMid = `${uid}-mid`;
  const gDeep = `${uid}-deep`;
  const clip = `${uid}-clip`;

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gLight} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
        <linearGradient id={gMid} x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#9F7AEA" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient id={gDeep} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5B21B6" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
        <clipPath id={clip}>
          <path d="M10.4 2.1c.9-.6 2-.6 2.9 0l4.6 3.1c.8.5 1.4 1.4 1.6 2.3l1.1 5.1c.2 1-.1 2-.7 2.8l-4.2 5.3c-.7.9-1.8 1.4-2.9 1.3l-4.3-.3c-1.1-.1-2-.7-2.6-1.6l-2.6-4.2c-.5-.8-.7-1.9-.4-2.8l1.6-5.5c.3-.9.9-1.7 1.7-2.2l4.2-3.3z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clip})`}>
        {/* Base deep violet fill */}
        <rect x="0" y="0" width="24" height="24" fill={`url(#${gDeep})`} />
        {/* Top-left bright facet */}
        <polygon points="0,0 18,0 11,10.5 0,8" fill={`url(#${gLight})`} />
        {/* Right primary facet */}
        <polygon points="18,0 24,0 24,24 12.5,24 11,10.5" fill={`url(#${gMid})`} />
        {/* Subtle center-left mid facet */}
        <polygon points="0,8 11,10.5 12.5,24 6,24 0,16" fill="#7C3AED" opacity="0.72" />
      </g>
    </svg>
  );
}
