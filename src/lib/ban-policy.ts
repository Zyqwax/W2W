export type BanType = "full" | "restricted";

/** Determine whether a ban state blocks an operation in the given mode. */
export function isBlockedByBan(banType: string | null | undefined, mode: "any" | "write"): boolean {
  if (banType === "full") return true;
  if (banType === "restricted") return mode === "write";
  return false;
}
