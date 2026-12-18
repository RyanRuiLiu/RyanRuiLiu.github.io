export interface IconLink {
  rel: "icon" | "apple-touch-icon";
  href: string;
  type?: string;
  sizes?: string;
}

export interface ManifestIcon {
  src: string;
  sizes: string;
  type: string;
}

// 图标文件位于 public/，固定文件名保证 URL 稳定；
// 这里声明的格式与尺寸由 tests/seo.spec.ts 对照文件内容校验。
export const iconLinks: readonly IconLink[] = [
  { rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
  {
    rel: "icon",
    href: "/favicon-48x48.png",
    type: "image/png",
    sizes: "48x48",
  },
  {
    rel: "icon",
    href: "/favicon-96x96.png",
    type: "image/png",
    sizes: "96x96",
  },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  {
    rel: "apple-touch-icon",
    href: "/apple-touch-icon.png",
    type: "image/png",
    sizes: "180x180",
  },
];

export const manifestIcons: readonly ManifestIcon[] = [
  { src: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
  { src: "/favicon-512x512.png", sizes: "512x512", type: "image/png" },
];
