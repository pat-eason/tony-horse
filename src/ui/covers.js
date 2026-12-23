// Album art: one original painting per album, in public/covers/<art>.jpg (see bands.js for the albums).
import { asset } from '../core/asset.js';
export const coverURL = (song) => asset(`covers/${song.art}.jpg`);
const C = {}; /** warm the browser cache so art is there the moment a song is picked */
export function cover(song) { const url = coverURL(song); if (!C[song.art] && typeof Image !== 'undefined') (C[song.art] = new Image()).src = url; return { url }; }
