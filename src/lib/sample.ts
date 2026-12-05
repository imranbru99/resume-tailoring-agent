import type { LineBullet } from "@/lib/types";

export const SAMPLE_POST = {
  title: "Operations editor",
  company: "Field & Brass Quarterly",
  note: "Quarterly desk. The posting asks for schedule, invoices, a style guide, reader letters, a print run, and accessibility notes.",
};

export const SAMPLE_PHRASES = [
  "production schedule",
  "vendor invoices",
  "style guide",
  "reader letters",
  "print run",
  "accessibility notes",
];

export const SAMPLE_BULLETS: LineBullet[] = [
  {
    id: "sample-1",
    sortOrder: 1,
    employer: "Brass Anchor Press",
    roleTitle: "Production editor",
    text: "Kept the weekly production schedule for three magazines and flagged late vendor invoices before press day.",
  },
  {
    id: "sample-2",
    sortOrder: 2,
    employer: "Brass Anchor Press",
    roleTitle: "Production editor",
    text: "Rewrote the house style guide so captions, credits, and photo rights used the same terms.",
  },
  {
    id: "sample-3",
    sortOrder: 3,
    employer: "Kiln & Co. Ceramics",
    roleTitle: "Studio coordinator",
    text: "Tracked clay and glaze orders and reconciled vendor invoices against the studio ledger each Friday.",
  },
  {
    id: "sample-4",
    sortOrder: 4,
    employer: "Kiln & Co. Ceramics",
    roleTitle: "Studio coordinator",
    text: "Wrote packing notes for wholesale buyers so each print run of a glaze line left with the right count.",
  },
  {
    id: "sample-5",
    sortOrder: 5,
    employer: "Eastline Transit",
    roleTitle: "Service writer",
    text: "Logged rider complaints and turned repeat issues into a one-page brief for the service lead.",
  },
  {
    id: "sample-6",
    sortOrder: 6,
    employer: "Eastline Transit",
    roleTitle: "Service writer",
    text: "Drafted platform announcements in plain language and checked them against the posted style guide.",
  },
];

export const SAMPLE_EXPECTATION = {
  score: 67,
  foundCount: 4,
  phraseCount: 6,
  order: [1, 2, 3, 4, 6, 5],
  found: ["production schedule", "vendor invoices", "style guide", "print run"],
  missed: ["reader letters", "accessibility notes"],
  employers: ["Brass Anchor Press", "Kiln & Co. Ceramics", "Eastline Transit"],
};
