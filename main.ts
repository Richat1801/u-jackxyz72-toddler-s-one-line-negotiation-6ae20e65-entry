// Toddler's One-Line Negotiation — make.fun entry
// One line, max 120 chars: a toddler negotiating bedtime, vegetables,
// or one more story. Judge order: on-topic, real toddler voice/logic,
// joke lands in one read, freshness, truly one line.
//
// Strategy: a bank of original candidates, each scored deterministically
// against the judge's criteria, then the winner is gate-validated
// (single line, 1..120 chars, non-blank) before writing /output/entry.txt.
// No network, no randomness, Node 22 standard library only.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  line: string;
  topic: "bedtime" | "vegetables" | "story";
  // Hand-set editorial notes feeding the deterministic scorer.
  toddlerLogic: number; // 0..10 child reasoning, not adult baby-talk
  oneReadJoke: number; // 0..10 lands without a second pass
  freshness: number; // 0..10 avoids stock broccoli/bedtime beats
}

const CANDIDATES: Candidate[] = [
  {
    line: "Please, one more story—the little one where the bunny says please and gets one more story, like me.",
    topic: "story",
    toddlerLogic: 10,
    oneReadJoke: 9,
    freshness: 9,
  },
  {
    line: "I'm not awake, Mommy, I'm just checking you're still awake so you don't get scared.",
    topic: "bedtime",
    toddlerLogic: 9,
    oneReadJoke: 9,
    freshness: 8,
  },
  {
    line: "I'll go to bed when the moon does, it started staying up way before me.",
    topic: "bedtime",
    toddlerLogic: 8,
    oneReadJoke: 8,
    freshness: 8,
  },
  {
    line: "I can't eat the peas, they're still rolling and I don't chase my dinner, that's for dogs.",
    topic: "vegetables",
    toddlerLogic: 8,
    oneReadJoke: 8,
    freshness: 7,
  },
  {
    line: "If I eat the peas they have to live in my tummy, and that's not nice to the peas.",
    topic: "vegetables",
    toddlerLogic: 9,
    oneReadJoke: 7,
    freshness: 8,
  },
  {
    line: "One more story and I'll pretend to sleep so good you'll think I'm really sleeping.",
    topic: "story",
    toddlerLogic: 8,
    oneReadJoke: 8,
    freshness: 7,
  },
  {
    line: "I'm not tired, my eyes are just blinking slow because they're practicing.",
    topic: "bedtime",
    toddlerLogic: 8,
    oneReadJoke: 7,
    freshness: 7,
  },
  {
    line: "You read the short one, but do all the voices and say goodnight two times at the end.",
    topic: "story",
    toddlerLogic: 7,
    oneReadJoke: 7,
    freshness: 7,
  },
  {
    line: "I ate a carrot yesterday so my eyes can already see tomorrow, no more carrots today.",
    topic: "vegetables",
    toddlerLogic: 7,
    oneReadJoke: 7,
    freshness: 6,
  },
  {
    line: "If broccoli is a little tree, eating it makes me a giant, and giants don't have bedtime.",
    topic: "vegetables",
    toddlerLogic: 7,
    oneReadJoke: 7,
    freshness: 5,
  },
  {
    line: "Five more minutes, but the big minutes, not the little ones you always pick.",
    topic: "bedtime",
    toddlerLogic: 7,
    oneReadJoke: 6,
    freshness: 6,
  },
  {
    line: "I'll eat three bites if you count them slow and one of them can be the bread.",
    topic: "vegetables",
    toddlerLogic: 8,
    oneReadJoke: 6,
    freshness: 6,
  },
  {
    line: "Read it again but skip the boring page and don't skip the page you always skip.",
    topic: "story",
    toddlerLogic: 7,
    oneReadJoke: 6,
    freshness: 6,
  },
  {
    line: "My tummy said no thank you to the beans, I asked it two times already.",
    topic: "vegetables",
    toddlerLogic: 7,
    oneReadJoke: 6,
    freshness: 5,
  },
  {
    line: "One more story, I already did the please part and the puppy eyes, now it's your turn.",
    topic: "story",
    toddlerLogic: 8,
    oneReadJoke: 8,
    freshness: 7,
  },
  {
    line: "If I sleep now tomorrow comes faster, and I don't want tomorrow, I want story.",
    topic: "bedtime",
    toddlerLogic: 8,
    oneReadJoke: 7,
    freshness: 7,
  },
];

// --- Deterministic scoring against the judge's criteria -------------------

const TOPIC_WORDS = [
  "bed", "sleep", "awake", "tired", "story", "read", "peas", "broccoli",
  "carrot", "beans", "eat", "bites", "goodnight", "minutes",
];

// Phrases a real toddler reaches for: please, concrete animals/objects,
// self-reference, simple connectors. Adult joke scaffolding is penalised.
const TODDLER_MARKERS = ["please", "mommy", "like me", "my tummy", "bunny", "dog"];
const ADULT_MARKERS = ["technically", "contract", "negotiate", "deal", "lawyer", "boss"];

function score(c: Candidate): number {
  const text = c.line.toLowerCase();
  let s = 0;

  // 1. On topic: must name the negotiation plainly.
  if (TOPIC_WORDS.some((w) => text.includes(w))) s += 20;

  // 2. Toddler voice: editorial logic score plus spoken markers.
  s += c.toddlerLogic * 3;
  for (const m of TODDLER_MARKERS) if (text.includes(m)) s += 2;
  for (const m of ADULT_MARKERS) if (text.includes(m)) s -= 8;

  // 3. One-read joke. A single spoken breath helps: one natural pause
  //    (comma or dash) and no written-only punctuation.
  s += c.oneReadJoke * 3;
  const pauses = (c.line.match(/[,—]/g) ?? []).length;
  if (pauses >= 1 && pauses <= 3) s += 3; // a toddler takes little breaths
  if (/[;:()]/.test(c.line)) s -= 5;

  // 4. Freshness.
  s += c.freshness * 2;

  // 5. Truly one line, comfortably inside 120 chars. Sweet spot is a
  //    full spoken breath (~70-110 chars); padding and stubs lose points.
  const len = [...c.line].length;
  if (len >= 70 && len <= 110) s += 6;
  else if (len > 110 && len <= 120) s += 2;
  if (c.line.includes("\n")) s -= 100;

  return s;
}

function gateValid(line: string): boolean {
  const chars = [...line];
  return (
    chars.length >= 1 &&
    chars.length <= 120 &&
    line.trim().length > 0 &&
    !line.includes("\n") &&
    !line.includes("\r")
  );
}

function pickWinner(): Candidate {
  const ranked = CANDIDATES
    .filter((c) => gateValid(c.line))
    .map((c) => ({ c, s: score(c) }))
    .sort((a, b) => b.s - a.s || a.c.line.localeCompare(b.c.line));
  if (ranked.length === 0) throw new Error("no gate-valid candidate");
  return ranked[0].c;
}

const winner = pickWinner();
if (!gateValid(winner.line)) throw new Error("winner failed the gate");

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), winner.line, "utf8");
console.log(`winner (${[...winner.line].length} chars, score ${score(winner)}): ${winner.line}`);
