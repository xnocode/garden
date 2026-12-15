import { useId } from "react";

/** Original tall faceted violet crystal gem mark for xnocode Vault. */
export function VaultMark({ className = "h-[25px] w-[25px]" }: { className?: string }) {
  const uid = useId();
  const gCrown = `${uid}-crown`;
  const gRight = `${uid}-right`;
  const gBase = `${uid}-base`;
  const clip = `${uid}-clip`;

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gCrown} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EDE9FE" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
        <linearGradient id={gRight} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient id={gBase} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5B21B6" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
        {/* Tall, slender faceted crystal silhouette */}
        <clipPath id={clip}>
          <path d="M12.2 1.4c.5 0 1 .2 1.4.6l4.1 4.2c.5.5.8 1.2.8 1.9l.4 5.9c0 .7-.2 1.4-.6 2l-4.2 5.9c-.4.5-1 .8-1.7.7l-3.9-.4c-.7-.1-1.3-.5-1.7-1.1l-2.1-3.6c-.3-.6-.5-1.3-.3-2l1.2-6.5c.1-.7.5-1.3 1-1.8L10.8 2c.4-.4.9-.6 1.4-.6z" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clip})`}>
        {/* Base dark facet */}
        <rect x="0" y="0" width="24" height="24" fill={`url(#${gBase})`} />
        {/* Top-left bright crown facet */}
        <polygon points="0,0 14.5,0 11.2,9.2 0,8.2" fill={`url(#${gCrown})`} />
        {/* Right primary faceted face */}
        <polygon points="14.5,0 24,0 24,24 12.6,24 11.2,9.2" fill={`url(#${gRight})`} />
        {/* Crisp upper-right bevel highlight */}
        <polygon points="14.5,0 24,7.5 11.2,9.2" fill="#C4B5FD" opacity="0.5" />
        {/* Lower-left mid-tone bridge */}
        <polygon points="0,8.2 11.2,9.2 12.6,24 7.5,24 0,15.5" fill="#7C3AED" opacity="0.78" />
      </g>
    </svg>
  );
}
