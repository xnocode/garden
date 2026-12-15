import { useId } from "react";

/** 4-petal sculpted violet ribbon star mark for xnocode Vault. */
export function VaultMark({ className = "h-[25px] w-[25px]" }: { className?: string }) {
  const uid = useId();
  const gTopLeft = `${uid}-tl`;
  const gTopRight = `${uid}-tr`;
  const gBotLeft = `${uid}-bl`;
  const gBotRight = `${uid}-br`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gTopLeft} x1="12%" y1="15%" x2="88%" y2="85%">
          <stop offset="0%" stopColor="#F3E8FF" />
          <stop offset="55%" stopColor="#D8B4FE" />
          <stop offset="100%" stopColor="#9333EA" />
        </linearGradient>
        <linearGradient id={gTopRight} x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="60%" stopColor="#7E22CE" />
          <stop offset="100%" stopColor="#581C87" />
        </linearGradient>
        <linearGradient id={gBotLeft} x1="15%" y1="10%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="55%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#E9D5FF" />
        </linearGradient>
        <linearGradient id={gBotRight} x1="20%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#EDE9FE" />
          <stop offset="50%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
      </defs>

      {/* Top-left curved ribbon petal */}
      <path
        d="M32 7C26 7 25 18 19 24C14 29 7 27 7 32C7 35 12 37 18 35C24 33 29 27 32 21C33.5 18 34.5 7 32 7Z"
        fill={`url(#${gTopLeft})`}
      />
      {/* Top-right curved ribbon petal */}
      <path
        d="M32 7C37 7 40 16 45 22C50 28 57 27 57 32C57 36 51 38 45 36C39 34 34 27 32 21C31 18 30 7 32 7Z"
        fill={`url(#${gTopRight})`}
      />
      {/* Bottom-left curved ribbon petal */}
      <path
        d="M7 32C7 37 16 39 21 45C26 51 28 57 33 57C36 57 35 50 33 44C31 38 25 34 19 32C15 30.8 7 29.5 7 32Z"
        fill={`url(#${gBotLeft})`}
      />
      {/* Bottom-right curved ribbon petal */}
      <path
        d="M57 32C57 37 49 41 44 46C39 51 37 57 33 57C30 57 29 49 32 43C35 37 41 34 47 32.5C51 31.5 57 29.5 57 32Z"
        fill={`url(#${gBotRight})`}
      />
    </svg>
  );
}
