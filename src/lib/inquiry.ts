/**
 * The "Work with me" brief: every option a visitor can pick, shared by the
 * form (src/components/story/Missions.tsx) and the API route that emails it
 * (src/app/api/inquiry/route.ts), so the server only accepts known values.
 */

export type InquiryKind = "build" | "hire";

export const BUILD = {
  what: [
    "Web app or portal",
    "Mobile app",
    "Internal tool / admin panel",
    "Dashboard / BI report",
    "Data pipeline / ETL",
    "Automation / integration",
    "AI feature (chatbot, extraction)",
    "Not sure yet",
  ],
  stage: [
    "Just an idea",
    "Designs or a written spec",
    "Existing app: new features",
    "Existing app: fixes",
  ],
  features: [
    "Logins & user roles",
    "Admin panel",
    "Payments",
    "Email / WhatsApp notifications",
    "Booking & calendar",
    "File uploads",
    "Reports & exports (PDF / Excel)",
    "Charts & dashboards",
    "Third-party API integration",
    "AI / LLM features",
  ],
  platform: ["Web (works on phones too)", "iOS & Android app", "Web + mobile app", "Internal, for my team only"],
  users: ["Just my team (under 20)", "Up to a few hundred", "Thousands or more", "Not sure"],
  timeline: ["As soon as possible (2 weeks)", "2 to 4 weeks", "1 to 3 months", "3+ months", "Flexible"],
  currency: ["INR", "USD"],
  budget: {
    INR: ["Under ₹25,000", "₹25,000 – ₹75,000", "₹75,000 – ₹2,00,000", "₹2,00,000+", "Not sure yet"],
    USD: ["Under $500", "$500 – $1,500", "$1,500 – $5,000", "$5,000+", "Not sure yet"],
  },
  after: ["Just the build", "Build + a month of fixes", "Ongoing maintenance", "Not sure yet"],
} as const;

export const HIRE = {
  type: ["Full-time", "Internship", "Contract / part-time"],
  focus: ["Data engineering", "Software engineering (backend / full-stack)", "Analytics / BI", "AI / ML"],
  mode: ["Remote", "Hybrid", "On-site"],
  start: ["As soon as possible", "From mid-2027 (after graduation)", "Flexible"],
  you: ["Recruiter", "Hiring manager", "Founder", "Other"],
} as const;

export const CONTACT = ["Email", "Phone / WhatsApp", "Video call"] as const;

export type Inquiry = {
  kind: InquiryKind;
  name: string;
  email: string;
  company?: string;
  contact?: string;
  phone?: string;
  message?: string;
  // build
  what?: string;
  stage?: string;
  features?: string[];
  platform?: string;
  users?: string;
  timeline?: string;
  currency?: string;
  budget?: string;
  after?: string;
  // hire
  type?: string;
  focus?: string;
  mode?: string;
  location?: string;
  start?: string;
  you?: string;
  link?: string;
};

/** The brief as labelled rows, in reading order. Used for the email body. */
export function inquiryRows(q: Inquiry): [string, string][] {
  const rows: [string, string | undefined][] =
    q.kind === "build"
      ? [
          ["What to build", q.what],
          ["Starting from", q.stage],
          ["Features", q.features?.length ? q.features.join(", ") : undefined],
          ["Platform", q.platform],
          ["Expected users", q.users],
          ["Timeline", q.timeline],
          ["Budget", q.budget],
          ["After launch", q.after],
        ]
      : [
          ["Role type", q.type],
          ["Focus", q.focus],
          ["Work mode", q.mode],
          ["Location", q.location],
          ["Start", q.start],
          ["Job description", q.link],
          ["They are a", q.you],
        ];
  const who: [string, string | undefined][] = [
    ["Name", q.name],
    ["Email", q.email],
    ["Company", q.company],
    ["Prefers", q.contact],
    ["Phone / WhatsApp", q.phone],
    ["Message", q.message],
  ];
  return [...rows, ...who].filter((r): r is [string, string] => Boolean(r[1]));
}
