"use client";

import { forwardRef, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { EmailCopy } from "@/components/EmailCopy";
import { ArrowUpRight } from "@/components/icons";
import { useProjectModal } from "@/components/ProjectModalProvider";
import { BUILD, CONTACT, FEATURE_PROOF, HIRE, inquiryRows, type Inquiry, type InquiryKind } from "@/lib/inquiry";
import { getProject } from "@/lib/data/projects";
import { site } from "@/lib/data/site";
import { shortTitle } from "@/lib/projectOrder";
import { scrollToId } from "@/lib/scroll";

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; message: string };

const box =
  "h-12 rounded-xl border-2 border-border-strong bg-paper px-3.5 text-[15px] text-ink transition-colors focus-visible:border-accent";
const field = `${box} mt-1.5 w-full`;

function Legend({ n, children, hint }: { n: string; children: ReactNode; hint?: string }) {
  return (
    <legend className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="font-mono text-[12px] font-bold text-amber">{n}</span>
      <span className="text-[1.05rem] font-black uppercase tracking-tight text-ink">{children}</span>
      {hint ? <span className="text-[13px] text-ink-faint">{hint}</span> : null}
    </legend>
  );
}

function Label({ children, optional }: { children: ReactNode; optional?: boolean }) {
  return (
    <span className="text-sm font-semibold text-ink">
      {children}
      {optional ? <span className="ml-1.5 font-normal text-ink-faint">(optional)</span> : <span className="ml-1 text-accent">*</span>}
    </span>
  );
}

/** A row of tappable chips backed by real radio or checkbox inputs. */
function Chips({
  name,
  options,
  value,
  onChange,
  multiple,
}: {
  name: string;
  options: readonly string[];
  value: string | string[];
  onChange: (v: string) => void;
  multiple?: boolean;
}) {
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {options.map((o) => {
        const on = multiple ? (value as string[]).includes(o) : value === o;
        return (
          <label
            key={o}
            className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-[13.5px] font-semibold sm:px-4 sm:py-2 sm:text-[14px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-amber ${
              on ? "border-accent bg-accent text-accent-ink" : "border-border-strong text-ink hover:border-accent"
            }`}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={o}
              checked={on}
              onChange={() => onChange(o)}
              className="sr-only"
            />
            {multiple && on ? <span aria-hidden="true">✓ </span> : null}
            {o}
          </label>
        );
      })}
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
  optional,
  placeholder = "Choose one",
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
  optional?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <Label optional={optional}>{label}</Label>
      <select value={value} onChange={(e) => onChange(e.target.value)} required={!optional} className={field}>
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

const EMPTY = {
  name: "",
  email: "",
  company: "",
  contact: "Email",
  phone: "",
  message: "",
  website: "", // honeypot
  what: "",
  stage: "",
  features: [] as string[],
  platform: "",
  users: "",
  timeline: "",
  currency: "INR",
  budget: "",
  after: "",
  type: "",
  focus: "",
  mode: "",
  location: "",
  start: "",
  you: "",
  link: "",
};

type Form = typeof EMPTY;

const DRAFT_KEY = "brief-draft";

/** A blank form, with budgets in USD for visitors outside India. */
function blank(): Form {
  let tz = "";
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  } catch {}
  const india = !tz || tz === "Asia/Kolkata" || tz === "Asia/Calcutta";
  return { ...EMPTY, currency: india ? "INR" : "USD" };
}

/**
 * The form as the visitor left it (folding the panel away, reloading or
 * visiting another page unmounts it). Brief only mounts after a click, never
 * on the server, but guard anyway.
 */
function initial(preset?: string): Form {
  const base = blank();
  if (typeof window === "undefined") return { ...base, what: preset ?? "" };
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null") as { f?: Partial<Form>; preset?: string } | null;
    if (saved?.f) {
      const f = { ...base, ...saved.f, website: "" };
      // A service card picked since the draft was saved wins over the saved choice.
      if (preset && preset !== saved.preset) f.what = preset;
      return f;
    }
  } catch {}
  return { ...base, what: preset ?? "" };
}

function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {}
}

/** Under the features: past projects that already have each ticked one. */
function FeatureProof({ features }: { features: string[] }) {
  const openProject = useProjectModal();
  if (!features.length) return null;
  return (
    <ul aria-live="polite" className="mt-3.5 space-y-1.5 text-[13px] leading-snug text-ink-muted">
      {features.map((feat) => {
        const slugs = FEATURE_PROOF[feat as keyof typeof FEATURE_PROOF] ?? [];
        const found = slugs.flatMap((slug) => {
          const p = getProject(slug);
          return p ? [{ slug, title: shortTitle(p) }] : [];
        });
        return (
          <li key={feat}>
            <span className="font-semibold text-ink">{feat}:</span>{" "}
            {found.length ? (
              <>
                seen in{" "}
                {found.map((p, i) => (
                  <span key={p.slug}>
                    {i > 0 ? ", " : null}
                    <button
                      type="button"
                      onClick={() => openProject(p.slug)}
                      data-cursor="Open"
                      className="font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:text-amber"
                    >
                      {p.title}
                    </button>
                  </span>
                ))}
              </>
            ) : (
              "not in a project here yet. I'll cover it in my reply."
            )}
          </li>
        );
      })}
    </ul>
  );
}

type Props = {
  kind: InquiryKind;
  onKind: (k: InquiryKind) => void;
  /** Pre-picks "What to build" when a service card's button is used. */
  preset?: string;
};

export const Brief = forwardRef<HTMLFormElement, Props>(function Brief({ kind, onKind, preset }, ref) {
  const [f, setF] = useState(() => initial(preset));
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [lastPreset, setLastPreset] = useState(preset);

  // Keep the draft for this tab session (never the honeypot). Skipped once
  // sent, so a sent brief doesn't come back as a draft.
  useEffect(() => {
    if (status.state === "sent") return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ f: { ...f, website: "" }, preset: lastPreset }));
    } catch {}
  }, [f, lastPreset, status.state]);

  // A service card was used: pick that option (adjusting state during render,
  // not in an effect, per React's guidance).
  if (preset !== lastPreset) {
    setLastPreset(preset);
    if (preset) setF((cur) => ({ ...cur, what: preset }));
  }

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((cur) => ({ ...cur, [k]: v }));
  const toggle = (v: string) =>
    setF((cur) => ({ ...cur, features: cur.features.includes(v) ? cur.features.filter((x) => x !== v) : [...cur.features, v] }));

  const budgets = f.currency === "USD" ? BUILD.budget.USD : BUILD.budget.INR;
  const needsPhone = f.contact === "Phone / WhatsApp";
  const needsPlace = f.mode === "Hybrid" || f.mode === "On-site";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Chip groups are radios, which the browser can't require on their own here.
    const missing =
      kind === "build"
        ? !f.what
          ? "Pick what you'd like built."
          : !f.timeline
            ? "Pick a timeline."
            : !f.budget
              ? "Pick a budget range."
              : ""
        : !f.type || !f.focus || !f.mode
          ? "Pick the role type, focus and work mode."
          : "";
    if (missing) {
      setStatus({ state: "error", message: missing });
      return;
    }
    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, ...f }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        clearDraft();
        setStatus({ state: "sent" });
        window.setTimeout(() => scrollToId("brief", 96), 60);
        return;
      }
      const friendly = data.error && data.error !== "not_configured" && data.error !== "send_failed" ? data.error : "";
      setStatus({ state: "error", message: friendly || "server" });
    } catch {
      setStatus({ state: "error", message: "server" });
    }
  }

  if (status.state === "sent") {
    return (
      <div id="brief" className="mission-panel mt-14 scroll-mt-24 rounded-3xl border-2 border-accent bg-paper-raised p-8 text-center sm:p-12" role="status">
        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.22em] text-amber">Brief sent</p>
        <p className="mt-4 text-[clamp(1.6rem,3vw,2.4rem)] font-black uppercase leading-none tracking-tight text-ink">
          Thanks, {f.name.split(" ")[0]}.
        </p>
        <p className="mx-auto mt-4 max-w-md text-ink-muted">
          It&apos;s in my inbox.{" "}
          {f.contact === "Phone / WhatsApp" && f.phone ? (
            <>
              I&apos;ll get back to you on <span className="font-semibold text-ink">{f.phone}</span> with questions and next steps.
            </>
          ) : (
            <>
              I&apos;ll reply to <span className="font-semibold text-ink">{f.email}</span> with questions and next steps.
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => {
            clearDraft();
            setF(blank());
            setStatus({ state: "idle" });
          }}
          className="mt-7 font-mono text-[12px] font-bold uppercase tracking-[0.18em] text-accent hover:text-amber"
        >
          Send another
        </button>
      </div>
    );
  }

  const sending = status.state === "sending";

  // Fallback when the server can't send: the same answers, ready in an email.
  const mailto =
    status.state === "error" && status.message === "server"
      ? `mailto:${site.email}?subject=${encodeURIComponent(
          kind === "build" ? `Project brief from ${f.name || "the site"}` : `Role from ${f.company || f.name || "the site"}`
        )}&body=${encodeURIComponent(
          inquiryRows({ kind, ...f, features: kind === "build" ? f.features : [] } as Inquiry)
            .map(([k, v]) => `${k}: ${v}`)
            .join("\n")
        )}`
      : "";

  return (
    <form
      id="brief"
      ref={ref}
      onSubmit={submit}
      className="mt-14 scroll-mt-24 rounded-3xl border-2 border-accent/60 bg-paper-raised p-6 sm:p-9"
      noValidate={false}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h3 className="text-[clamp(1.5rem,3vw,2.2rem)] font-black uppercase leading-none tracking-tight text-ink">Send a brief</h3>
        <div role="radiogroup" aria-label="What is this about" className="inline-flex rounded-full border-2 border-border-strong p-1">
          {(
            [
              ["build", "A project"],
              ["hire", "A role"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              onClick={() => onKind(k)}
              className={`rounded-full px-4 py-1.5 font-mono text-[12px] font-bold uppercase tracking-[0.14em] transition-colors ${
                kind === k ? "bg-accent text-accent-ink" : "text-ink hover:text-accent"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 max-w-xl text-[0.97rem] text-ink-muted">
        Mostly taps, a couple of fields. It comes straight to my inbox.
      </p>

      {kind === "build" ? (
        <>
          <fieldset className="mt-8">
            <Legend n="01">What should I build?</Legend>
            <Chips name="what" options={BUILD.what} value={f.what} onChange={(v) => set("what", v)} />
          </fieldset>

          <fieldset className="mt-7">
            <Legend n="02">Where are you starting from?</Legend>
            <Chips name="stage" options={BUILD.stage} value={f.stage} onChange={(v) => set("stage", v)} />
          </fieldset>

          <fieldset className="mt-7">
            <Legend n="03" hint="pick any">
              What should it do?
            </Legend>
            <Chips name="features" options={BUILD.features} value={f.features} onChange={toggle} multiple />
            <FeatureProof features={f.features} />
          </fieldset>

          <fieldset className="mt-8">
            <Legend n="04">Scope, timing and budget</Legend>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Select label="Platform" value={f.platform} options={BUILD.platform} onChange={(v) => set("platform", v)} optional />
              <Select label="Expected users" value={f.users} options={BUILD.users} onChange={(v) => set("users", v)} optional />
              <Select label="Timeline" value={f.timeline} options={BUILD.timeline} onChange={(v) => set("timeline", v)} />
              <div className="block">
                <Label>Budget</Label>
                <div className="mt-1.5 flex gap-2">
                  <select
                    aria-label="Currency"
                    value={f.currency}
                    onChange={(e) => setF((cur) => ({ ...cur, currency: e.target.value, budget: "" }))}
                    className={`${box} w-[5.75rem] shrink-0 px-2.5`}
                  >
                    {BUILD.currency.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Budget range"
                    value={f.budget}
                    onChange={(e) => set("budget", e.target.value)}
                    required
                    className={`${box} min-w-0 flex-1`}
                  >
                    <option value="" disabled>
                      Choose a range
                    </option>
                    {budgets.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>
              <Select label="After launch" value={f.after} options={BUILD.after} onChange={(v) => set("after", v)} optional />
            </div>
          </fieldset>
        </>
      ) : (
        <>
          <fieldset className="mt-8">
            <Legend n="01">The role</Legend>
            <p className="mt-3 text-sm font-semibold text-ink">
              Type<span className="ml-1 text-accent">*</span>
            </p>
            <Chips name="type" options={HIRE.type} value={f.type} onChange={(v) => set("type", v)} />
            <p className="mt-5 text-sm font-semibold text-ink">
              Focus<span className="ml-1 text-accent">*</span>
            </p>
            <Chips name="focus" options={HIRE.focus} value={f.focus} onChange={(v) => set("focus", v)} />
            <p className="mt-5 text-sm font-semibold text-ink">
              Work mode<span className="ml-1 text-accent">*</span>
            </p>
            <Chips name="mode" options={HIRE.mode} value={f.mode} onChange={(v) => set("mode", v)} />
          </fieldset>

          <fieldset className="mt-8">
            <Legend n="02">Details</Legend>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {needsPlace ? (
                <label className="block">
                  <Label>Location</Label>
                  <input value={f.location} onChange={(e) => set("location", e.target.value)} required placeholder="City" className={field} />
                </label>
              ) : null}
              <Select label="Start" value={f.start} options={HIRE.start} onChange={(v) => set("start", v)} optional />
              <Select label="You are a" value={f.you} options={HIRE.you} onChange={(v) => set("you", v)} optional />
              <label className="block sm:col-span-2 lg:col-span-1">
                <Label optional>Job description link</Label>
                <input type="url" value={f.link} onChange={(e) => set("link", e.target.value)} placeholder="https://" className={field} />
              </label>
            </div>
          </fieldset>
        </>
      )}

      <fieldset className="mt-8">
        <Legend n={kind === "build" ? "05" : "03"}>About you</Legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <Label>Name</Label>
            <input value={f.name} onChange={(e) => set("name", e.target.value)} required autoComplete="name" className={field} />
          </label>
          <label className="block">
            <Label>Email</Label>
            <input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} required autoComplete="email" className={field} />
          </label>
          <label className="block">
            <Label optional={kind === "build"}>Company</Label>
            <input
              value={f.company}
              onChange={(e) => set("company", e.target.value)}
              required={kind === "hire"}
              autoComplete="organization"
              className={field}
            />
          </label>
          <Select label="Best way to reach you" value={f.contact} options={CONTACT} onChange={(v) => set("contact", v)} />
          {needsPhone ? (
            <label className="block">
              <Label>Phone / WhatsApp</Label>
              <input type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} required autoComplete="tel" className={field} />
            </label>
          ) : null}
          <label className="block sm:col-span-2 lg:col-span-3">
            <Label optional>Anything else</Label>
            <textarea
              value={f.message}
              onChange={(e) => set("message", e.target.value)}
              rows={3}
              placeholder={kind === "build" ? "Links, apps you like, must-haves" : "Team, stack, anything I should know"}
              className="mt-1.5 w-full rounded-xl border-2 border-border-strong bg-paper px-3.5 py-3 text-[15px] text-ink focus-visible:border-accent"
            />
          </label>
        </div>
        {/* honeypot: hidden from people, tempting to bots */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={f.website}
          onChange={(e) => set("website", e.target.value)}
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
      </fieldset>

      {status.state === "error" ? (
        <div role="alert" className="mt-6 rounded-xl border-2 border-accent/60 bg-accent/10 px-4 py-3 text-sm text-ink">
          {status.message === "server" ? (
            <>
              Sorry, that didn&apos;t send. Your answers are still here: try again in a moment, or{" "}
              <a href={mailto} className="font-semibold text-accent underline underline-offset-2">
                send them from your email app
              </a>
              . My address is <EmailCopy email={site.email} className="font-semibold text-accent" />.
            </>
          ) : (
            status.message
          )}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={sending}
        className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-8 text-sm font-black uppercase tracking-wider text-accent-ink transition-transform hover:-translate-y-0.5 disabled:opacity-60"
      >
        {sending ? "Sending…" : "Send brief"} {sending ? null : <ArrowUpRight size={15} />}
      </button>
    </form>
  );
});
