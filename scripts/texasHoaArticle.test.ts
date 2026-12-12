import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const source = readFileSync("src/data/seoBlogPosts.ts", "utf8");
const communitySource = readFileSync("src/data/communityData.ts", "utf8");
const legacySource = readFileSync("src/data/blogPosts.ts", "utf8");
const contentStart = source.indexOf('content: `:::callout\nlabel: The short answer\nclass: answer-box\nTexas HOA laws');
const contentEnd = source.indexOf('`,\n    id: "texas-hoa-laws-and-rules"', contentStart);
const article = source.slice(contentStart, contentEnd);
const newPostLink = "/blog/texas-hoa-laws-and-rules";

describe("Texas HOA laws article", () => {
  test("contains the supplied seven tables and eight FAQs without em or en dashes", () => {
    expect(contentStart).toBeGreaterThan(-1);
    expect(contentEnd).toBeGreaterThan(contentStart);
    expect(article.match(/:::compare-table/g)).toHaveLength(7);
    expect(article.match(/^Q: /gm)).toHaveLength(8);
    expect(article).not.toContain("—");
    expect(article).not.toContain("–");
  });

  test("shows the Greater Austin all-price-points balance gauge directly above Key Takeaways", () => {
    expect(article).toContain(":::intel-gauge-austin-metro\n:::\n\n:::callout\nlabel: Key takeaways\nclass: key-takeaways");
  });

  test("links only to published blog articles", () => {
    const publishedIds = new Set([...`${source}\n${legacySource}`.matchAll(/^\s+id: "([^"]+)"/gm)].map((match) => match[1]));
    const internalBlogLinks = [...article.matchAll(/\]\(\/blog\/([^)]+)\)/g)].map((match) => match[1]);
    expect(internalBlogLinks.length).toBeGreaterThan(0);
    for (const id of internalBlogLinks) expect(publishedIds.has(id)).toBe(true);
  });

  test("has five related-article backlinks and two community backlinks", () => {
    const articleBacklinks = [
      "For the statutory rules on fines, hearings, records and foreclosure, read my [Texas HOA laws and rules guide]",
      "My [Texas HOA laws and rules guide](/blog/texas-hoa-laws-and-rules) explains the delivery deadlines and owner rights.",
      "my [Texas HOA laws and rules guide](/blog/texas-hoa-laws-and-rules) explains the statutory fee caps and deadlines.",
      "My [Texas HOA laws and rules guide](/blog/texas-hoa-laws-and-rules) covers the notice, hearing and records rights",
      "My [Texas HOA laws and rules guide](/blog/texas-hoa-laws-and-rules) compares Chapter 82 condominium rules",
    ];
    for (const backlink of articleBacklinks) expect(source).toContain(backlink);
    expect(source.split(newPostLink).length - 1).toBeGreaterThanOrEqual(6);
    expect(communitySource.split(newPostLink).length - 1).toBe(2);
  });
});
