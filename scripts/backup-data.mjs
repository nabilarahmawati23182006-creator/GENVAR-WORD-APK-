import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.resolve(ROOT, 'data');
const BACKUPS_ROOT = path.resolve(ROOT, 'backups');

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const targetDir = path.resolve(BACKUPS_ROOT, stamp);

if (!targetDir.startsWith(BACKUPS_ROOT + path.sep)) {
  console.error('Lokasi cadangan tidak valid.');
  process.exit(1);
}

if (!fs.existsSync(DATA_DIR)) {
  console.log('Folder data belum ada; tidak ada file untuk dicadangkan.');
  process.exit(0);
}

fs.mkdirSync(targetDir, { recursive: true });

const files = fs.readdirSync(DATA_DIR).filter((name) => name.endsWith('.json'));
let copied = 0;
let totalBytes = 0;

for (const name of files) {
  const src = path.resolve(DATA_DIR, name);
  const dst = path.resolve(targetDir, name);
  if (!src.startsWith(DATA_DIR + path.sep) || !dst.startsWith(targetDir + path.sep)) {
    continue;
  }
  const stat = fs.statSync(src);
  if (!stat.isFile()) continue;
  fs.copyFileSync(src, dst);
  copied += 1;
  totalBytes += stat.size;
}

const manifest = {
  app: 'GENVAR WORD',
  packageId: 'com.aistudio.genvarworld.vqyphb',
  createdAt: new Date().toISOString(),
  fileCount: copied,
  totalBytes,
  files,
};
fs.writeFileSync(path.resolve(targetDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

console.log(`Cadangan selesai: ${copied} file (${totalBytes} byte) -> backups/${stamp}`);
