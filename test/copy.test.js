import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("customer-facing copy avoids misleading product claims", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const app = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
  const copy = html + app;
  const banned = [/\bAI\b/i, /recognizes? equipment/i, /photo analysis/i, /safe for your/i, /diagnos/i];
  for (const pattern of banned) assert.doesNotMatch(copy, pattern);
  assert.match(copy, /does not analyze photos/i);
  assert.match(copy, /Not medical advice/i);
});
