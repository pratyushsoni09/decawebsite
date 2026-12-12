// Contact enquiries go to api/contact-submissions.js on Vercel (or the FastAPI backend in local
// development). Poll votes only reach the FastAPI backend, and their failures are ignored.

/** Resolves to true only when the server confirms the enquiry was sent. */
export const sendContact = (ans, website = "") =>
  fetch("/api/contact-submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: ans[0] || "", email: ans[1] || "", company: ans[2] || "",
      project: ans[3] || "", timeline: ans[4] || "", notes: ans[5] || "", website,
    }),
    signal: AbortSignal.timeout?.(20000),
  }).then((r) => r.ok, () => false);

/** The same enquiry as a ready-to-send email, for when sending fails. */
export const contactMailto = (ans) => {
  const body = ["Name", "Email", "Company", "Project", "Timeline", "Notes"].map((k, i) => `${k}: ${ans[i] || "-"}`).join("\n").slice(0, 1500);
  return `mailto:hello@decacorpus.com?subject=${encodeURIComponent("New enquiry")}&body=${encodeURIComponent(body)}`;
};

export const sendPollVote = (i) =>
  fetch("/api/poll-votes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ option_index: +i }) }).catch(() => {});
