// Files in public/ are fetched by URL at run time, so they have to follow Vite's base path (the game is served from /tony-horse/game/ when hosted).
/** true inside the desktop app (desktop/), where every file is already on the machine */
export const DESKTOP = !!import.meta.env?.VITE_DESKTOP;
export const asset = (path) => (import.meta.env?.BASE_URL ?? '/') + path;
