// Entry program for the make.fun bounty "Boost make.fun's newest posts on X".
//
// The entry itself is the set of posts named in POSTS.json next to this file:
// four quote posts from one X account, each answering a different recent post
// by @makefunai. This program only has to hand POSTS.json to the grader, so
// it finds the file, sanity-checks its shape, and copies it into the output
// directory. Node 22, standard library only, no network.
//
// Where the repository lives depends on who runs it: the grader mounts it and
// points MAKEFUN_BOT_DIR / MAKEFUN_OUTPUT_DIR at its own paths, while a local
// run just uses the folder this file sits in.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));

// Work out which directory holds POSTS.json: the explicit bot dir first,
// then the grader's usual mount, then this script's own folder.
const botDirCandidates = [process.env.MAKEFUN_BOT_DIR, "/bot", scriptDir];
let sourcePath: string | undefined;
for (const dir of botDirCandidates) {
  if (dir && existsSync(join(dir, "POSTS.json"))) {
    sourcePath = join(dir, "POSTS.json");
    break;
  }
}
if (!sourcePath) {
  console.error("POSTS.json was not found in any expected location");
  process.exit(1);
}

// Refuse to hand over a malformed list: it must parse, name 1-4 posts, and
// every entry must look like the address of a post on X. Catching a typo here
// is cheaper than having the grader refuse the whole entry over one bad line.
const parsed: unknown = JSON.parse(readFileSync(sourcePath, "utf8"));
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json must name between one and four posts");
  process.exit(1);
}
const postAddress = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== "string" || !postAddress.test(post)) {
    console.error(`POSTS.json entry is not an X post address: ${String(post)}`);
    process.exit(1);
  }
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, "POSTS.json"));
console.log(`handed over ${posts.length} post(s) from ${sourcePath}`);
