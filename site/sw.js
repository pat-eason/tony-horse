// The game used to live at this address and left a service worker behind. This one only takes its place and leaves. The saved files stay: the game picks them up from its new home.
addEventListener('install', () => skipWaiting()); addEventListener('activate', (e) => e.waitUntil(registration.unregister()));
