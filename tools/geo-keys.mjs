// Lists every sculpted animal each stage needs, so the loader can build them in parallel. Run after changing the livestock.
// Anything missing here still works: it is just built on the main thread (dev console: __missed).
import fs from 'fs';
fs.writeFileSync('src/world/geo-keys.js', 'export default ' + JSON.stringify({ farm: ['cow0', 'cow1', 'pig', 'hen0', 'hen1', 'hen2'], city: ['pigeon'], mall: [] }, null, 1) + ';\n');
