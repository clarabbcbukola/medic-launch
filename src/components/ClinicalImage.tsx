import React, { useState } from 'react';
import { Stethoscope } from 'lucide-react';

interface ClinicalImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const ClinicalImage: React.FC<ClinicalImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
}) => {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#102A43] via-[#0B3B48] to-[#00A896] text-white/90 ${className}`}
      >
        <Stethoscope className="w-6 h-6 opacity-80" />
        {fallbackTitle && (
          <span className="text-[11px] font-medium px-2 text-center opacity-85">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};
