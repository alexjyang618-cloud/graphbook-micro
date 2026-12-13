// Draws the app mark and writes assets/icon.svg, assets/icon.png and assets/icon.ico.
// The mark is a production-possibilities graph: two axes, a frontier with the attainable region filled,
// and a point beyond it. It has no backing tile; a thin dark keyline keeps it readable on light surfaces.
// No dependencies: shapes are rasterised by supersampling, PNGs are encoded with Node's zlib.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');

// Geometry on a 256 canvas.
const AXIS_X = 58, AXIS_Y = 226, TOP = 28, RIGHT = 240;
const ENTER = [AXIS_X, 90], END = [224, AXIS_Y], DOT = { x: 192, y: 86, r: 22 };
const TRI = [ENTER, END, [AXIS_X, AXIS_Y]];
const INK = [245, 245, 243], HALO = [11, 11, 12];   // light mark, dark keyline: solid on a dark taskbar, outlined on a light one

// Distance to a segment drawn with square caps of half-width w (negative inside).
function bar(px, py, a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const u = (px - a[0]) * ux + (py - a[1]) * uy - len / 2, v = -(px - a[0]) * uy + (py - a[1]) * ux;
  const qx = Math.abs(u) - (len / 2 + w), qy = Math.abs(v) - w;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0);
}
function segDist(px, py, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
}
function triDist(px, py) {
  const s = (a, b) => (px - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (py - b[1]);
  const d1 = s(TRI[0], TRI[1]), d2 = s(TRI[1], TRI[2]), d3 = s(TRI[2], TRI[0]);
  const inside = !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  const d = Math.min(segDist(px, py, TRI[0], TRI[1]), segDist(px, py, TRI[1], TRI[2]), segDist(px, py, TRI[2], TRI[0]));
  return inside ? -d : d;
}
// Signed distance from a point to the whole mark.
function dist(px, py, w) {
  return Math.min(bar(px, py, [AXIS_X, TOP], [AXIS_X, AXIS_Y], w), bar(px, py, [AXIS_X, AXIS_Y], [RIGHT, AXIS_Y], w),
    triDist(px, py), Math.hypot(px - DOT.x, py - DOT.y) - DOT.r);
}
function render(size) {
  const k = 256 / size, w = Math.max(6, 0.62 * k), halo = Math.max(7, 0.95 * k);   // keep strokes and keyline about a pixel at small sizes
  const SS = size <= 48 ? 8 : 4, buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let ink = 0, cover = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const d = dist((x + (i + 0.5) / SS) * k, (y + (j + 0.5) / SS) * k, w);
      if (d <= 0) { ink++; cover++; } else if (d <= halo) cover++;
    }
    const o = (y * size + x) * 4, t = cover ? ink / cover : 0;
    for (let c = 0; c < 3; c++) buf[o + c] = Math.round(HALO[c] + (INK[c] - HALO[c]) * t);
    buf[o + 3] = Math.round(cover / (SS * SS) * 255);
  }
  return buf;
}
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(size, rgba) {
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
module.exports = { render, png };

if (require.main === module) {
  const out = path.join(__dirname, '..', 'assets');
  fs.mkdirSync(out, { recursive: true });
  const sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256];
  const pngs = sizes.map(s => png(s, render(s)));
  const head = Buffer.alloc(6); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let off = 6 + 16 * sizes.length;
  const dir = sizes.map((s, i) => { const e = Buffer.alloc(16); e[0] = s % 256; e[1] = s % 256; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(pngs[i].length, 8); e.writeUInt32LE(off, 12); off += pngs[i].length; return e; });
  fs.writeFileSync(path.join(out, 'icon.ico'), Buffer.concat([head, ...dir, ...pngs]));
  fs.writeFileSync(path.join(out, 'icon.png'), pngs[sizes.length - 1]);
  const shapes = `<path d="M${AXIS_X} ${TOP}V${AXIS_Y}H${RIGHT}"/><path d="M${ENTER[0]} ${ENTER[1]}L${END[0]} ${END[1]}H${AXIS_X}Z"/><circle cx="${DOT.x}" cy="${DOT.y}" r="${DOT.r}"/>`;
  fs.writeFileSync(path.join(out, 'icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" stroke-linecap="square">
<g fill="#0b0b0c" stroke="#0b0b0c" stroke-width="26" stroke-linejoin="round">${shapes}</g>
<g fill="#f5f5f3" stroke="#f5f5f3" stroke-width="12">${shapes.replace('<path d="M' + ENTER[0], '<path stroke="none" d="M' + ENTER[0]).replace('<circle', '<circle stroke="none"')}</g>
</svg>
`);
  console.log('icon written:', sizes.join(', '));
}
