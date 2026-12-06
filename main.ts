// Bitcoin Closing Price on 7 December — remake entry program.
// Bounty slug: u-shino-bitcoin-closing-price-on-7-december-ce99d0a2
//
// The whole job of this file: drop one fixed price-call sentence into
// entry.txt inside whatever output directory the harness hands us.
// Nothing here reads the clock, rolls dice, or touches the network,
// so two runs always produce the exact same bytes. Node stdlib only.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The call itself: one exact dollar figure for the Binance BTC/USDT
// daily close on Monday 7 December 2026, plus a single sentence saying
// why that number — the 50-day average reclaimed at the December 1
// swing high, with Monday's resumed spot ETF inflows squeezing the
// shorts parked underneath that shelf.
const CALL =
  "Binance BTC/USDT closes 7 December at $47,295, the 50-day average reclaimed at the December 1 swing high, as Monday spot ETF inflows squeeze shorts trapped below that shelf.";

// Refuse to emit anything the bounty gate or the judge brief would
// throw out: the gate wants UTF-8 text between 1 and 240 characters
// that is not pure whitespace; the brief wants exactly one USD price
// and exactly one sentence.
function assertEntryIsLegal(text: string): void {
  const length = [...text].length;
  if (length === 0 || length > 240) {
    throw new Error(`entry length ${length} is outside the 1-240 character gate`);
  }
  if (text.trim() === "") {
    throw new Error("entry is nothing but whitespace");
  }
  if (text.startsWith(" ") || text.endsWith(" ")) {
    throw new Error("entry carries stray leading or trailing space");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must stay on a single line");
  }
  const dollarFigures = text.match(/\$[0-9][0-9,]*/g) ?? [];
  if (dollarFigures.length !== 1) {
    throw new Error(`expected exactly one USD price, counted ${dollarFigures.length}`);
  }
  const fullStops = text.split(".").length - 1;
  if (fullStops !== 1 || !text.endsWith(".")) {
    throw new Error("entry must be a single sentence closed by one full stop");
  }
}

function run(): void {
  assertEntryIsLegal(CALL);
  // The harness points MAKEFUN_OUTPUT_DIR at its sandbox folder; the
  // rules text names /output/entry.txt, so fall back to /output.
  const folder = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(folder, { recursive: true });
  const target = join(folder, "entry.txt");
  writeFileSync(target, CALL, "utf8");
  // Read the file straight back: if the bytes on disk drifted from the
  // constant above, fail loudly instead of shipping a silent mismatch.
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== CALL) {
    throw new Error("entry.txt on disk does not match the intended call");
  }
  const bytes = Buffer.byteLength(CALL, "utf8");
  console.log(`entry.txt written to ${target} (${[...CALL].length} chars, ${bytes} bytes)`);
}

run();
