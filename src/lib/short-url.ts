export const SHORT_URL_BASE =
  import.meta.env.VITE_SHORT_URL || "http://localhost:3000"

export function getShortUrl(shortCode: string): string {
  return `${SHORT_URL_BASE}/${shortCode}`
}
