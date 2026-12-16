/**
 * Prefixes a public asset path with the deployment base path.
 *
 * Needed because this site serves its images and video with plain <img> and
 * <video> tags (the responsive WebP files are generated ahead of time), and
 * Next.js only rewrites paths it controls. Set NEXT_PUBLIC_BASE_PATH when the
 * site is served from a sub-folder, e.g. "/AKUNNAMA-FARMS" on GitHub Pages.
 * Leave it unset for a custom domain.
 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${basePath}${path}`;
}

/** Applies the base path to every URL in a srcset string. */
export function assetSrcSet(srcSet: string): string {
  if (!basePath) return srcSet;
  return srcSet
    .split(",")
    .map((part) => {
      const [url, ...rest] = part.trim().split(" ");
      return [asset(url), ...rest].join(" ");
    })
    .join(", ");
}
