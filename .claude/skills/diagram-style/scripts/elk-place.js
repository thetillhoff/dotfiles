'use strict';
// Runs ELK (elkjs) on a graph read from stdin and prints the position of every node, relative to its
// parent, as JSON. gen.js calls this in a child process, because ELK answers with a promise.
const ELK = require('../node_modules/elkjs/lib/elk.bundled.js');
let input = '';
process.stdin.on('data', (c) => { input += c; });
process.stdin.on('end', async () => {
  const out = await new ELK().layout(JSON.parse(input));
  const pos = {};
  const walk = (g) => (g.children || []).forEach((c) => { pos[c.id] = [c.x, c.y, c.width, c.height]; walk(c); });
  walk(out);
  process.stdout.write(JSON.stringify(pos));
});
