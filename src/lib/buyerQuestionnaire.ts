/**
 * Buyer Questionnaire: the single source for its sections, questions and rules.
 * The public page, the admin view and the rule tests all read this file.
 */
export type Answer = string | string[];
export type Answers = Record<string, Answer>;

type Base = { id: string; label: string; half?: boolean; showIf?: (a: Answers) => boolean };
export type Field =
  | (Base & { type: "text" | "email" | "tel" | "date" | "textarea"; required?: boolean; hint?: string })
  | (Base & { type: "single" | "multi"; options: string[] })
  | (Base & { type: "scale"; min: number; max: number; lowLabel: string; highLabel: string })
  | (Base & { type: "rating" })
  | (Base & { type: "check" });

export interface Group { title?: string; note?: string; fields: Field[] }
export interface Section { id: string; nav: string; heading: string; intro: string; groups: Group[] }

const t = (id: string, label: string, extra: Partial<Field> = {}): Field => ({ id, label, type: "text", ...extra } as Field);
const area = (id: string, label: string): Field => ({ id, label, type: "textarea" });
const one = (id: string, label: string, options: string[]): Field => ({ id, label, type: "single", options });
const many = (id: string, label: string, options: string[]): Field => ({ id, label, type: "multi", options });

export const RATED_FEATURES = [
  "Top-rated school zone", "Pool (or room for one)", "No HOA or low HOA dues", "Gated / guard-gated community",
  "Views (hill country, lake, skyline)", "Waterfront or lake access", "Larger lot / privacy / no rear neighbors",
  "Acreage or room for animals", "Short commute", "Walkable to dining and shops", "Single-story living",
  "Primary suite on main level", "Dedicated home office", "Guest suite / multi-generational",
  "3+ car garage or workshop", "Outdoor living / kitchen", "Updated kitchen and baths", "New construction",
  "Low tax rate / no MUD or PID", "Energy efficient / solar", "Media room, gym or wine room", "Close to the airport",
];
export const RATING_OPTIONS = ["1", "2", "3", "4", "5", "Avoid"];

export const SECTIONS: Section[] = [
  {
    id: "about", nav: "About you", heading: "Let's start with you.",
    intro: "Who we are working with, and the best way to reach you.",
    groups: [
      { title: "Buyer 1", fields: [
        t("b1_name", "Full name", { required: true }),
        t("b1_phone", "Mobile", { type: "tel", required: true, half: true }),
        t("b1_email", "Email", { type: "email", required: true, half: true }),
      ] },
      { title: "Buyer 2", note: "Optional", fields: [
        t("b2_name", "Full name"),
        t("b2_phone", "Mobile", { type: "tel", half: true }),
        t("b2_email", "Email", { type: "email", half: true }),
      ] },
      { title: "Reaching you", fields: [
        t("current_address", "Current address"),
        t("best_time", "Best time to reach you", { half: true }),
        t("referral_source", "How did you find us?", { half: true }),
        many("contact_pref", "Preferred contact", ["Text", "Call", "Email", "FaceTime / Zoom"]),
        t("other_decision_makers", "Anyone else involved in the decision?", { hint: "Parent, partner, advisor, CPA" }),
      ] },
    ],
  },
  {
    id: "motivation", nav: "Motivation and timeline", heading: "Why now, and by when?",
    intro: "The more clearly we define what you want, the faster we find it, including homes that never reach the MLS.",
    groups: [{ fields: [
      area("motivation", "What is prompting the move? What will this home change for you?"),
      one("timeline", "Target timeline", ["ASAP (0 to 30 days)", "1 to 3 months", "3 to 6 months", "6 to 12 months", "Just exploring"]),
      t("move_in_date", "Ideal move-in date", { type: "date", half: true }),
      t("must_move_by", "Must be moved by", { type: "date", half: true }),
      { id: "motivation_score", label: "Motivation, 1 to 10", type: "scale", min: 1, max: 10, lowLabel: "Browsing", highLabel: "Ready now" },
      area("if_not_found", "What happens if you do not find the right home in that window?"),
    ] }],
  },
  {
    id: "current", nav: "Current situation", heading: "Where things stand today.",
    intro: "Your current home shapes the timing and the terms we can offer.",
    groups: [{ fields: [
      one("own_rent", "Do you currently", ["Own", "Rent", "Other"]),
      t("lease_end", "Lease ends", { type: "date", half: true, showIf: a => a.own_rent === "Rent" }),
      t("current_value", "Estimated value", { half: true, showIf: a => a.own_rent === "Own" }),
      t("mortgage_balance", "Mortgage balance (approx.)", { half: true, showIf: a => a.own_rent === "Own" }),
      one("sell_first", "Need to sell to buy?", ["Yes", "No", "Not sure"]),
      one("listed", "Current home listed?", ["Yes", "No", "Would like a value opinion"]),
      one("other_agent", "Working with an agent?", ["No", "Yes, signed agreement", "Yes, no agreement"]),
      area("toured_homes", "Homes you have already toured or loved online (addresses or links)"),
    ] }],
  },
  {
    id: "budget", nav: "Budget and financing", heading: "Budget and financing.",
    intro: "Knowing your numbers lets us negotiate with confidence and move fast when the right home appears.",
    groups: [
      { title: "Budget", fields: [
        t("price_low", "Comfortable price range, low", { half: true }),
        t("price_high", "Comfortable price range, high", { half: true }),
        t("price_ceiling", "Absolute ceiling", { half: true }),
        t("monthly_payment", "Target monthly payment (all in)", { half: true }),
        t("down_payment", "Down payment ($ or %)", { half: true }),
        t("down_source", "Source of down payment", { half: true }),
      ] },
      { title: "Financing", fields: [
        many("financing", "Financing", ["Cash", "Conventional", "Jumbo", "VA", "FHA", "1031 exchange", "Bridge loan", "Other"]),
        one("preapproved", "Pre-approved?", ["Yes", "In progress", "No, please refer a lender"]),
        t("lender_name", "Lender name and company", { half: true }),
        t("lender_contact", "Lender phone / email", { half: true }),
        one("pof", "Proof of funds ready?", ["Yes", "No", "Not applicable"]),
      ] },
    ],
  },
  {
    id: "property", nav: "Purpose and property", heading: "The home itself.",
    intro: "What it is for, and what it needs to be.",
    groups: [{ fields: [
      many("purpose", "This home will be", ["Primary residence", "Second home", "Investment / rental", "Short-term rental", "Fix and flip"]),
      many("ptype", "Property type", ["Single-family", "Condo / high-rise", "Townhome", "Duplex to fourplex", "Multifamily 5+", "Land / acreage", "New construction"]),
      t("beds", "Bedrooms (min)", { half: true }),
      t("baths", "Bathrooms (min)", { half: true }),
      t("sqft", "Living sq ft (min)", { half: true }),
      t("lot_size", "Lot size", { half: true }),
      t("garage", "Garage spaces", { half: true }),
      t("year_built", "Year built (newer than)", { half: true }),
      one("stories", "Stories", ["Single-story only", "Primary down required", "No preference"]),
      one("condition", "Condition", ["Move-in ready only", "Light cosmetic is fine", "Will renovate for the right lot / location"]),
    ] }],
  },
  {
    id: "location", nav: "Location", heading: "Where you want to be.",
    intro: "Name the places that feel right, and the ones that do not.",
    groups: [{ fields: [
      t("area_1", "First choice area / neighborhood"),
      t("area_2", "Second choice", { half: true }),
      t("area_3", "Third choice", { half: true }),
      t("schools", "School district or specific schools required"),
      area("areas_avoid", "Areas to avoid, and why"),
      t("commute_dest", "Daily commute destination", { half: true }),
      t("commute_max", "Max commute (minutes)", { half: true }),
      many("open_to", "Open to", ["Travis County", "Williamson County", "Hays County", "Lake Travis / Lake LBJ", "Hill Country acreage"]),
    ] }],
  },
  {
    id: "priorities", nav: "What matters most", heading: "What matters most.",
    intro: "Rate each feature from 1 (not important) to 5 (must have). Choose Avoid if it would rule a home out.",
    groups: [
      { fields: RATED_FEATURES.map((label, i): Field => ({ id: `rate_${String(i + 1).padStart(2, "0")}`, label, type: "rating" })) },
      { title: "Anything we missed", fields: [
        t("rate_other_name", "Other feature", { half: true }),
        one("rate_other_value", "Rating", RATING_OPTIONS),
      ] },
      { title: "Your three non-negotiables", fields: [
        t("must_1", "1"), t("must_2", "2"), t("must_3", "3"),
        area("deal_breakers", "Deal-breakers we should never show you"),
      ] },
    ],
  },
  {
    id: "working", nav: "How we work together", heading: "How we work together.",
    intro: "Great service starts with knowing how you like to communicate and what has frustrated you before.",
    groups: [
      { title: "Communication", fields: [
        one("update_freq", "Updates", ["As soon as something hits", "Daily digest", "Weekly", "Only the best fits"]),
        t("showing_avail", "Showing availability (days and times)", { half: true }),
        t("showing_notice", "Notice needed for a showing", { half: true }),
        many("access", "Interested in", ["Off-market / private listings", "Coming-soon listings", "New construction tours", "Open houses"]),
        one("decision_speed", "Decision speed", ["Ready to offer same day on the right home", "Need a second look", "Need family input first"]),
      ] },
      { title: "Your experience", fields: [
        area("advisor_values", "What matters most to you in an advisor?"),
        area("past_experience", "Bought or sold before? What went well and what did not?"),
        area("success_def", "If we look back a year from now, what has to have happened for this to be a success?"),
        area("anything_else", "Anything else we should know (pets, accessibility, hobbies, vehicles, work from home)"),
      ] },
    ],
  },
  {
    id: "acknowledgments", nav: "Acknowledgments", heading: "One last step.",
    intro: "Confirm what applies, sign by typing your name, and send your answers.",
    groups: [{ fields: [
      { id: "ack_iabs", label: "I received the TREC Information About Brokerage Services (IABS).", type: "check" },
      { id: "ack_bra", label: "We reviewed the Buyer Representation Agreement and how compensation works.", type: "check" },
      t("sig_b1", "Buyer 1 signature (typed)", { half: true }),
      t("sig_b2", "Buyer 2 signature (typed)", { half: true }),
      t("sig_date", "Date", { type: "date", half: true }),
    ] }],
  },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (a: Answers, id: string) => (typeof a[id] === "string" ? (a[id] as string).trim() : "");

/** Rules for one section. Only Buyer 1's name, mobile and email are required; everything else can be skipped. */
export function sectionErrors(section: Section, answers: Answers): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of section.groups.flatMap(g => g.fields)) {
    if (field.showIf && !field.showIf(answers)) continue;
    const value = text(answers, field.id);
    const required = "required" in field && field.required;
    if (required && !value) { errors[field.id] = "Required"; continue; }
    if (!value) continue;
    if (field.type === "email" && !EMAIL.test(value)) errors[field.id] = "Enter a valid email address";
    if (field.type === "tel" && value.replace(/\D/g, "").length < 10) errors[field.id] = "Enter a 10-digit phone number";
  }
  return errors;
}

/** Index of the first section that still blocks submission, or -1 when everything required is in place. */
export const firstBlockedSection = (answers: Answers) =>
  SECTIONS.findIndex(section => Object.keys(sectionErrors(section, answers)).length > 0);

/** Short CRM note; the owner notification carries the complete answer list separately. */
export function leadSummary(answers: Answers): string {
  const parts = ["Completed the Buyer Questionnaire."];
  const timeline = text(answers, "timeline");
  const low = text(answers, "price_low"), high = text(answers, "price_high");
  const area1 = text(answers, "area_1");
  if (timeline) parts.push(`Timeline: ${timeline}.`);
  if (low || high) parts.push(`Price range: ${[low, high].filter(Boolean).join(" to ")}.`);
  if (area1) parts.push(`First choice area: ${area1}.`);
  parts.push("Full answers are in the notification email and admin area.");
  return parts.join(" ");
}

export const hasAnswer = (value: Answer | undefined) =>
  Array.isArray(value) ? value.length > 0 : typeof value === "string" && value.trim() !== "";

export const formatAnswer = (field: Field, value: Answer | undefined): string => {
  if (!hasAnswer(value)) return "";
  if (Array.isArray(value)) return value.join(", ");
  if (field.type === "check") return "Yes";
  if (field.type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(value!)) {
    const [y, m, d] = value!.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  }
  return value!;
};

export interface QuestionnaireEmailDetail { label: string; value: string }

/** Every visible, answered question for the private owner notification. */
export function questionnaireEmailDetails(answers: Answers): QuestionnaireEmailDetail[] {
  const details: QuestionnaireEmailDetail[] = [];
  for (const section of SECTIONS) {
    for (const group of section.groups) {
      for (const field of group.fields) {
        if (field.showIf && !field.showIf(answers)) continue;
        const value = formatAnswer(field, answers[field.id]);
        if (!value) continue;
        const context = group.title ? `${section.nav} / ${group.title}` : section.nav;
        details.push({ label: `${context}: ${field.label}`, value });
      }
    }
  }
  return details;
}
