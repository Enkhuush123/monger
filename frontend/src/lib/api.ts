/**
 * API configuration and helpers
 */
export function normalizeBaseUrl(raw?: string): string {
  return (raw || "")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api\/v1$/, "");
}

export const BACKEND_URL =
  normalizeBaseUrl(
    process.env.BACKEND_URL ||
      process.env.RESOLVED_BACKEND_URL ||
      process.env.NEXT_PUBLIC_API_URL
  ) || "http://127.0.0.1:8000";

export function getApiUrl(path: string): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  // In the browser, use relative paths so Next.js proxies via rewrites (avoids CORS and mixed-content)
  // or use normalized NEXT_PUBLIC_API_URL if explicitly provided
  if (typeof window !== "undefined") {
    const publicBase = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL);
    if (publicBase) {
      return `${publicBase}${cleanPath}`;
    }
    return cleanPath;
  }

  // In server-side rendering (SSR), use normalized backend origin
  return `${BACKEND_URL}${cleanPath}`;
}
