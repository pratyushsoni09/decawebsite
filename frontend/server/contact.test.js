// Run with: node --test frontend/server/contact.test.js
import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { createHandler, createLimiter, sendMail } from "./contact.js";

const ENV = { SMTP_USER: "site@example.com", SMTP_PASS: "test-only" };
const GOOD = { name: "Asha", email: "asha@example.com", company: "", project: "Clinic CRM", timeline: "Next month", notes: "Two branches" };

async function call(body, { method = "POST", env = ENV, send, allow } = {}) {
  const sent = [], res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = JSON.parse(b); } };
  const req = { method, headers: { "x-forwarded-for": "1.2.3.4" }, get body() { if (body instanceof Error) throw body; return body; } };
  await createHandler({ env, allow, send: send || (async (m) => { sent.push(m); }) })(req, res);
  return { status: res.statusCode, ok: res.body.ok, body: res.body, sent };
}

test("a valid enquiry is emailed to the studio, with replies going to the visitor", async () => {
  const r = await call(GOOD);
  assert.deepEqual([r.status, r.ok, r.sent.length], [201, true, 1]);
  const m = r.sent[0];
  assert.equal(m.to, "hello@decacorpus.com");
  assert.equal(m.from.address, "site@example.com");
  assert.equal(m.replyTo.address, "asha@example.com");
  assert.equal(m.subject, "New enquiry: Asha (Clinic CRM)");
  for (const v of ["Asha", "Clinic CRM", "Next month", "Two branches"]) assert.ok(m.text.includes(v));
});

test("it never claims success when the email was not sent", async () => {
  const quiet = console.error; console.error = () => {};
  try {
    assert.deepEqual([(await call(GOOD, { env: {} })).status, (await call(GOOD, { send: async () => { throw new Error("down"); } })).status], [503, 502]);
  } finally { console.error = quiet; }
});

test("a missing or blank setting is named, without showing any value", async () => {
  const quiet = console.error; console.error = () => {};
  try {
    const r = await call(GOOD, { env: { SMTP_USER: "site@example.com", SMTP_PASS: "  " } });
    assert.deepEqual(r.body, { ok: false, error: "Email is not set up", missing: ["SMTP_PASS"] });
  } finally { console.error = quiet; }
});

test("bad input is refused and nothing is sent", async () => {
  for (const b of [null, [], {}, { ...GOOD, email: "nope" }, { ...GOOD, email: "a@b.co, c@d.co" }, { ...GOOD, notes: "x".repeat(5001) }, { ...GOOD, name: { a: 1 } }]) {
    const r = await call(b);
    assert.deepEqual([r.status, r.sent.length], [422, 0], JSON.stringify(b)?.slice(0, 60));
  }
  assert.equal((await call(new Error("bad json"))).status, 400);
  assert.equal((await call(undefined, { method: "GET" })).status, 405);
});

test("line breaks in the name cannot reach the subject", async () => {
  const r = await call({ ...GOOD, name: "Asha\r\nBcc: x@example.com" });
  assert.ok(!/[\r\n]/.test(r.sent[0].subject + r.sent[0].replyTo.name));
});

test("a filled honeypot sends nothing", async () => {
  const r = await call({ ...GOOD, website: "http://spam" });
  assert.deepEqual([r.status, r.sent.length], [201, 0]);
});

test("the sixth enquiry in ten minutes is refused, then allowed again later", async () => {
  let now = 0; const allow = createLimiter(() => now);
  for (let i = 0; i < 5; i++) assert.equal((await call(GOOD, { allow })).status, 201);
  assert.equal((await call(GOOD, { allow })).status, 429);
  now = 11 * 60 * 1000;
  assert.equal((await call(GOOD, { allow })).status, 201);
});

test("sendMail refuses to log in over an unencrypted connection", async () => {
  let sawAuth = false;
  const server = net.createServer((s) => { s.on("error", () => {}); s.write("220 test\r\n"); s.on("data", (d) => { if (/^AUTH/i.test(d)) sawAuth = true; s.write(/^EHLO/i.test(d) ? "250-test\r\n250 AUTH PLAIN\r\n" : "502 no\r\n"); }); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  await assert.rejects(sendMail({ from: "a@example.com", to: "b@example.com", text: "x" }, { ...ENV, SMTP_HOST: "127.0.0.1", SMTP_PORT: String(server.address().port) }));
  server.close();
  assert.equal(sawAuth, false);
});
