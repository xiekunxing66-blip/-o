import * as fs from "node:fs";

// Fastest Top-10 Word Counter.
// Reads the whole text from stdin and prints the 10 most frequent
// words, one per line as "word count".
// A word is a maximal run of ASCII letters a-z / A-Z. Comparison is
// case-insensitive and output is lower case. Every other byte is a
// separator. Lines are sorted by count descending, ties by word in
// byte order. Fewer than 10 distinct words: print them all.
// No dependencies, no model, no network, no files besides stdin.

const buf: Buffer = fs.readFileSync(0);
const n: number = buf.length;
const counts: Map<string, number> = new Map<string, number>();

let i: number = 0;
while (i < n) {
  let c: number = buf[i];
  if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) {
    const s: number = i;
    i++;
    while (i < n) {
      c = buf[i];
      if (c >= 65 && c <= 90) {
        buf[i] = c + 32;
        i++;
      } else if (c >= 97 && c <= 122) {
        i++;
      } else {
        break;
      }
    }
    if (buf[s] >= 65 && buf[s] <= 90) buf[s] += 32;
    const w: string = buf.toString("latin1", s, i);
    const old: number | undefined = counts.get(w);
    counts.set(w, old === undefined ? 1 : old + 1);
  } else {
    i++;
  }
}

const top: Array<[string, number]> = [];
const cmp = (a: [string, number], b: [string, number]): number =>
  b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);

for (const entry of counts) {
  if (top.length < 10) {
    top.push(entry);
    // Sort only once the top 10 is full; before that the worst
    // element is not needed yet, so the intermediate sorts are
    // wasted work on large distinct-word counts.
    if (top.length === 10) top.sort(cmp);
  } else {
    const last: [string, number] = top[9];
    if (entry[1] > last[1] || (entry[1] === last[1] && entry[0] < last[0])) {
      top[9] = entry;
      top.sort(cmp);
    }
  }
}

if (top.length > 0) {
  top.sort(cmp);
  process.stdout.write(top.map((e: [string, number]) => e[0] + " " + e[1]).join("\n") + "\n");
}
