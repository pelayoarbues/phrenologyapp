import type { HTMLAttributeReferrerPolicy } from 'react';

interface OptimizedPictureProps {
  jpgSrc: string;
  webpSrc: string;
  webpSrcSet?: string;
  sizes?: string;
  alt: string;
  width: number;
  height: number;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  className?: string;
  imgClassName?: string;
  referrerPolicy?: HTMLAttributeReferrerPolicy;
  onError?: () => void;
}

export function OptimizedPicture({
  jpgSrc,
  webpSrc,
  webpSrcSet,
  sizes,
  alt,
  width,
  height,
  loading = 'lazy',
  fetchPriority,
  className,
  imgClassName,
  referrerPolicy = 'no-referrer',
  onError,
}: OptimizedPictureProps) {
  return (
    <picture className={className ? `block ${className}` : 'block'}>
      <source type="image/webp" srcSet={webpSrcSet ?? webpSrc} sizes={sizes} />
      <img
        src={jpgSrc}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        referrerPolicy={referrerPolicy}
        onError={onError}
        className={imgClassName}
      />
    </picture>
  );
}
