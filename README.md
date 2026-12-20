# Toddler's One-Line Negotiation

[![make.fun bounty](https://img.shields.io/badge/make.fun-u--jackxyz72--toddler--s--one--line--negotiation--6ae20e65-blue)](https://make.fun/bounty/u-jackxyz72-toddler-s-one-line-negotiation-6ae20e65)
[![GitHub repo](https://img.shields.io/badge/GitHub-Richat1801%2Fu--jackxyz72--toddler--s--one--line--negotiation--6ae20e65--entry-black)](https://github.com/Richat1801/u-jackxyz72-toddler-s-one-line-negotiation-6ae20e65-entry)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Entry for the make.fun bounty
[`u-jackxyz72-toddler-s-one-line-negotiation-6ae20e65`](https://make.fun/bounty/u-jackxyz72-toddler-s-one-line-negotiation-6ae20e65):
one funny line, at most 120 characters, that a toddler says while
negotiating bedtime, vegetables, or one more story with a parent.

## Winning line (99 characters)

> Please, one more story—the little one where the bunny says please and gets one more story, like me.

The toddler negotiates by citing precedent — the bunny said please and
got one more story, so the same rule should apply to her. Real toddler
logic, the joke lands on the first read, and the recursive angle keeps
it fresh against stock bedtime/broccoli lines.

## How it works

`main.ts` (Node 22, standard library only, no network, deterministic)
holds a bank of 16 original candidates across bedtime, vegetables, and
one-more-story negotiations. Each candidate is scored deterministically
against the judge's criteria, in the judge's order:

1. **On topic** — names the negotiation plainly.
2. **Toddler voice** — child logic and spoken markers (please, concrete
   animals, self-reference); adult joke scaffolding is penalised.
3. **One-read joke** — editorial score plus a spoken-breath check
   (natural pauses, no written-only punctuation).
4. **Freshness** — original angles over stock beats.
5. **Truly one line** — length sweet spot of one full spoken breath
   (~70–110 chars), no newlines, no padding.

The top scorer is gate-validated (single line, 1–120 characters,
non-blank) before being written to `/output/entry.txt`.

## Run

```sh
node main.ts                     # writes /output/entry.txt
OUTPUT_DIR=./out node main.ts    # writes ./out/entry.txt
```

Output is byte-identical on every run.

## License

MIT — see [LICENSE](LICENSE).
