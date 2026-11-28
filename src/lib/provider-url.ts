export function safeProviderUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password &&
      (url.hostname === "justwatch.com" || url.hostname.endsWith(".justwatch.com"))
      ? url.href : null;
  } catch {
    return null;
  }
}
