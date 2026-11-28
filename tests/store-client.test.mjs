import test from "node:test";
import assert from "node:assert/strict";
import { collection, doc, onSnapshot, setDoc } from "../src/lib/store-client.ts";

test("subscriptions pause in the background and refresh after writes and on return", async () => {
  const oldFetch = globalThis.fetch;
  const oldDocument = globalThis.document;
  const oldSetInterval = globalThis.setInterval;
  const oldClearInterval = globalThis.clearInterval;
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
    assert.deepEqual(timers.map((timer) => timer.ms), [30000, 5000]);
    assert.equal(requests.length, 2);
    fakeDocument.hidden = true;
    timers.forEach((timer) => timer.fn());
    await flush();
    assert.equal(requests.length, 2);
    fakeDocument.hidden = false;
    listeners.forEach((listener) => listener());
    await flush();
    assert.equal(requests.length, 4);
    await setDoc(doc({}, "users", "one", "lists", "test"), { name: "test" });
    await flush();
    assert.equal(requests.filter((request) => request.method === "GET").length, 6);
    unsubscribe();
    unsubscribeChat();
    assert.equal(listeners.size, 0);
    assert.ok(timers.every((timer) => timer.cleared));
  } finally {
    globalThis.fetch = oldFetch;
    globalThis.document = oldDocument;
    globalThis.setInterval = oldSetInterval;
    globalThis.clearInterval = oldClearInterval;
  }
});
