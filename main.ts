import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Kitchen Perfumery: an inspired-by Libre parfum made by weight.
// The formula is built around lavender and orange blossom over
// vanilla, lifted with bergamot, in perfumer's alcohol.
const entry = `Kitchen Perfumery: Inspired-by Libre Parfum (100g total)

For one batch, in a clean glass bottle on a gram scale:
- Perfumer's alcohol: 84g
- Bulgarian lavender oil: 6g
- Orange blossom absolute: 5g
- Vanilla absolute: 3g
- Bergamot FCF oil: 2g
Total: 100g

Method: Weigh the lavender, orange blossom, vanilla and bergamot into the bottle. Swirl gently until they blend. Pour in the alcohol slowly, cap, and roll the bottle to mix without whipping in air.

Maceration: Rest 14-21 days in a dark, cool cupboard. Shake once a day for the first week, then leave undisturbed. The scent rounds out as it sits; strain only if sediment appears.

Safety: Keep away from eyes, open flames and children. Patch-test first: dab a drop inside your elbow and wait 24 hours before wearing.`;

// The grams listed in the recipe must add up to the stated total.
// Parse them back out of the entry's ingredient lines so the check
// verifies what a reader actually sees, not a separate copy.
const ingredientLines = entry
  .split("\n")
  .filter((line) => line.startsWith("- ") && line.endsWith("g"));
const grams = ingredientLines.map((line) => {
  const match = line.match(/(\d+)g$/);
  if (!match) throw new Error(`cannot parse grams from: ${line}`);
  return Number(match[1]);
});
const total = grams.reduce((sum, g) => sum + g, 0);
if (total !== 100) throw new Error(`gram sum ${total} !== 100`);
if (!entry.includes("Total: 100g")) throw new Error("entry missing stated total");
if (!entry.trimEnd().endsWith("before wearing.")) {
  throw new Error("entry must end with the patch-test note");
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
console.log(`wrote ${out} (${readBack.length} chars, grams sum ${total}g)`);
