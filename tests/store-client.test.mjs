import test from "node:test";
import assert from "node:assert/strict";
import { collection, doc, onSnapshot, setDoc } from "../src/lib/store-client.ts";

test("subscriptions use 120s/5s intervals, visibility cooldown, scoped invalidation, and silent writes", async () => {
  const oldFetch = globalThis.fetch;
  const oldDocument = globalThis.document;
  const oldSetInterval = globalThis.setInterval;
  const oldClearInterval = globalThis.clearInterval;
  const oldDateNow = Date.now;
  let now = 1_000_000;
  Date.now = () => now;
  const timers = [];
  const listeners = new Set();
  const requests = [];
  const fakeDocument = {
    hidden: false,
    addEventListener: (_event, fn) => listeners.add(fn),
    removeEventListener: (_event, fn) => listeners.delete(fn),
  };
  globalThis.document = fakeDocument;
  globalThis.setInterval = (fn, ms) => { const timer = { fn, ms }; timers.push(timer); return timer; };
  globalThis.clearInterval = (timer) => { timer.cleared = true; };
  globalThis.fetch = async (url, init) => {
    requests.push({ url, method: init?.method || "GET" });
    return { ok: true, status: 200, json: async () => init?.method ? {} : [] };
  };
  const flush = () => new Promise((resolve) => setImmediate(resolve));
  try {
    const unsubscribe = onSnapshot(collection({}, "users", "one", "lists"), () => {});
    const unsubscribeChat = onSnapshot(collection({}, "chats"), () => {});
    await flush();
    assert.deepEqual(timers.map((timer) => timer.ms), [120000, 5000]);
    assert.equal(requests.length, 2);

    // Background polls are skipped
    fakeDocument.hidden = true;
    timers.forEach((timer) => timer.fn());
    await flush();
    assert.equal(requests.length, 2);

    // Returning immediately within cooldown triggers 0 refetches
    fakeDocument.hidden = false;
    listeners.forEach((listener) => listener());
    await flush();
    assert.equal(requests.length, 2);

    // Returning after cooldown (>= 15s) refreshes both subscriptions
    now += 15000;
    listeners.forEach((listener) => listener());
    await flush();
    assert.equal(requests.length, 4);

    // Scoped write to users/one/lists/test refreshes users/one/lists, NOT chats
    await setDoc(doc({}, "users", "one", "lists", "test"), { name: "test" });
    await flush();
    const getsAfterScopedWrite = requests.filter((request) => request.method === "GET");
    assert.equal(getsAfterScopedWrite.length, 5);
    assert.match(getsAfterScopedWrite[4].url, /path=users%2Fone%2Flists/);

    // Silent write triggers 0 GET refreshes
    await setDoc(doc({}, "users", "one"), { lastSeen: "2026-01-01" }, { merge: true, silent: true });
    await flush();
    assert.equal(requests.filter((request) => request.method === "GET").length, 5);

    unsubscribe();
    unsubscribeChat();
    assert.equal(listeners.size, 0);
    assert.ok(timers.every((timer) => timer.cleared));
  } finally {
    Date.now = oldDateNow;
    globalThis.fetch = oldFetch;
    globalThis.document = oldDocument;
    globalThis.setInterval = oldSetInterval;
    globalThis.clearInterval = oldClearInterval;
  }
});
