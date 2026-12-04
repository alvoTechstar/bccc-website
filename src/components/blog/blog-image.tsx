import { useEffect, useMemo, useState } from "react";
import { resolveUploadUrl } from "@/utilities/Endpoints";

export interface PostImageSource {
  images?: string[] | null;
  imageUrl?: string | null;
  id?: string;
}

/**
 * Build the candidate URLs for a post cover, in priority order:
 *  1. Absolute URLs (https / data:) as-is.
 *  2. `/photos/...` + other frontend public assets as-is (same origin).
 *     Seeded posts store these, but they live in the website's `public/`,
 *     NOT on the API server.
 *  3. Everything else (`/uploads/...`) resolved against the API base URL.
 *  4. The provided fallback (usually Unsplash) last.
 */
export function postImageSources(
  post: PostImageSource,
  fallback: string
): string[] {
  const raws = [...(post.images ?? []), post.imageUrl].filter(
    (u): u is string => !!u
  );
  const out: string[] = [];
  const push = (u: string) => {
    if (!out.includes(u)) out.push(u);
  };
  for (const raw of raws) {
    if (/^https?:\/\//i.test(raw) || raw.startsWith("data:")) {
      push(raw);
      continue;
    }
    const path = raw.startsWith("/") ? raw : `/${raw}`;
    if (path.startsWith("/photos/") || path.startsWith("/assets/")) {
      // Frontend public asset — serve from the website itself.
      push(path);
      continue;
    }
    const backend = resolveUploadUrl(path);
    if (backend) push(backend);
  }
  push(fallback);
  return out;
}

type PostImageProps = {
  post: PostImageSource;
  fallback: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
  testId?: string;
};

/**
 * Post cover that walks the candidate list until one loads.
 * Broken backend/asset URLs fall through to the fallback instead
 * of rendering a broken-image icon.
 */
export function PostImage({
  post,
  fallback,
  alt,
  className,
  loading = "lazy",
  testId,
}: PostImageProps) {
  const sources = useMemo(
    () => postImageSources(post, fallback),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [post.images?.join("|"), post.imageUrl, fallback]
  );
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
  }, [sources]);
  const current = sources[Math.min(index, sources.length - 1)];
  return (
    <img
      src={current}
      alt={alt}
      loading={loading}
      className={className}
      data-testid={testId}
      onError={() =>
        setIndex((i) => (i < sources.length - 1 ? i + 1 : i))
      }
    />
  );
}
