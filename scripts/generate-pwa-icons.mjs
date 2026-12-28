import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

// CRC32 helper for PNG chunks
const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[i] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}
function encodePng(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}
function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}
function mix(a, b, t) {
  return a + (b - a) * t;
}
function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

// Signed distance to rounded rectangle centered at (0,0) with half-size (hx, hy) and radius r
function sdRoundRect(px, py, hx, hy, r) {
  const qx = Math.abs(px) - hx + r;
  const qy = Math.abs(py) - hy + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

// Draw crisp geometric "GN" monogram + crown inside normalized coords [-1, 1]
function monogramCoverage(x, y, aa) {
  // Subtle geometric crown above GN
  const crownBase = Math.max(
    distToSegment(x, y, -0.22, -0.34, 0.22, -0.34) - 0.022,
    distToSegment(x, y, -0.22, -0.34, -0.25, -0.45) - 0.020,
    distToSegment(x, y, -0.25, -0.45, -0.10, -0.39) - 0.020,
    distToSegment(x, y, -0.10, -0.39, 0.00, -0.50) - 0.022,
    distToSegment(x, y, 0.00, -0.50, 0.10, -0.39) - 0.020,
    distToSegment(x, y, 0.10, -0.39, 0.25, -0.45) - 0.020,
    distToSegment(x, y, 0.25, -0.45, 0.22, -0.34) - 0.020
  );
  // Crown is actually min distance of strokes
  const crownDist = Math.min(
    distToSegment(x, y, -0.21, -0.33, 0.21, -0.33),
    distToSegment(x, y, -0.21, -0.33, -0.24, -0.44),
    distToSegment(x, y, -0.24, -0.44, -0.10, -0.38),
    distToSegment(x, y, -0.10, -0.38, 0.00, -0.49),
    distToSegment(x, y, 0.00, -0.49, 0.10, -0.38),
    distToSegment(x, y, 0.10, -0.38, 0.24, -0.44),
    distToSegment(x, y, 0.24, -0.44, 0.21, -0.33)
  );
  void crownBase;
  const crownAlpha = 1 - smoothstep(0.019 - aa, 0.019 + aa, crownDist);

  // Letter G centered around x=-0.23, y=0.06 with smooth rounded arc endpoints
  const gx = x + 0.23;
  const gy = y - 0.06;
  const gR = 0.19;
  // Build G outer C-arc using smooth angle-clamped SDF (opening from -0.58 rad to 0.04 rad)
  const gStart = 0.04;
  const gEnd = Math.PI * 2 - 0.58;
  let gTheta = Math.atan2(gy, gx);
  if (gTheta < 0) gTheta += Math.PI * 2;
  let gArcDist;
  if (gTheta >= gStart && gTheta <= gEnd) {
    gArcDist = Math.abs(Math.hypot(gx, gy) - gR);
  } else {
    const d1 = Math.hypot(gx - Math.cos(gStart) * gR, gy - Math.sin(gStart) * gR);
    const d2 = Math.hypot(gx - Math.cos(gEnd) * gR, gy - Math.sin(gEnd) * gR);
    gArcDist = Math.min(d1, d2);
  }
  const gBarDist = Math.min(
    distToSegment(gx, gy, 0.02, 0.015, 0.19, 0.015),
    distToSegment(gx, gy, 0.19, 0.015, 0.19, 0.07)
  );
  const gDist = Math.min(gArcDist, gBarDist);
  const gStroke = 0.056;
  const gAlpha = 1 - smoothstep(gStroke - aa, gStroke + aa, gDist);

  // Letter N centered around x=0.25, y=0.06
  const nx = x - 0.25;
  const ny = y - 0.06;
  const nDist = Math.min(
    distToSegment(nx, ny, -0.14, -0.18, -0.14, 0.18),
    distToSegment(nx, ny, -0.14, -0.18, 0.14, 0.18),
    distToSegment(nx, ny, 0.14, -0.18, 0.14, 0.18)
  );
  const nStroke = 0.054;
  const nAlpha = 1 - smoothstep(nStroke - aa, nStroke + aa, nDist);

  return {
    whiteAlpha: Math.max(gAlpha, nAlpha),
    goldAlpha: crownAlpha,
  };
}

function renderIcon(size, { maskable = false, rounded = false } = {}) {
  const rgba = Buffer.alloc(size * size * 4);
  const scale = maskable ? 0.68 : 0.86;
  const aa = 2.2 / size;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = (px + 0.5) / size;
      const v = (py + 0.5) / size;
      const cx = (u - 0.5) * 2;
      const cy = (v - 0.5) * 2;

      // Emerald gradient background (#059669 -> #047857 -> #064e3b)
      const grad = clamp(0.15 + 0.45 * u + 0.55 * v);
      let r = mix(10, 6, grad);
      let g = mix(172, 78, grad);
      let b = mix(118, 59, grad);
      // Soft top-left highlight matching #059669 vibrancy
      const spot = Math.max(0, 1 - Math.hypot(u - 0.25, v - 0.2) * 1.35);
      r = mix(r, 16, spot * 0.45);
      g = mix(g, 185, spot * 0.45);
      b = mix(b, 129, spot * 0.45);

      let alpha = 1;
      if (rounded) {
        const bgDist = sdRoundRect(cx, cy, 0.98, 0.98, 0.42);
        alpha = 1 - smoothstep(-aa, aa, bgDist);
      }

      // Inner artwork scaled to respect maskable safe-zone (16% padding around edges)
      const ax = cx / scale;
      const ay = cy / scale;
      const aNorm = Math.hypot(ax, ay);

      // Subtle inner darker emerald medallion disc
      const discAlpha = 1 - smoothstep(0.68 - aa, 0.68 + aa, aNorm);
      if (discAlpha > 0) {
        r = mix(r, 4, discAlpha * 0.30);
        g = mix(g, 92, discAlpha * 0.30);
        b = mix(b, 65, discAlpha * 0.30);
      }

      // Crisp white/mint emblem ring
      const ringDist = Math.abs(aNorm - 0.72);
      const ringAlpha = 1 - smoothstep(0.048 - aa, 0.048 + aa, ringDist);
      if (ringAlpha > 0) {
        r = mix(r, 236, ringAlpha * 0.95);
        g = mix(g, 253, ringAlpha * 0.95);
        b = mix(b, 245, ringAlpha * 0.95);
      }

      // Subtle bottom bar accent
      const barDist = distToSegment(ax, ay, -0.26, 0.40, 0.26, 0.40);
      const barAlpha = 1 - smoothstep(0.022 - aa, 0.022 + aa, barDist);
      if (barAlpha > 0) {
        r = mix(r, 167, barAlpha * 0.9);
        g = mix(g, 243, barAlpha * 0.9);
        b = mix(b, 208, barAlpha * 0.9);
      }

      const { whiteAlpha, goldAlpha } = monogramCoverage(ax, ay, aa / scale);
      if (goldAlpha > 0) {
        r = mix(r, 254, goldAlpha);
        g = mix(g, 243, goldAlpha);
        b = mix(b, 199, goldAlpha);
      }
      if (whiteAlpha > 0) {
        r = mix(r, 255, whiteAlpha);
        g = mix(g, 255, whiteAlpha);
        b = mix(b, 255, whiteAlpha);
      }

      const idx = (py * size + px) * 4;
      rgba[idx] = Math.round(clamp(r, 0, 255));
      rgba[idx + 1] = Math.round(clamp(g, 0, 255));
      rgba[idx + 2] = Math.round(clamp(b, 0, 255));
      rgba[idx + 3] = Math.round(clamp(alpha, 0, 1) * 255);
    }
  }
  return encodePng(size, size, rgba);
}

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
const outputs = [
  { file: 'pwa-192x192.png', size: 192, opts: { maskable: false, rounded: true } },
  { file: 'pwa-512x512.png', size: 512, opts: { maskable: false, rounded: true } },
  { file: 'pwa-maskable-512x512.png', size: 512, opts: { maskable: true, rounded: false } },
  { file: 'apple-touch-icon.png', size: 180, opts: { maskable: false, rounded: false } },
];

for (const out of outputs) {
  const png = renderIcon(out.size, out.opts);
  const fullPath = path.resolve(PUBLIC_DIR, out.file);
  if (!fullPath.startsWith(PUBLIC_DIR + path.sep)) {
    throw new Error('Lokasi output ikon tidak valid.');
  }
  fs.writeFileSync(fullPath, png);
  console.log(`Generated ${out.file} (${out.size}x${out.size}, ${png.length} bytes)`);
}
