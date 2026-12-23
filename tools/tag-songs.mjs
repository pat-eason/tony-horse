// node tools/tag-songs.mjs     writes title, artist, album, year, genre, track number, lyrics and cover into public/music/*.mp3, from src/data/songs.js. Run it after adding a song. Needs ffmpeg, for the covers only:
// the tag goes on the front and the sound behind it is not touched, byte for byte (the intro tape and the lyrics are timed to it).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { SONGS } from '../src/data/songs.js';
const root = path.resolve(import.meta.dirname, '..'), GAME = "Tony Horse's Pro Gaiter", u16 = (s) => Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(s, 'utf16le')]), NUL = Buffer.from([0, 0]), safe = (n) => Buffer.from([(n >> 21) & 127, (n >> 14) & 127, (n >> 7) & 127, n & 127]);
const frame = (id, ...b) => { const d = Buffer.concat(b), h = Buffer.alloc(10); h.write(id, 'latin1'); h.writeUInt32BE(d.length, 4); return Buffer.concat([h, d]); }, text = (id, s) => frame(id, Buffer.from([1]), u16(String(s))), long = (id, s) => frame(id, Buffer.from('\x01eng', 'latin1'), u16(''), NUL, u16(s));
/** the sound alone: whatever follows an ID3v2 tag */
export const sound = (b) => (b.toString('latin1', 0, 3) === 'ID3' ? b.subarray(10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) + (b[5] & 16 ? 10 : 0)) : b);
const art = {}, cover = (a) => (art[a] ||= execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(root, 'public/covers', a + '.jpg'), '-vf', 'scale=500:500:flags=lanczos', '-q:v', '4', '-bitexact', '-f', 'mjpeg', '-'], { maxBuffer: 1e7 }));
let total = 0; for (const [i, s] of SONGS.entries()) {
  const f = path.join(root, 'public/music', s.file + '.mp3'), mp3 = sound(fs.readFileSync(f)); if (mp3[0] !== 0xff || (mp3[1] & 0xe0) !== 0xe0) throw new Error(`${s.file}: no sound found behind the tag`);
  const body = Buffer.concat([text('TIT2', s.title), text('TPE1', s.artist), text('TPE2', s.artist), text('TALB', s.album), text('TYER', s.year), text('TCON', s.genre), text('TRCK', `${i + 1}/${SONGS.length}`), text('TIT1', `${GAME} soundtrack`), long('USLT', s.lyrics), long('COMM', `From the game ${GAME} by Pat Eason. Created in collaboration with ElevenLabs. https://apps.pateason.dev/tony-horse/`), frame('APIC', Buffer.from('\0image/jpeg\0\x03\0', 'latin1'), cover(s.art))]);
  const out = Buffer.concat([Buffer.from('ID3\x03\0\0', 'latin1'), safe(body.length), body, mp3]); fs.writeFileSync(f, out); total += out.length;
}
console.log(`${SONGS.length} songs tagged, ${(total / 1e6).toFixed(0)} MB`);
