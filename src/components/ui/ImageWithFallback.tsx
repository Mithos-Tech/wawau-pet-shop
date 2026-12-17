import { useState } from 'react';
import { PawPrint, Scissors, ShoppingBag, Sparkles } from 'lucide-react';
import type { PastelTone } from '@/src/config/brand';
import { cn } from '@/src/lib/format';

type VisualVariant = 'default' | 'product' | 'team' | 'blog' | 'hero-before' | 'hero-after';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  fallbackLabel?: string;
  pastel?: PastelTone;
  variant?: VisualVariant;
  priority?: boolean;
  sizes?: string;
  aspectRatio?: string;
  className?: string;
  imgClassName?: string;
}

const pastelBackgrounds: Record<PastelTone, string> = {
  lila: 'bg-gradient-to-br from-[#F3E4FA] via-[#E8C8F5] to-[#DCD6FA]',
  durazno: 'bg-gradient-to-br from-[#FFF0E2] via-[#FFD9B8] to-[#F7D1CA]',
  menta: 'bg-gradient-to-br from-[#E7FAEA] via-[#CDF5D3] to-[#C8ECE9]',
};

function HeroDogArtwork({ state }: { state: 'before' | 'after' }) {
  const isBefore = state === 'before';
  return (
    <div
      className={cn(
        'relative flex h-full w-full items-center justify-center overflow-hidden select-none',
        isBefore
          ? 'bg-gradient-to-br from-[#FDE7D4] via-[#FFD9B8] to-[#EBD8F3]'
          : 'bg-gradient-to-br from-[#E8C8F5] via-[#DCD9FA] to-[#CDF5D3]',
      )}
    >
      <svg
        viewBox="0 0 800 600"
        className="h-full w-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${state}`} cx="50%" cy="48%" r="44%">
            <stop offset="0%" stopColor={isBefore ? '#FFF7EE' : '#FFFFFF'} stopOpacity="0.85" />
            <stop offset="100%" stopColor={isBefore ? '#FFD9B8' : '#E8C8F5'} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="400" cy="295" r="235" fill={`url(#glow-${state})`} />

        {isBefore ? (
          <>
            <circle cx="230" cy="185" r="8" fill="#5B5880" fillOpacity="0.22" />
            <circle cx="575" cy="210" r="11" fill="#5B5880" fillOpacity="0.18" />
            <path d="M210 385 Q245 360 275 390" stroke="#5B5880" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.28" />
            <path d="M535 370 Q560 350 585 378" stroke="#5B5880" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.28" />
          </>
        ) : (
          <>
            <path d="M240 165 L246 181 L262 187 L246 193 L240 209 L234 193 L218 187 L234 181 Z" fill="#5C5AE0" fillOpacity="0.35" />
            <path d="M570 190 L574 202 L586 206 L574 210 L570 222 L566 210 L554 206 L566 202 Z" fill="#FCC03C" />
            <circle cx="265" cy="360" r="9" fill="#FFFFFF" fillOpacity="0.7" />
            <circle cx="545" cy="340" r="13" fill="#FFFFFF" fillOpacity="0.7" />
          </>
        )}

        <g transform="translate(400 315)">
          <ellipse cx="0" cy="148" rx="138" ry="20" fill="#1F1B4E" fillOpacity="0.1" />
          {isBefore ? (
            <path
              d="M-95 140 C-112 75 -92 15 -58 -10 C-72 -58 -52 -118 0 -122 C52 -118 72 -58 58 -10 C92 15 112 75 95 140 Z"
              fill="#D4B7A1"
              stroke="#1F1B4E"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M-90 140 C-102 74 -84 16 -54 -8 C-64 -54 -48 -114 0 -116 C48 -114 64 -54 54 -8 C84 16 102 74 90 140 Z"
              fill="#FFF9F3"
              stroke="#1F1B4E"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          )}

          {isBefore ? (
            <>
              <path d="M-52 -78 C-98 -68 -116 -12 -90 22 C-72 28 -58 6 -52 -24" fill="#B89378" stroke="#1F1B4E" strokeWidth="4" strokeLinejoin="round" />
              <path d="M52 -78 C102 -64 114 -4 84 26 C66 28 56 4 52 -24" fill="#B89378" stroke="#1F1B4E" strokeWidth="4" strokeLinejoin="round" />
              <path d="M-24 -118 L-34 -142 L-8 -124 L6 -146 L18 -122 L38 -136 L26 -112" fill="#D4B7A1" stroke="#1F1B4E" strokeWidth="3.5" strokeLinejoin="round" />
            </>
          ) : (
            <>
              <path d="M-50 -74 C-88 -62 -98 -8 -78 18 C-62 22 -52 2 -48 -24" fill="#E8C8F5" stroke="#1F1B4E" strokeWidth="4" strokeLinejoin="round" />
              <path d="M50 -74 C88 -62 98 -8 78 18 C62 22 52 2 48 -24" fill="#E8C8F5" stroke="#1F1B4E" strokeWidth="4" strokeLinejoin="round" />
              <path d="M-46 -6 Q0 24 46 -6 L24 34 L0 20 L-24 34 Z" fill="#5C5AE0" stroke="#1F1B4E" strokeWidth="3.5" strokeLinejoin="round" />
            </>
          )}

          {isBefore ? (
            <>
              <path d="M-28 -82 Q-8 -64 8 -80 Q22 -64 34 -78" stroke="#1F1B4E" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <circle cx="-22" cy="-58" r="5.5" fill="#1F1B4E" />
              <circle cx="22" cy="-58" r="5.5" fill="#1F1B4E" />
              <ellipse cx="0" cy="-38" rx="11" ry="8" fill="#1F1B4E" />
              <path d="M-12 -22 Q0 -26 12 -20" stroke="#1F1B4E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <ellipse cx="-38" cy="76" rx="16" ry="11" fill="#8C6D56" fillOpacity="0.45" />
              <ellipse cx="32" cy="96" rx="13" ry="9" fill="#8C6D56" fillOpacity="0.4" />
            </>
          ) : (
            <>
              <circle cx="-22" cy="-58" r="6" fill="#1F1B4E" />
              <circle cx="-20" cy="-60" r="2" fill="#FFFFFF" />
              <circle cx="22" cy="-58" r="6" fill="#1F1B4E" />
              <circle cx="24" cy="-60" r="2" fill="#FFFFFF" />
              <ellipse cx="0" cy="-38" rx="11" ry="8" fill="#1F1B4E" />
              <path d="M-16 -24 Q0 -10 16 -24" stroke="#1F1B4E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <circle cx="-38" cy="-42" r="8" fill="#FFD9B8" fillOpacity="0.9" />
              <circle cx="38" cy="-42" r="8" fill="#FFD9B8" fillOpacity="0.9" />
            </>
          )}
        </g>
      </svg>

      <span
        className={cn(
          'absolute top-5 rounded-full px-3.5 py-1.5 font-mono text-xs font-medium tracking-wide shadow-sm',
          isBefore
            ? 'left-5 bg-surface/90 text-ink border border-border'
            : 'right-5 bg-ink text-surface',
        )}
      >
        {isBefore ? 'Antes' : 'Después'}
      </span>
    </div>
  );
}

export function ImageWithFallback({
  src,
  alt,
  fallbackLabel,
  pastel = 'lila',
  variant = 'default',
  priority = false,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  aspectRatio,
  className,
  imgClassName,
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);

  const wrapperStyle = aspectRatio ? { aspectRatio } : undefined;

  if (variant === 'hero-before' && (hasError || !src)) {
    return (
      <div
        className={cn('relative h-full w-full overflow-hidden', className)}
        style={wrapperStyle}
        role="img"
        aria-label={alt}
      >
        <HeroDogArtwork state="before" />
      </div>
    );
  }

  if (variant === 'hero-after' && (hasError || !src)) {
    return (
      <div
        className={cn('relative h-full w-full overflow-hidden', className)}
        style={wrapperStyle}
        role="img"
        aria-label={alt}
      >
        <HeroDogArtwork state="after" />
      </div>
    );
  }

  if (hasError || !src) {
    const Icon =
      variant === 'team'
        ? Scissors
        : variant === 'blog'
          ? Sparkles
          : variant === 'product'
            ? ShoppingBag
            : PawPrint;

    return (
      <div
        role="img"
        aria-label={alt}
        style={wrapperStyle}
        className={cn(
          'relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-4 text-center select-none',
          pastelBackgrounds[pastel],
          className,
        )}
      >
        <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-surface/80 text-ink shadow-sm border border-surface">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        {fallbackLabel ? (
          <span className="font-mono text-xs font-medium text-ink/85 max-w-[18ch] leading-snug">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      style={wrapperStyle}
      className={cn('relative h-full w-full overflow-hidden', pastelBackgrounds[pastel], className)}
    >
      <img
        src={src}
        alt={alt}
        width={800}
        height={600}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        onError={() => setHasError(true)}
        className={cn('h-full w-full object-cover', imgClassName)}
      />
    </div>
  );
}
