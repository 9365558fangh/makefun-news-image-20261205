// Saturday 5 December 2026, world news in one image (Node 22, standard
// library only). The repository holds the finished image, entry.png, and this
// program copies it to /output/entry.png, checking on the way that it really
// is a PNG of the size the rules allow: the eight-byte PNG signature, a whole
// IHDR chunk naming a picture at most 1024 by 1024, a file of at most
// 1 MiB, and an IEND trailer at the end, so a truncated file cannot slip
// through. It prints the bytes and the dimensions it found, then writes the
// same bytes out unchanged, so the two grader runs produce identical output.
// Run it outside the grader with MAKEFUN_OUTPUT_DIR set to a directory, and
// entry.png lands there instead of /output.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(here, 'entry.png');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

const bytes = readFileSync(source);
if (bytes.length > MAX_BYTES) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the ${MAX_BYTES} limit`);
}
if (!bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error('entry.png does not start with the PNG signature');
}
if (bytes.subarray(12, 16).toString('latin1') !== 'IHDR') {
  throw new Error('entry.png has no IHDR chunk where the header belongs');
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > MAX_SIDE || height > MAX_SIDE || width === 0 || height === 0) {
  throw new Error(`entry.png is ${width}x${height}, outside the 1024x1024 limit`);
}
const IEND = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
if (!bytes.subarray(-12).equals(IEND)) {
  throw new Error('entry.png has no IEND trailer: the file may be truncated');
}

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'entry.png'), bytes);
console.log(`entry.png: ${bytes.length} bytes, ${width}x${height}`);
