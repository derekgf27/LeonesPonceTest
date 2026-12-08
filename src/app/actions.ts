"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { inquiryEmail, looksAutomated, parseInquiry, type Inquiry, type InquiryError } from "@/lib/inquiries";
import { getWriteClient, newPrivateId } from "@/lib/publicar";
import { clientIp, createLimiter } from "@/lib/rate-limit";

/** `code` lets the form show the message in the visitor's language. */
export type NewsletterState = {
  status: "idle" | "ok" | "error";
  code: "" | "ok" | "invalid" | "unavailable" | "failed" | "busy";
};

/** At most 5 sign-ups per visitor every 10 minutes, so nobody can mass-subscribe other people's emails. */
const signups = createLimiter({ max: 5, windowMs: 10 * 60_000 });

export async function subscribe(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  // Bots (hidden field filled, or sent too fast) get the same "check your inbox" as people; nothing is sent.
  if (looksAutomated(formData, Date.now())) return { status: "ok", code: "ok" };
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", code: "invalid" };
  }

  const key = process.env.MAILCHIMP_API_KEY;
  const audience = process.env.MAILCHIMP_AUDIENCE_ID;
  if (!key || !audience) {
    return { status: "error", code: "unavailable" };
  }

  const ip = `ip:${clientIp(await headers())}`;
  if (signups.blocked(ip)) return { status: "error", code: "busy" };
  signups.hit(ip);

  const dc = key.split("-").at(-1);
  const hash = createHash("md5").update(email).digest("hex");
  const res = await fetch(`https://${dc}.api.mailchimp.com/3.0/lists/${audience}/members/${hash}`, {
    method: "PUT",
    headers: { Authorization: `Basic ${Buffer.from(`any:${key}`).toString("base64")}`, "Content-Type": "application/json" },
    // "pending": Mailchimp emails a confirmation link first (double opt-in), so only the owner of the address can join.
    body: JSON.stringify({ email_address: email, status_if_new: "pending", tags: ["sitio-web"] }),
  });

  if (!res.ok) return { status: "error", code: "failed" };
  return { status: "ok", code: "ok" };
}

/* ---------- requests: sponsors and season tickets ---------- */

export type InquiryState = {
  status: "idle" | "ok" | "error";
  code: "" | "ok" | InquiryError | "busy" | "unavailable" | "failed";
};

/** At most 5 requests per visitor every 10 minutes (one server; resets on restart, which is fine for this). */
const recent = new Map<string, number[]>();
function tooMany(ip: string, now: number) {
  const window = 10 * 60_000;
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < window);
  if (recent.size > 5000) recent.clear();
  recent.set(ip, [...hits, now]);
  return hits.length >= 5;
}

/** Emails staff when the email service is set up (Resend); a failed email never loses the request, which is already saved. */
async function notifyStaff(inquiry: Inquiry) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_EMAIL_TO;
  const from = process.env.INQUIRY_EMAIL_FROM;
  if (!key || !to || !from) return;
  const { subject, text } = inquiryEmail(inquiry);
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()).filter(Boolean), reply_to: inquiry.email, subject, text }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => {});
}

export async function sendInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  const now = Date.now();
  // Bots get the same "thanks" as people, so they learn nothing; nothing is saved.
  if (looksAutomated(form, now)) return { status: "ok", code: "ok" };
  const parsed = parseInquiry(form);
  if (!parsed.ok) return { status: "error", code: parsed.error };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooMany(ip, now)) return { status: "error", code: "busy" };

  const client = getWriteClient();
  if (!client) return { status: "error", code: "unavailable" };
  const { inquiry } = parsed;
  try {
    // "panel.*" ids are never served on Sanity's public API: only the Panel (with the server token) can read them.
    await client.create({ _id: newPrivateId("inquiry"), _type: "inquiry", ...inquiry, status: "nuevo", createdAt: new Date(now).toISOString() });
  } catch {
    return { status: "error", code: "failed" };
  }
  after(() => notifyStaff(inquiry));
  return { status: "ok", code: "ok" };
}
