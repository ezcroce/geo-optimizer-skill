// Estrae le librerie di sistema incluse in @sparticuz/chromium (servono anche fuori da Amazon Linux 2023).
// render.mjs imposta LD_LIBRARY_PATH con il risultato.
import { inflate } from '@sparticuz/chromium';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const BIN = join(dirname(fileURLToPath(import.meta.url)), 'node_modules/@sparticuz/chromium/bin');

export async function ensureLibs() {
  const alTar = join(BIN, 'al2023.tar.br');
  if (existsSync(alTar) && !existsSync('/tmp/al2023/lib')) await inflate(alTar);
  const candidates = ['/tmp/al2023/lib', '/tmp/lib', '/tmp/al2023/lib64'];
  return candidates.filter(p => existsSync(p)).join(':');
}
