// Encrypts the page + song behind a passphrase and writes one self-contained index.html.
// usage: GATE_PASS="the secret phrase" node build.mjs <page.html> <song.mp3 | none> <out.html>
import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , pagePath, songPath, outPath] = process.argv;
const pass = process.env.GATE_PASS;
if (!pagePath || !songPath || !outPath || !pass) {
  console.error('usage: GATE_PASS="..." node build.mjs <page.html> <song.mp3> <out.html>');
  process.exit(1);
}

const ITER = 1_000_000;
// Must match norm() in the gate page.
const norm = s => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');

// Bake any images/<name> files referenced by the page straight into it, so everything ships in one encrypted file.
import { existsSync } from 'node:fs';
let pageText = readFileSync(pagePath, 'utf8');
let inlined = 0;
pageText = pageText.replace(/(['"])images\/([\w.-]+\.(?:jpe?g|png|webp))\1/g, (whole, q, file) => {
  const fp = join(dirname(pagePath), 'images', file);
  if (!existsSync(fp)) return whole;
  const ext = file.split('.').pop().toLowerCase();
  const mime = ext === 'jpg' ? 'jpeg' : ext;
  inlined++;
  return q + 'data:image/' + mime + ';base64,' + readFileSync(fp).toString('base64') + q;
});
pageText = pageText.replace(/(['"])audio\/([\w.-]+\.mp3)\1/g, (whole, q, file) => {
  const fp = join(dirname(pagePath), 'audio', file);
  if (!existsSync(fp)) return whole;
  inlined++;
  return q + 'data:audio/mpeg;base64,' + readFileSync(fp).toString('base64') + q;
});
console.log('photos baked in:', inlined);
const html = Buffer.from(pageText, 'utf8');
const song = songPath === 'none' ? Buffer.alloc(0) : readFileSync(songPath);
const head = Buffer.alloc(4);
head.writeUInt32BE(html.length);
const plain = Buffer.concat([head, html, song]);

const salt = randomBytes(16);
const iv = randomBytes(12);
const key = pbkdf2Sync(Buffer.from(norm(pass), 'utf8'), salt, ITER, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const enc = Buffer.concat([cipher.update(plain), cipher.final(), cipher.getAuthTag()]); // WebCrypto expects ciphertext||tag

const here = dirname(fileURLToPath(import.meta.url));
let tpl = readFileSync(join(here, 'gate.template.html'), 'utf8');
for (const k of ['__SALT__', '__IV__', '__ITER__', '__PAYLOAD__', '__BUILD__']) {
  if (tpl.split(k).length !== 2) throw new Error('template placeholder problem: ' + k);
}
tpl = tpl
  .replace('__SALT__', () => salt.toString('base64'))
  .replace('__IV__', () => iv.toString('base64'))
  .replace('__ITER__', () => String(ITER))
  .replace('__BUILD__', () => 'v' + new Date().toISOString().slice(5, 16).replace(/[-:T]/g, ''))
  .replace('__PAYLOAD__', () => enc.toString('base64'));

writeFileSync(outPath, tpl);
console.log('wrote', outPath, (tpl.length / 1048576).toFixed(2) + ' MB');
