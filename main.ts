// Boost X daily 20261210 entrypoint.
//
// Reads POSTS.json next to this module, validates that it names exactly
// four distinct x.com status URLs, and copies POSTS.json into the output
// directory (MAKEFUN_OUTPUT_DIR, else /output) for the grader.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const STATUS_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const EXPECTED_POSTS = 4;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

const moduleDir = dirname(fileURLToPath(import.meta.url));
const postsPath = join(moduleDir, "POSTS.json");

let raw: string;
try {
  raw = readFileSync(postsPath, "utf8");
} catch {
  fail(`cannot read POSTS.json at ${postsPath}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail("POSTS.json is not valid JSON");
}

const posts: unknown =
  parsed !== null && typeof parsed === "object" && "posts" in parsed
    ? (parsed as { posts: unknown }).posts
    : undefined;

if (!Array.isArray(posts)) {
  fail('POSTS.json must be an object with a "posts" array');
}
if (posts.length !== EXPECTED_POSTS) {
  fail(`POSTS.json must name exactly ${EXPECTED_POSTS} posts, found ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== "string" || !STATUS_URL.test(post)) {
    fail(`not an x.com status URL: ${JSON.stringify(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  fail("POSTS.json contains duplicate post URLs");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
// Write the exact bytes that were just validated, so the grader sees
// precisely the POSTS.json this run approved.
writeFileSync(join(outputDir, "POSTS.json"), raw);

console.log(`ok: ${posts.length} post URLs validated, POSTS.json copied to ${outputDir}`);
