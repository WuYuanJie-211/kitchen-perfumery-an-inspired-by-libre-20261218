import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Kitchen Perfumery: Velvet Vanilla Edition, an inspired-by Libre
// parfum built by weight around lavender and orange blossom over
// vanilla and musk, in perfumer's alcohol.
const entry = `Velvet Vanilla Edition (10.00 g total)
Weigh into a 10 mL glass bottle (10.00 g total): 8.00 g perfumer's alcohol. Top: 0.20 g lavender EO, 0.15 g mandarin EO, 0.10 g blackcurrant bud abs, 0.10 g petitgrain EO. Heart: 0.15 g lavender abs, 0.30 g orange blossom abs, 0.15 g jasmine abs. Base: 0.25 g ethylene brassylate (synthetic musk), 0.35 g vanilla abs, 0.15 g Virginia cedar EO, 0.10 g Ambroxan (synthetic ambergris).
Steps: Blend oils in order from base to top, add alcohol, swirl gently, and rest 21 days in a dark drawer.
Profile: Plush vanilla-forward floral with herbal lift. Safety: Patch-test on inner elbow 24h before full wear.`;

// Verify the weighed amounts a reader sees add up to the stated
// 10.00 g total by parsing them back out of the entry itself,
// skipping the "(10.00 g total)" labels so they are not counted.
const weighText = entry.replaceAll("(10.00 g total)", "");
const amounts = [...weighText.matchAll(/(\d+\.\d\d) g/g)].map((m) => Number(m[1]));
if (amounts.length !== 12) {
  throw new Error(`expected 12 weighed amounts, found ${amounts.length}`);
}
const total = Math.round(amounts.reduce((sum, g) => sum + g, 0) * 100) / 100;
if (total !== 10) throw new Error(`gram sum ${total.toFixed(2)} !== 10.00`);
if (!entry.includes("(10.00 g total)")) throw new Error("entry missing stated total");

const requiredNotes = [
  "lavender",
  "mandarin",
  "blackcurrant",
  "petitgrain",
  "orange blossom",
  "jasmine",
  "musk",
  "vanilla",
  "cedar",
  "ambergris",
];
for (const note of requiredNotes) {
  if (!entry.toLowerCase().includes(note)) throw new Error(`entry missing note: ${note}`);
}
if (!entry.includes("Patch-test on inner elbow 24h before full wear.")) {
  throw new Error("entry missing patch-test line");
}

const out = process.env.ENTRY_OUT || "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, entry, "utf8");
chmodSync(out, 0o644);

const readBack = readFileSync(out, "utf8");
if (readBack !== entry) throw new Error("read-back mismatch");
if (readBack.length < 1 || readBack.length > 800) {
  throw new Error(`entry length ${readBack.length} outside 1..800`);
}
console.log(`wrote ${out} (${readBack.length} chars, grams sum ${total.toFixed(2)}g)`);
