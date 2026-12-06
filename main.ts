// Entry program for make.fun bounty "Bitcoin Closing Price on 7 December"
// (slug: u-shino-bitcoin-closing-price-on-7-december-ce99d0a2).
//
// Writes one fixed price-call text to $MAKEFUN_OUTPUT_DIR/entry.txt.
// The text is a compile-time constant: no clock, no randomness, no network,
// so every run emits byte-identical output. Node standard library only.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Binance BTC/USDT closes 7 December at $47,295, the 50-day average reclaimed at the December 1 swing high, as Monday spot ETF inflows squeeze shorts trapped below that shelf.";

function checkGate(text: string): void {
  // Bounty gate: UTF-8 text of 1 to 240 characters, not only whitespace.
  const chars = [...text].length;
  if (chars < 1 || chars > 240) {
    throw new Error(`entry has ${chars} characters, outside the 1-240 gate`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // Judge brief: exactly one exact USD price plus one sentence of reasoning.
  const prices = text.match(/\$[0-9][0-9,]*/g) ?? [];
  if (prices.length !== 1) {
    throw new Error(`entry must hold exactly one USD price, found ${prices.length}`);
  }
  const periods = [...text].filter((c) => c === ".").length;
  if (periods !== 1 || !text.endsWith(".")) {
    throw new Error("entry must be exactly one sentence ending in a period");
  }
}

function main(): void {
  checkGate(ENTRY);
  // Harness sets MAKEFUN_OUTPUT_DIR; the rules name /output/entry.txt,
  // so /output is the fallback when the variable is unset.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("read-back mismatch: entry.txt does not hold the entry text");
  }
  console.log(`wrote ${outPath} (${[...ENTRY].length} chars, ${Buffer.byteLength(ENTRY, "utf8")} bytes)`);
}

main();
