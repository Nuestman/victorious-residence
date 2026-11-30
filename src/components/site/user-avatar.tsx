"use client";

import { useState } from "react";

const palettes = [
  { bg: "#1f3d32", shirt: "#8c6a3d", skin: "#e8c4a2" },
  { bg: "#8c6a3d", shirt: "#1f3d32", skin: "#f0d0b4" },
  { bg: "#2c4a3e", shirt: "#c4a574", skin: "#d9a67c" },
  { bg: "#3e3428", shirt: "#8c6a3d", skin: "#f3d5b8" },
  { bg: "#1c1917", shirt: "#8c6a3d", skin: "#e6c2a0" },
] as const;

function hashName(name: string) {
  let hash = 0;
  for (const char of name) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}

export function userAvatarSrc(name: string): string {
  const palette = palettes[hashName(name) % palettes.length] ?? palettes[0];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <rect width="80" height="80" fill="${palette.bg}"/>
    <circle cx="40" cy="30" r="14" fill="${palette.skin}"/>
    <ellipse cx="40" cy="64" rx="22" ry="16" fill="${palette.shirt}"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const sizePx = {
  sm: 36,
  md: 40,
  lg: 48,
  xl: 64,
} as const;

export function UserAvatar({
  name,
  imageUrl,
  className,
  size = "sm",
  /**
   * - contain: lightbox / large preview (natural aspect)
   * - cover: fill parent box (height-matched panels)
   */
  fill = false,
}: {
  name: string;
  imageUrl?: string | null;
  className?: string;
  size?: keyof typeof sizePx;
  fill?: boolean | "contain" | "cover";
}) {
  const fallback = userAvatarSrc(name);
  const preferred = imageUrl || fallback;
  const [src, setSrc] = useState(preferred);
  const [srcFor, setSrcFor] = useState(preferred);
  if (srcFor !== preferred) {
    setSrcFor(preferred);
    setSrc(preferred);
  }
  const px = sizePx[size];
  const fillMode = fill === true ? "contain" : fill;

  if (fillMode === "cover") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        onError={() => setSrc(fallback)}
        className={`absolute inset-0 h-full w-full object-cover ${className ?? ""}`}
      />
    );
  }

  if (fillMode === "contain") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        onError={() => setSrc(fallback)}
        className={`block h-auto w-full object-contain ${className ?? "rounded-xl"}`}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={px}
      height={px}
      onError={() => setSrc(fallback)}
      className={`inline-block shrink-0 rounded-full object-cover ${className ?? ""}`}
      style={{ width: px, height: px }}
    />
  );
}
