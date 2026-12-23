// Files in public/ are fetched by URL at run time, so they have to follow Vite's base path (the game is served from /tony-horse/ when hosted).
export const asset = (path) => (import.meta.env?.BASE_URL ?? '/') + path;
