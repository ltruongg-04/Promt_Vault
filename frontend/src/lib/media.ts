/**
 * Resolves media URLs from the backend.
 * - If the URL starts with "/", prefix it with the backend base URL.
 * - If the URL is already absolute (http/https), return as-is.
 * - If null/undefined, return undefined.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
// Strip "/api/v1" to get the server origin
const BACKEND_ORIGIN = API_BASE.replace(/\/api\/v\d+\/?$/, "");

export function getMediaUrl(path: string | undefined | null): string | undefined {
  if (!path) return undefined;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${BACKEND_ORIGIN}${path}`;
}

/**
 * Format price in VND.
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);
}
