import { BUILD, CONTACT, HIRE, inquiryRows, type Inquiry } from "@/lib/inquiry";
import { site } from "@/lib/data/site";

/**
 * Receives the "Work with me" brief and emails it to the site owner through
 * Resend (https://resend.com). Needs RESEND_API_KEY in the environment.
 * Optional: INQUIRY_TO (defaults to the site email) and INQUIRY_FROM
 * (defaults to Resend's shared test sender, which can only deliver to the
 * email address that owns the Resend account).
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Best-effort flood guard: a handful of briefs per address per 10 minutes.
// The map lives in memory, so on serverless hosting each instance keeps its
// own count; it slows a flood down rather than stopping a determined one.
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const MAX_TRACKED = 5000;
const MAX_BODY = 20_000; // bytes; a full brief with a long message is well under this
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  // Drop addresses whose last brief is older than the window, so the map can't grow forever.
  for (const [key, times] of hits) {
    if (!times.length || now - times[times.length - 1] >= WINDOW_MS) hits.delete(key);
  }
  if (hits.size >= MAX_TRACKED) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

/** Only accept posts from this site's own pages. Requests with no Origin header (curl, some older browsers) are let through. */
function crossOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneOf = (v: unknown, list: readonly string[]) => (typeof v === "string" && list.includes(v) ? v : "");

function clean(body: Record<string, unknown>): Inquiry | string {
  const kind = body.kind === "hire" ? "hire" : body.kind === "build" ? "build" : null;
  if (!kind) return "Unknown request type.";
  const q: Inquiry = {
    kind,
    name: text(body.name, 120),
    email: text(body.email, 200),
    company: text(body.company, 160),
    contact: oneOf(body.contact, CONTACT),
    phone: text(body.phone, 40),
    message: text(body.message, 4000),
  };
  if (!q.name) return "Please add your name.";
  if (!EMAIL_RE.test(q.email)) return "Please add a valid email address.";

  if (kind === "build") {
    q.what = oneOf(body.what, BUILD.what);
    q.stage = oneOf(body.stage, BUILD.stage);
    q.features = Array.isArray(body.features)
      ? body.features.filter((f): f is string => typeof f === "string" && (BUILD.features as readonly string[]).includes(f))
      : [];
    q.platform = oneOf(body.platform, BUILD.platform);
    q.users = oneOf(body.users, BUILD.users);
    q.timeline = oneOf(body.timeline, BUILD.timeline);
    q.currency = oneOf(body.currency, BUILD.currency);
    q.budget = q.currency === "INR" ? oneOf(body.budget, BUILD.budget.INR) : oneOf(body.budget, BUILD.budget.USD);
    q.after = oneOf(body.after, BUILD.after);
    if (!q.what) return "Please pick what you'd like built.";
    if (!q.timeline) return "Please pick a timeline.";
    if (!q.budget) return "Please pick a budget range.";
  } else {
    q.type = oneOf(body.type, HIRE.type);
    q.focus = oneOf(body.focus, HIRE.focus);
    q.mode = oneOf(body.mode, HIRE.mode);
    q.location = text(body.location, 160);
    q.start = oneOf(body.start, HIRE.start);
    q.you = oneOf(body.you, HIRE.you);
    const link = text(body.link, 500);
    q.link = /^https?:\/\//i.test(link) ? link : "";
    if (!q.type || !q.focus || !q.mode) return "Please pick the role type, focus and work mode.";
    if (!q.company) return "Please add your company.";
  }
  if (q.contact === "Phone / WhatsApp" && !q.phone) return "Please add a phone or WhatsApp number.";
  return q;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function POST(request: Request) {
  if (crossOrigin(request)) {
    return Response.json({ ok: false, error: "That request came from another site." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) {
    return Response.json({ ok: false, error: "That brief is too long. Please shorten the message." }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    // Read as text so the size holds even when content-length is missing or wrong.
    const raw = await request.text();
    if (raw.length > MAX_BODY) {
      return Response.json({ ok: false, error: "That brief is too long. Please shorten the message." }, { status: 413 });
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "That didn't come through properly. Please try again." }, { status: 400 });
  }

  // Honeypot: people never see this field, bots fill it in. Pretend it worked.
  if (text(body.website)) return Response.json({ ok: true });

  // First x-forwarded-for entry is the client as seen by the edge proxy.
  const ip =
    (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip")?.trim() || "unknown";
  if (limited(ip)) {
    return Response.json({ ok: false, error: "That's a few briefs in a row. Please wait a few minutes." }, { status: 429 });
  }

  const q = clean(body);
  if (typeof q === "string") return Response.json({ ok: false, error: q }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("[inquiry] RESEND_API_KEY is not set; the brief was not sent.");
    return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const subject =
    q.kind === "build"
      ? `New project brief: ${q.what} (${q.budget}) from ${q.name}`
      : `Role: ${q.focus}, ${q.type} at ${q.company}`;
  const rows = inquiryRows(q);
  const textBody = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html =
    `<h2 style="font-family:sans-serif">${esc(subject)}</h2>` +
    `<table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">` +
    rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:6px 14px 6px 0;color:#6f685d;vertical-align:top;white-space:nowrap">${esc(k)}</td>` +
          `<td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`
      )
      .join("") +
    `</table><p style="font-family:sans-serif;color:#6f685d;font-size:12px">Sent from the Work with me form. Reply to answer ${esc(q.name)} directly.</p>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.INQUIRY_FROM || "Portfolio <onboarding@resend.dev>",
        to: [process.env.INQUIRY_TO || site.email],
        reply_to: q.email,
        subject,
        text: textBody,
        html,
      }),
    });
    if (!res.ok) {
      console.error("[inquiry] Resend rejected the email:", res.status, await res.text());
      return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
    }
  } catch (err) {
    console.error("[inquiry] Could not reach Resend:", err);
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
