/** Parse comma-separated admin emails into a normalized lowercase set. */
export function parseAdminEmails(raw?: string): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
  );
}

/** Check whether an email matches any configured admin email. */
export function isAdminEmail(email?: string | null, raw = process.env.ADMIN_EMAIL): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  return parseAdminEmails(raw).has(normalized);
}
