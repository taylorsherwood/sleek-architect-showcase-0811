import { expect, test } from "bun:test";
import { SECTIONS, sectionErrors, firstBlockedSection, leadSummary, questionnaireEmailDetails } from "../src/lib/buyerQuestionnaire";
const contact = { b1_name: "Ada Buyer", b1_phone: "(512) 555-0100", b1_email: "ada@example.com" };
test("only Buyer 1 name, mobile and email are required", () => {
  expect(Object.keys(sectionErrors(SECTIONS[0], {})).sort()).toEqual(["b1_email", "b1_name", "b1_phone"]);
  expect(firstBlockedSection(contact)).toBe(-1);
});
test("a malformed email or short phone is refused, including Buyer 2's when given", () => {
  expect(sectionErrors(SECTIONS[0], { ...contact, b1_email: "ada@" }).b1_email).toBeDefined();
  expect(sectionErrors(SECTIONS[0], { ...contact, b1_phone: "555-0100" }).b1_phone).toBeDefined();
  expect(sectionErrors(SECTIONS[0], { ...contact, b2_email: "nope" }).b2_email).toBeDefined();
  expect(firstBlockedSection({ ...contact, b2_phone: "12" })).toBe(0);
});
test("every question on the intake form is present once", () => {
  const ids = SECTIONS.flatMap(s => s.groups.flatMap(g => g.fields.map(f => f.id)));
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.filter(id => /^rate_\d\d$/.test(id)).length).toBe(22);
  expect(ids.length).toBe(96);
});
test("the lead note carries timeline, price range and first choice area only when answered", () => {
  expect(leadSummary(contact)).toBe("Completed the Buyer Questionnaire. Full answers are in the notification email and admin area.");
  expect(leadSummary({ ...contact, timeline: "1 to 3 months", price_low: "$900k", price_high: "$1.4M", area_1: "Tarrytown" }))
    .toContain("Timeline: 1 to 3 months. Price range: $900k to $1.4M. First choice area: Tarrytown.");
});

test("the owner email includes every visible answer and omits blank or hidden questions", () => {
  const details = questionnaireEmailDetails({
    ...contact,
    contact_pref: ["Text", "Email"],
    own_rent: "Rent",
    lease_end: "2027-01-02",
    current_value: "$900k",
    ack_iabs: "true",
    rate_01: "5",
  });
  expect(details).toHaveLength(8);
  expect(details.find(d => d.label === "About you / Reaching you: Preferred contact")?.value).toBe("Text, Email");
  expect(details.find(d => d.label === "Current situation: Lease ends")?.value).toBe("January 2, 2027");
  expect(details.find(d => d.label === "Acknowledgments: I received the TREC Information About Brokerage Services (IABS).")?.value).toBe("Yes");
  expect(details.some(d => d.label.endsWith("Estimated value"))).toBe(false);
  expect(details.some(d => d.label.endsWith("First choice area / neighborhood"))).toBe(false);
});
