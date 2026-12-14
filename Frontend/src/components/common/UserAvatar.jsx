import React, { useState } from 'react';

export function UserAvatar({
  src,
  initials = 'GF',
  alt = 'User avatar',
  className = 'w-9 h-9 rounded-lg bg-[#151E17] border border-[#C6F45B]/35',
  textClassName = 'text-xs font-mono font-medium text-[#C6F45B]',
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div className={`${className} overflow-hidden flex items-center justify-center shrink-0`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailedSrc(src)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className={textClassName}>{initials}</span>
      )}
    </div>
  );
}
