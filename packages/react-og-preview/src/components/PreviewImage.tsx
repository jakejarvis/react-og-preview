import { useState } from "react";

import { BrokenImageIcon } from "@/components/BrokenImageIcon";
import type { ImageComponentProps, ImageMetadata } from "@/types";

import styles from "./PreviewImage.module.css";

interface PreviewImageProps {
  src: ImageMetadata | string | null | undefined;
  width: number;
  height: number;
  placeholderClassName?: string;
  ImageComponent?: React.ComponentType<ImageComponentProps>;
}

function DefaultImage({ alt, ...props }: ImageComponentProps) {
  return <img alt={alt} {...props} />;
}

function normalizeImage(src: ImageMetadata | string | null | undefined): {
  url: string | null;
  alt: string;
} {
  if (!src) return { url: null, alt: "Preview image" };
  if (typeof src === "string") return { url: src, alt: "Preview image" };
  return { url: src.url, alt: src.alt ?? "Preview image" };
}

export function PreviewImage({
  src,
  width,
  height,
  placeholderClassName,
  ImageComponent = DefaultImage,
}: PreviewImageProps) {
  const { url, alt } = normalizeImage(src);
  // Remember which URL failed, so a new URL gets a fresh attempt
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const hasError = url !== null && failedUrl === url;

  if (url && !hasError) {
    return (
      <ImageComponent
        src={url}
        alt={alt}
        width={width}
        height={height}
        className={styles.image}
        draggable={false}
        loading="lazy"
        onError={() => setFailedUrl(url)}
      />
    );
  }

  return (
    <div className={`${styles.placeholder} ${placeholderClassName ?? ""}`}>
      <BrokenImageIcon className={styles.icon} />
      <span className={styles.srOnly}>No image</span>
    </div>
  );
}
