export function safeAvatarUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.hostname !== "lh3.googleusercontent.com" || url.username || url.password || url.port) return null;
    return url.href;
  } catch { return null; }
}
