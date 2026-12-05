import React, { useState } from 'react';
import { Tractor } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = 'w-full h-48 object-cover',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} bg-[#EDF4EE] flex flex-col items-center justify-center p-4 text-center border-b border-[#DCE6DC]`}
      >
        <Tractor className="w-8 h-8 text-[#14532D] mb-2" />
        <span className="text-xs font-medium text-[#4A5D4E] line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
