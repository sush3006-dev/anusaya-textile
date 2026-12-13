import React, { useState } from 'react';

interface SilkImageProps {
  src: string;
  alt: string;
  fallbackGradient: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  loading?: 'eager' | 'lazy';
  fallbackTitle?: string;
}

export const SilkImage: React.FC<SilkImageProps> = ({
  src,
  alt,
  fallbackGradient,
  className = '',
  imgClassName = '',
  objectPosition = 'center center',
  loading = 'lazy',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: fallbackGradient }}
    >
      {/* Subtle woven silk texture underneath */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(228,183,101,0.18) 0px, rgba(228,183,101,0.18) 1px, transparent 1px, transparent 8px)',
        }}
      />

      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          style={{ objectPosition }}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <div className="mb-3 h-10 w-10 border border-[#E4B765]/70 rotate-45 flex items-center justify-center">
            <div className="h-5 w-5 border border-[#E4B765]/40" />
          </div>
          <span className="font-serif text-lg tracking-wide text-[#F9F1E9]">
            {fallbackTitle || alt}
          </span>
          <span className="mt-1 text-xs text-[#E4B765]">Anusaya Handloom Archive</span>
        </div>
      )}
    </div>
  );
};
