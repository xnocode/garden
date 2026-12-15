import { useId } from "react";

/** Clean 3-plane geometric violet crystal mark for xnocode Vault. */
export function VaultMark({ className = "h-[25px] w-[25px]" }: { className?: string }) {
  const uid = useId();
  const gLeft = `${uid}-left`;
  const gRight = `${uid}-right`;
  const gBottom = `${uid}-bottom`;

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gLeft} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EDE9FE" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
        <linearGradient id={gRight} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient id={gBottom} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5B21B6" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
      </defs>

      {/* Top-left bright plane */}
      <path d="M12 2L4.5 9.5L12 13V2Z" fill={`url(#${gLeft})`} />
      {/* Top-right vibrant violet plane */}
      <path d="M12 2L19.5 9.5L12 13V2Z" fill={`url(#${gRight})`} />
      {/* Bottom-left mid-dark plane */}
      <path d="M4.5 9.5L12 22V13L4.5 9.5Z" fill="#7C3AED" />
      {/* Bottom-right deep shadow plane */}
      <path d="M19.5 9.5L12 22V13L19.5 9.5Z" fill={`url(#${gBottom})`} />
      {/* Crisp subtle specular ridge */}
      <path
        d="M12 2.2V13M4.7 9.5L12 13L19.3 9.5"
        stroke="#F5F3FF"
        strokeOpacity="0.35"
        strokeWidth="0.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
