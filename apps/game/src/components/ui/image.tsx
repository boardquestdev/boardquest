import React from 'react';

export interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number | string;
  height?: number | string;
  priority?: boolean;
  unoptimized?: boolean;
  sizes?: string;
}

export const Image: React.FC<ImageProps> = ({
  src,
  alt,
  fill,
  width,
  height,
  className = '',
  style,
  priority,
  unoptimized: _unoptimized,
  sizes: _sizes,
  ...props
}) => {
  const fillClass = fill ? 'absolute inset-0 w-full h-full' : '';
  return (
    <img
      src={src}
      alt={alt}
      width={!fill ? width : undefined}
      height={!fill ? height : undefined}
      className={`${fillClass} ${className}`.trim()}
      style={style}
      loading={priority ? 'eager' : 'lazy'}
      {...props}
    />
  );
};

export default Image;
