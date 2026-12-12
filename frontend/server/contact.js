// Contact form endpoint: checks an enquiry and emails it. Used by api/contact-submissions.js.
import nodemailer from "nodemailer";

const LIMITS = { name: 200, email: 254, company: 200, project: 2000, timeline: 200, notes: 5000 };
const LABELS = { name: "Name", email: "Email", company: "Company", project: "Project", timeline: "Timeline", notes: "Notes" };
const EMAIL = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/;

/** Returns { data } or { error }. */
export function checkEnquiry(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Invalid request" };
  const data = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    const value = body[key] ?? "";
    if (typeof value !== "string" || value.length > max) return { error: `Invalid ${key}` };
    data[key] = value.trim();
  }
  return EMAIL.test(data.email) ? { data } : { error: "Invalid email" };
}

/** The email the studio receives. Replying to it answers the visitor. */
export function composeEnquiry(data, { from, to }) {
  const line = (s) => s.replace(/\s+/g, " ").slice(0, 80);
  return {
    from: { name: "DecaCorpus website", address: from },
    to,
    replyTo: { name: line(data.name), address: data.email },
    subject: `New enquiry: ${line(data.name) || data.email}${data.project ? ` (${line(data.project)})` : ""}`,
    text: Object.keys(LABELS).map((k) => `${LABELS[k]}: ${data[k] || "-"}`).join("\n\n"),
  };
}

/** Sends through the mailbox in SMTP_USER / SMTP_PASS (Google Workspace by default). */
export async function sendMail(message, env = process.env) {
  const port = Number(env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST || "smtp.gmail.com", port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 8000,
  });
  await transport.sendMail(message);
}

/* Slows down repeat senders. Per server instance only, so it is a speed bump and not a guarantee. */
const WINDOW = 10 * 60 * 1000, MAX = 5;
export function createLimiter(now = Date.now) {
  const seen = new Map();
  return (ip) => {
    const t = now();
    for (const [k, v] of seen) if (t - v.start > WINDOW) seen.delete(k);
    const entry = seen.get(ip) || { start: t, n: 0 };
    entry.n++;
    seen.set(ip, entry);
    return entry.n <= MAX;
  };
}

export function createHandler({ send = sendMail, env = process.env, allow = createLimiter() } = {}) {
  return async function handler(req, res) {
    const reply = (status, body) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify(body));
    };
    if (req.method !== "POST") { res.setHeader("Allow", "POST"); return reply(405, { ok: false, error: "Method not allowed" }); }
    let body;
    try { body = req.body; } catch { return reply(400, { ok: false, error: "Invalid JSON" }); } // Vercel parses on access
    const { data, error } = checkEnquiry(body);
    if (error) return reply(422, { ok: false, error });
    // Hidden field that only bots fill in: accept quietly, send nothing.
    if (body.website) return reply(201, { ok: true });
    if (!allow(String(req.headers["x-forwarded-for"] || "").split(",")[0].trim())) return reply(429, { ok: false, error: "Too many requests" });
    const missing = ["SMTP_USER", "SMTP_PASS"].filter((k) => !env[k]?.trim());
    if (missing.length) {
      console.error("[contact] enquiry not sent; missing settings:", missing.join(", "));
      return reply(503, { ok: false, error: "Email is not set up", missing }); // names only, never values
    }
    try {
      await send(composeEnquiry(data, { from: env.SMTP_USER, to: env.CONTACT_TO || "hello@decacorpus.com" }), env);
    } catch (e) {
      console.error("[contact] sending failed:", e.code || e.name, e.responseCode || ""); // no visitor details in logs
      return reply(502, { ok: false, error: "Could not send" });
    }
    return reply(201, { ok: true });
  };
}
