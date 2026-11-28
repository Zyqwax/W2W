// Requires a local server configured with the same disposable test database and auth secret.
import assert from "node:assert/strict";
import { randomUUID, createHmac } from "node:crypto";
import pg from "pg";

const base = new URL(process.env.SECURITY_TEST_URL || "http://localhost:3000");
const database = new URL(process.env.SECURITY_TEST_DATABASE_URL || "postgres://localhost/missing");
assert.ok(["localhost", "127.0.0.1", "::1", "[::1]"].includes(base.hostname), "Server must be local");
assert.ok(["localhost", "127.0.0.1", "::1", "[::1]"].includes(database.hostname) && database.pathname.endsWith("_test"), "Use a local disposable database ending in _test");
assert.ok(process.env.BETTER_AUTH_SECRET, "Test server secret required");
const pool = new pg.Pool({ connectionString: database.toString() });
const users = [randomUUID(), randomUUID(), randomUUID()];
const tokens = users.map(() => randomUUID());
const chat = [randomUUID(), randomUUID()];
const message = randomUUID();
const movie = String(Math.floor(100000000 + Math.random() * 800000000));
const cookie = (i) => `better-auth.session_token=${encodeURIComponent(`${tokens[i]}.${createHmac("sha256", process.env.BETTER_AUTH_SECRET).update(tokens[i]).digest("base64")}`)}`;
async function api(path, { user, method = "GET", body } = {}) {
  const response = await fetch(new URL(path, base), { method, headers: { "content-type": "application/json", ...(user === undefined ? {} : { cookie: cookie(user) }) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: response.status, data: response.status === 204 ? null : await response.json() };
}
const get = (path, user) => api(`/api/data?${new URLSearchParams({ path, collection: "1" })}`, { user });
try {
  for (let i = 0; i < users.length; i++) {
    await pool.query('insert into "user" (id,name,email) values ($1,$2,$3)', [users[i], "Test user", `${users[i]}@example.invalid`]);
    await pool.query("insert into session (id,token,user_id,expires_at) values ($1,$2,$3,now()+interval '1 hour')", [randomUUID(), tokens[i], users[i]]);
  }
  await pool.query("insert into movies (id) values ($1)", [movie]);
  await pool.query("insert into lists (user_id,id,name,visibility) values ($1,'watched','Watched','private')", [users[0]]);
  await pool.query("insert into watch_logs (user_id,movie_id,is_watched,rating,review) values ($1,$2,true,5,'private review')", [users[0], movie]);
  const profile = await api(`/api/data?${new URLSearchParams({ path: `users/${users[0]}` })}`);
  assert.equal(profile.status, 200);
  assert.equal(profile.data.data.email, undefined);
  assert.equal((await get(`users/${users[0]}/watchLog`)).status, 403);
  assert.equal((await get(`users/${users[0]}/watchLog`, 1)).status, 403);
  assert.equal((await get(`users/${users[0]}/watchLog`, 0)).data[0].data.review, "private review");
  assert.equal((await get(`users/${users[0]}/lists/watched/movies`, 1)).status, 403);
  await pool.query("update lists set visibility='public' where user_id=$1 and id='watched'", [users[0]]);
  const publicMovies = await get(`users/${users[0]}/lists/watched/movies`, 1);
  assert.deepEqual(publicMovies.data[0].data, { movieId: movie });
  const overwrite = await api("/api/data", { user: 1, method: "POST", body: { path: `movies/${movie}`, data: { originalTitle: "forged" } } });
  assert.equal(overwrite.status, 403);
  const createOnly = await api("/api/data", { user: 0, method: "POST", body: { path: `users/${users[0]}/lists/watched`, data: { name: "Watched", visibility: "private" }, createOnly: true } });
  assert.equal(createOnly.data.data.visibility, "public");
  await pool.query("insert into chats (id,participants) values ($1,$2),($3,$4)", [chat[0], JSON.stringify([users[0], users[1]]), chat[1], JSON.stringify([users[1], users[2]])]);
  await pool.query("insert into messages (id,chat_id,sender_id,text) values ($1,$2,$3,'original')", [message, chat[0], users[0]]);
  const collision = await api("/api/data", { user: 2, method: "POST", body: { path: `chats/${chat[1]}/messages/${message}`, data: { senderId: users[2], text: "forged" } } });
  assert.notEqual(collision.status, 200);
  const unchanged = await pool.query("select chat_id,sender_id,text from messages where id=$1", [message]);
  assert.deepEqual(unchanged.rows[0], { chat_id: chat[0], sender_id: users[0], text: "original" });
  console.log("Security API checks passed");
} finally {
  await pool.query("delete from chats where id=any($1::text[])", [chat]);
  await pool.query('delete from "user" where id=any($1::text[])', [users]);
  await pool.query("delete from movies where id=$1", [movie]);
  await pool.end();
}
