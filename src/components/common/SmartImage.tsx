import React, { useState } from 'react';

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  aspectRatioClass?: string;
}

// Clean, lightweight SVG placeholder of a modern room silhouette
const DEFAULT_ROOM_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" fill="%23f1f5f9"><rect width="600" height="400" fill="%230f172a"/><g fill="%23334155"><path d="M100 320h400v10H100zM120 180h160v130H120zM320 220h160v90H320z"/></g><g fill="%230d9488"><rect x="140" y="200" width="40" height="40" rx="4"/><rect x="220" y="200" width="40" height="40" rx="4"/><rect x="140" y="250" width="40" height="40" rx="4"/><rect x="220" y="250" width="40" height="40" rx="4"/></g><text x="300" y="360" font-family="sans-serif" font-size="14" font-weight="bold" fill="%2394a3b8" text-anchor="middle">Ảnh phòng thực tế đang cập nhật — HolaStay</text></svg>';

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt = 'Phòng trọ HolaStay',
  className = '',
  fallbackSrc = DEFAULT_ROOM_FALLBACK,
  ...props
}) => {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const displaySrc = error || !src ? fallbackSrc : src;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-100">
      {!loaded && !error && (
        <div className="absolute inset-0 bg-slate-200 animate-pulse pointer-events-none" />
      )}
      <img
        src={displaySrc}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (!error) {
            setError(true);
            setLoaded(true);
          }
        }}
        className={`${className} ${!loaded ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
        {...props}
      />
    </div>
  );
};

export default SmartImage;
