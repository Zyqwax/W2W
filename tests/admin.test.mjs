import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAdminEmails, isAdminEmail } from "../src/lib/admin-emails.ts";
import { isBlockedByBan } from "../src/lib/ban-policy.ts";

test("parseAdminEmails trims, lowercases, and ignores empty entries", () => {
  const parsed = parseAdminEmails(" Alice@Example.com , , bob@w2w.app , ");
  assert.deepEqual([...parsed], ["alice@example.com", "bob@w2w.app"]);
  assert.equal(parseAdminEmails(undefined).size, 0);
  assert.equal(parseAdminEmails("").size, 0);
});

test("isAdminEmail matches case-insensitively across comma-separated ADMIN_EMAIL", () => {
  const envValue = "Owner@W2W.app, mod@w2w.app";
  assert.equal(isAdminEmail("owner@w2w.app", envValue), true);
  assert.equal(isAdminEmail(" MOD@W2W.APP ", envValue), true);
  assert.equal(isAdminEmail("user@w2w.app", envValue), false);
  assert.equal(isAdminEmail(null, envValue), false);
  assert.equal(isAdminEmail("", envValue), false);
});

test("isBlockedByBan enforces full and restricted ban modes", () => {
  assert.equal(isBlockedByBan(null, "any"), false);
  assert.equal(isBlockedByBan(null, "write"), false);
  assert.equal(isBlockedByBan(undefined, "write"), false);

  assert.equal(isBlockedByBan("restricted", "any"), false);
  assert.equal(isBlockedByBan("restricted", "write"), true);

  assert.equal(isBlockedByBan("full", "any"), true);
  assert.equal(isBlockedByBan("full", "write"), true);
});
