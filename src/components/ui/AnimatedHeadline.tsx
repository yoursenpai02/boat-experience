import React from 'react';

interface SplitWordsProps {
  text: string;
  accentIndices?: number[];
  outlineIndices?: number[];
  className?: string;
}

/**
 * Renders masked words tagged with `data-gsap="word"` for GSAP ScrollTrigger entrance.
 * Words remain accessible (`sr-only` clean fallback via aria-label on parent if desired)
 * and gracefully visible if scroll animations are disabled.
 */
export const MaskedWords: React.FC<SplitWordsProps> = ({
  text,
  accentIndices = [],
  outlineIndices = [],
  className = '',
}) => {
  const words = text.split(' ');
  return (
    <span className={className}>
      {words.map((word, idx) => {
        const isAccent = accentIndices.includes(idx);
        const isOutline = outlineIndices.includes(idx);
        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0"
          >
            <span
              data-gsap="word"
              className={`inline-block will-change-transform ${
                isAccent ? 'text-[#E31E24]' : isOutline ? 'text-outline-white' : ''
              }`}
            >
              {word}
            </span>
          </span>
        );
      })}
    </span>
  );
};
