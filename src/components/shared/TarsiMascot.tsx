import React from 'react';
import { cn } from '../../utils/cn';

interface TarsiMascotProps {
  mood?: 'happy' | 'cheering' | 'listening' | 'proud' | 'love';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * "Tarsi" — our friendly Bohol Philippine Tarsier study buddy!
 * Expressive, warm, crisp vector art that celebrates streaks, lessons, and Mahal's voice notes.
 */
export const TarsiMascot: React.FC<TarsiMascotProps> = ({
  mood = 'happy',
  size = 'md',
  className,
}) => {
  const dim = size === 'sm' ? 'size-12' : size === 'lg' ? 'size-24' : 'size-16';

  return (
    <div className={cn('relative inline-flex shrink-0 items-center justify-center', dim, className)}>
      <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-full drop-shadow-sm" aria-hidden="true">
        {/* Soft sunny backdrop halo */}
        <circle cx="60" cy="62" r="52" fill="#FEF3C7" className="dark:fill-amber-950/60" />

        {/* Cute Tarsier Big Ears */}
        <ellipse cx="22" cy="54" rx="16" ry="20" transform="rotate(-22 22 54)" fill="#D99B66" stroke="#7C4D2B" strokeWidth="3.5" />
        <ellipse cx="23" cy="56" rx="9" ry="12" transform="rotate(-22 23 56)" fill="#F9C5B8" />
        <ellipse cx="98" cy="54" rx="16" ry="20" transform="rotate(22 98 54)" fill="#D99B66" stroke="#7C4D2B" strokeWidth="3.5" />
        <ellipse cx="97" cy="56" rx="9" ry="12" transform="rotate(22 97 56)" fill="#F9C5B8" />

        {/* Head */}
        <ellipse cx="60" cy="64" rx="38" ry="34" fill="#E3AD78" stroke="#7C4D2B" strokeWidth="3.5" />
        {/* Warm cream face mask */}
        <ellipse cx="60" cy="70" rx="30" ry="23" fill="#FDEBD0" />
        {/* Tuft of hair */}
        <path d="M52 32 C54 22, 62 22, 60 31 C65 23, 72 26, 68 33" stroke="#7C4D2B" strokeWidth="3.5" strokeLinecap="round" fill="#E3AD78" />

        {/* Iconic Big Friendly Tarsier Eyes */}
        <circle cx="44" cy="63" r="13.5" fill="#FFFFFF" stroke="#7C4D2B" strokeWidth="3" />
        <circle cx="76" cy="63" r="13.5" fill="#FFFFFF" stroke="#7C4D2B" strokeWidth="3" />

        {mood === 'cheering' || mood === 'proud' ? (
          <>
            <path d="M36 64 Q44 54 52 64" stroke="#3B2314" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M68 64 Q76 54 84 64" stroke="#3B2314" strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="45" cy="63" r="8.2" fill="#3B2314" />
            <circle cx="75" cy="63" r="8.2" fill="#3B2314" />
            <circle cx="48" cy="59.5" r="3" fill="#FFFFFF" />
            <circle cx="78" cy="59.5" r="3" fill="#FFFFFF" />
            <circle cx="42" cy="66" r="1.4" fill="#FFFFFF" />
            <circle cx="72" cy="66" r="1.4" fill="#FFFFFF" />
          </>
        )}

        {/* Rosy Cheeks */}
        <ellipse cx="32" cy="76" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.55" />
        <ellipse cx="88" cy="76" rx="5.5" ry="3.2" fill="#FB7185" opacity="0.55" />

        {/* Nose */}
        <ellipse cx="60" cy="73" rx="3.2" ry="2.2" fill="#7C4D2B" />

        {/* Smile */}
        {mood === 'cheering' || mood === 'proud' ? (
          <path d="M51 79 Q60 90 69 79 Z" fill="#FB7185" stroke="#7C4D2B" strokeWidth="2.8" strokeLinejoin="round" />
        ) : (
          <path d="M52 79 Q60 86 68 79" stroke="#7C4D2B" strokeWidth="3" strokeLinecap="round" fill="none" />
        )}

        {/* Optional mood accessories */}
        {mood === 'love' && (
          <path
            d="M94 26 C94 21, 101 19, 104 24 C107 19, 114 21, 114 26 C114 33, 104 39, 104 39 C104 39, 94 33, 94 26 Z"
            fill="#F43F5E"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        )}
        {mood === 'listening' && (
          <>
            <path d="M18 35 Q12 45 16 55" stroke="#0D9488" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M102 35 Q108 45 104 55" stroke="#0D9488" strokeWidth="3.5" strokeLinecap="round" />
          </>
        )}
        {mood === 'proud' && (
          <path
            d="M92 22 L95 28 L102 29 L97 34 L98 41 L92 38 L86 41 L87 34 L82 29 L89 28 Z"
            fill="#F59E0B"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
};
