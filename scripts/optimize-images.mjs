// Re-encodes the profile photo: strips ALL metadata (EXIF incl. GPS location),
// resizes, and emits AVIF/WebP/JPEG variants used by <picture> in the Hero.
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';

const src = 'public/assets/profile.jpg';
const input = readFileSync(src);
const base = sharp(input).rotate(); // apply orientation, then metadata is dropped by default

for (const w of [480, 900]) {
  await base.clone().resize(w, w, { fit: 'cover' }).avif({ quality: 55 }).toFile(`public/assets/profile-${w}.avif`);
  await base.clone().resize(w, w, { fit: 'cover' }).webp({ quality: 78 }).toFile(`public/assets/profile-${w}.webp`);
}
// Overwrite the originals with a metadata-free 1200px JPEG (keeps old URLs working).
const clean = await base.clone().resize(1200, 1200, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
writeFileSync('public/assets/profile.jpg', clean);
writeFileSync('public/assets/phinihas.jpg', clean);
// Social share card 1200x630
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#0b0b0c' } })
  .composite([{ input: await base.clone().resize(630, 630).toBuffer(), left: 570, top: 0 },
    { input: Buffer.from(`<svg width="1200" height="630"><style>.a{font:700 76px sans-serif;fill:#f3efe7}.b{font:400 30px monospace;fill:#d4ff3a}</style><text x="60" y="270" class="a">Phinihas</text><text x="60" y="350" class="a">Gandi</text><text x="60" y="420" class="b">AI/ML · Full-Stack · Creator</text></svg>`), left: 0, top: 0 }])
  .jpeg({ quality: 82 }).toFile('public/og-image.jpg');
console.log('images optimized');
