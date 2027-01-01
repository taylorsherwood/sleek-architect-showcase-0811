import sharp from "sharp";
import { inflateSync } from "node:zlib";
import { escapeHtml, homeCount } from "../../src/lib/tourSharing";

/** Fontconfig needs SFNT, so unwrap the existing WOFF assets without changing their glyphs. */
export function unwrapWoff(woff: Buffer): Buffer {
  if (woff.toString("ascii", 0, 4) !== "wOFF") throw new Error("Expected a WOFF font");
  const count = woff.readUInt16BE(12);
  const output = Buffer.alloc(woff.readUInt32BE(16));
  woff.copy(output, 0, 4, 8);
  output.writeUInt16BE(count, 4);
  const power = 2 ** Math.floor(Math.log2(count));
  output.writeUInt16BE(power * 16, 6);
  output.writeUInt16BE(Math.log2(power), 8);
  output.writeUInt16BE(count * 16 - power * 16, 10);
  let offset = 12 + count * 16;
  for (let i = 0; i < count; i++) {
    const entry = 44 + i * 20, target = 12 + i * 16;
    const start = woff.readUInt32BE(entry + 4), compressed = woff.readUInt32BE(entry + 8), length = woff.readUInt32BE(entry + 12);
    woff.copy(output, target, entry, entry + 4);
    output.writeUInt32BE(woff.readUInt32BE(entry + 16), target + 4);
    output.writeUInt32BE(offset, target + 8);
    output.writeUInt32BE(length, target + 12);
    const table = woff.subarray(start, start + compressed);
    (compressed < length ? inflateSync(table) : table).copy(output, offset);
    offset += (length + 3) & ~3;
  }
  return output;
}

/** Deterministic composition: never regenerate or alter the supplied property or advisor photography. */
export async function composeTourShareImage(photo: Buffer, portrait: Buffer, count: number, fonts?: { head: string; text: string }, advisorName = "Taylor Sherwood"): Promise<Buffer> {
  const house = await sharp(photo).rotate().resize(1200, 392, { fit: "cover" }).toBuffer();
  const avatar = await sharp(portrait).rotate().resize(132, 132, { fit: "cover" })
    .composite([{ input: Buffer.from('<svg width="132" height="132"><circle cx="66" cy="66" r="66" fill="white"/></svg>'), blend: "dest-in" }]).png().toBuffer();
  const overlay = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect y="392" width="1200" height="238" fill="#303030"/>
    <circle cx="108" cy="370" r="72" fill="white"/>
    <rect y="627" width="1200" height="3" fill="#E60000"/>
  </svg>`);
  const labels = [
    { text: escapeHtml(advisorName), size: 27, top: 421, left: 210, face: "text" },
    { text: `Echelon Property Group · ${homeCount(count)}`, size: 21, top: 462, left: 210, face: "text" },
    { text: "Your home tour with Echelon Property Group", size: 34, top: 521, left: 42, face: "head" },
    { text: "www.echelonpropertygroup.com", size: 20, top: 577, left: 42, face: "text" },
  ] as const;
  const lettering = await Promise.all(labels.map(async label => ({
    input: await sharp({ text: { text: `<span foreground="#ffffff">${label.text}</span>`,
      font: `${fonts ? `Engel Voelkers ${label.face === "head" ? "Head" : "Text"}` : "sans-serif"} ${label.size}`,
      ...(fonts ? { fontfile: fonts[label.face] } : {}), rgba: true } }).png().toBuffer(),
    top: label.top, left: label.left,
  })));
  return sharp({ create: { width: 1200, height: 630, channels: 3, background: "#ffffff" } })
    .composite([{ input: house, top: 0, left: 0 }, { input: overlay, top: 0, left: 0 }, { input: avatar, top: 304, left: 42 }, ...lettering])
    .jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}