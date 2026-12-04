"use client";

import Image from "next/image";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductImage({
  src,
  fallbackSrc,
  alt,
  sizes,
  priority = false,
  className,
}: {
  src: string;
  fallbackSrc: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const imageSrc = failedSrc === src ? fallbackSrc : src;

  return (
    <div className="absolute inset-0">
      {loadedSrc !== imageSrc && (
        <Skeleton className="absolute inset-0 rounded-none bg-[#e6e9df]" />
      )}
      <Image
        src={imageSrc}
        alt={alt}
        fill
        priority={priority}
        unoptimized={imageSrc.startsWith("http")}
        sizes={sizes}
        className={`${className ?? ""} transition-opacity duration-500 ${
          loadedSrc === imageSrc ? "opacity-100" : "opacity-0"
        }`}
        onLoad={() => setLoadedSrc(imageSrc)}
        onError={() => {
          setLoadedSrc(null);
          setFailedSrc(src);
        }}
      />
    </div>
  );
}
