// The Daily Broadsheet — 26 November 2026 edition.
//
// This entry ships a finished front page: a broadsheet-style poster
// that sums up Thursday 26 November 2026 in a single 1024x1024 image.
// The artwork lives beside this file as entry.png; the job of this
// program is simply to deliver it, untouched, to the output folder
// the harness points at through MAKEFUN_OUTPUT_DIR (default /output).
//
// Node 22, standard library only, no network. Running it any number
// of times always yields the exact same bytes.

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The stories on today's front page, lead first. Kept here as the
// edition's manifest, so this file records what the poster shows.
const frontPage: string[] = [
  "Trump's tariff war, act two — tariffs of up to 25% proposed on Indian goods",
  "Kim calls for diversified use of tactical nuclear weapons",
  "Storm postpones New York's Thanksgiving Day parade",
  "Awami League calls a Nov 27-28 shutdown in Bangladesh",
  "Six dead in a plane crash off the southern US coast",
  "Nearly 2,000 migrants reach the Canary Islands in one day",
  "South Africa outplay Bangladesh to sweep the Test series 2-0",
  "South African court rules the Ramaphosa impeachment report unlawful",
];

const posterName = "entry.png";
const homeDir = dirname(fileURLToPath(import.meta.url));

function bail(message: string): never {
  console.error("broadsheet: " + message);
  process.exit(1);
}

// A real PNG always opens with these eight bytes; checking them is a
// cheap guard against shipping a truncated or wrong file.
function startsWithPngSignature(bytes: Uint8Array): boolean {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  return magic.every((value, index) => bytes[index] === value);
}

function deliver(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const source = join(homeDir, posterName);
  if (!existsSync(source)) bail("missing poster file at " + source);

  const payload = readFileSync(source);
  if (!startsWithPngSignature(payload)) bail("poster is not a PNG image");

  // Write to a staging name first, then rename, so the output folder
  // never holds a half-copied poster.
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, posterName);
  const staging = join(outDir, posterName + ".part");
  copyFileSync(source, staging);
  renameSync(staging, target);

  const placed = readFileSync(target);
  if (placed.length !== payload.length) bail("delivered file is incomplete");

  console.log(
    "broadsheet: delivered " + placed.length + " bytes — lead: " + frontPage[0],
  );
}

deliver();
