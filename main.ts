import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

// The three replacements run in the brief's order: keys, then emails
// on the result, then cards on that result.  Keys and cards use the
// brief's own patterns (the card pattern unrolled).  The email pattern
// is the expensive one as a regex -- it retries its local part at
// every word character -- so emails are found by scanning for '@'
// instead, which is equivalent: for a given '@' the local part is the
// maximal run of local characters before it (bounded by the end of
// the previous match), and the domain part ends after the letter run
// following the rightmost dot that has at least two letters after it
// and at least one domain character before it, which is exactly where
// the greedy domain part backtracks to.  '@' signs are taken left to
// right and a failed one cannot hide an earlier-starting match, since
// no local part can contain '@'.
//
// The log is handled as a latin1 string, one character per byte, so
// every byte the patterns do not take is written back unchanged,
// including multi-byte UTF-8 sequences (their bytes are never word
// characters, letters, or digits, just as the characters are not).

const TABLE = new Uint8Array(256);
for (let c = 48; c <= 57; c++) TABLE[c] = 3; // digit: local + domain
for (let c = 65; c <= 90; c++) TABLE[c] = 7; // letter: local + domain + letter
for (let c = 97; c <= 122; c++) TABLE[c] = 7;
for (const ch of '._%+-') TABLE[ch.charCodeAt(0)] |= 1;
TABLE[46] |= 2; // '.' in a domain
TABLE[45] |= 2; // '-' in a domain

function redactEmails(s: string): string {
  const len = s.length;
  let parts: string[] | null = null;
  let last = 0; // end of the previous match; output is copied from here
  let search = 0;
  for (;;) {
    const a = s.indexOf('@', search);
    if (a < 0) break;
    let start = a;
    while (start > last && (TABLE[s.charCodeAt(start - 1)] & 1)) start--;
    let dot = -1;
    for (let p = a + 1; p < len; p++) {
      const c = s.charCodeAt(p);
      if (!(TABLE[c] & 2)) break;
      if (c === 46 && p > a + 1 &&
          (TABLE[s.charCodeAt(p + 1)] & 4) &&
          (TABLE[s.charCodeAt(p + 2)] & 4)) {
        dot = p;
      }
    }
    if (start < a && dot >= 0) {
      let end = dot + 1;
      while (end < len && (TABLE[s.charCodeAt(end)] & 4)) end++;
      if (parts === null) parts = [];
      parts.push(s.slice(last, start), '[EMAIL]');
      last = end;
      search = end;
    } else {
      search = a + 1;
    }
  }
  if (parts === null) return s;
  parts.push(s.slice(last));
  return parts.join('');
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const text = readFileSync(inDir + '/' + name).toString('latin1');
const clean = redactEmails(
  text.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]'),
).replace(/\b[0-9]{4}[- ]?[0-9]{4}[- ]?[0-9]{4}[- ]?[0-9]{4}\b/g, '[CARD]');
const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
// Write the redacted log byte-for-byte in latin1, preserving non-ASCII bytes.
writeFileSync(outDir + '/' + outName, clean, 'latin1');
