import type { PowerupId } from '../game/config';

export function PowerupIcon({ id, size = 36 }: { id: PowerupId; size?: number }) {
  switch (id) {
    case 'missile':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <path
            d="M26 6L30 10L16 24L11 25L12 20L26 6Z"
            fill="url(#missileGrad)"
            stroke="#fca5a5"
            strokeWidth="1.5"
          />
          <path d="M12 20L7 21L10 26L15 29L16 24" fill="#ef4444" />
          <circle cx="22" cy="14" r="2" fill="#fff" />
          <defs>
            <linearGradient id="missileGrad" x1="11" y1="25" x2="30" y2="6" gradientUnits="userSpaceOnUse">
              <stop stopColor="#991b1b" />
              <stop offset="1" stopColor="#f87171" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'shockwave':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <path
            d="M8 16L18 9V27L8 20H5V16H8Z"
            fill="url(#hornGrad)"
            stroke="#bae6fd"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M22 13C24 15 24 21 22 23" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 10C29.5 14 29.5 22 26 26" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" />
          <path d="M30 7C34.5 12.5 34.5 23.5 30 29" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
          <defs>
            <linearGradient id="hornGrad" x1="5" y1="10" x2="18" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#64748b" />
              <stop offset="0.5" stopColor="#e2e8f0" />
              <stop offset="1" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'nitro':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <path
            d="M20 4L10 19H18L15 32L27 16H19L20 4Z"
            fill="url(#nitroGrad)"
            stroke="#fef08a"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="nitroGrad" x1="10" y1="4" x2="27" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fef08a" />
              <stop offset="1" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <path
            d="M18 5L29 10V18C29 24.5 24.2 29.5 18 31.5C11.8 29.5 7 24.5 7 18V10L18 5Z"
            fill="url(#shieldGrad)"
            stroke="#6ee7b7"
            strokeWidth="1.6"
          />
          <path d="M18 11V25M12 18H24" stroke="#ecfdf5" strokeWidth="2.2" strokeLinecap="round" />
          <defs>
            <linearGradient id="shieldGrad" x1="7" y1="5" x2="29" y2="31" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34d399" />
              <stop offset="1" stopColor="#065f46" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'smoke':
      return (
        <svg viewBox="0 0 36 36" width={size} height={size} fill="none" aria-hidden="true">
          <circle cx="14" cy="20" r="6" fill="#7e22ce" />
          <circle cx="22" cy="19" r="7" fill="#9333ea" />
          <circle cx="18" cy="14" r="6" fill="#c084fc" />
          <circle cx="18" cy="22" r="5" fill="#581c87" />
        </svg>
      );
  }
}
