export const SHORT_URL_BASE =
  import.meta.env.VITE_SHORT_URL || import.meta.env.VITE_API_URL || "http://localhost:5002"

export function getShortUrl(shortCode: string): string {
  return `${SHORT_URL_BASE}/${shortCode}`
}
