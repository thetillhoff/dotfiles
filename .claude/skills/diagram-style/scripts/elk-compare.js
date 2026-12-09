'use strict';
// A second opinion: lay out the same diagram with ELK (Eclipse Layout Kernel, elkjs) and compare the
// size, the corners and the crossings with the result of gen.js. Run with DIAGRAM_ELK=1. It changes no file.
const U = 40;

function crossings(lines) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  const x = (a, b, c, d) => o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  let n = 0;
  lines.forEach((p, i) => lines.slice(i + 1).forEach((q) => {
    if (p.from === q.from || p.to === q.to) return;
    for (let m = 0; m < p.pts.length - 1; m++) for (let k = 0; k < q.pts.length - 1; k++) if (x(p.pts[m], p.pts[m + 1], q.pts[k], q.pts[k + 1])) n++;
  }));
  return n;
}

async function compare(d) {
  const ELK = require('../node_modules/elkjs/lib/elk.bundled.js');
  const res = Object.values(d.nodes).find((n) => n.isRes);
  const [bw, bh] = [res.abs[2] * U, res.abs[3] * U];
  const build = (n) => (n.isRes
    ? { id: n.name, width: bw, height: bh }
    : { id: n.name, layoutOptions: { 'elk.padding': '[top=80,left=40,bottom=40,right=40]' }, children: n.kids.filter((k) => k.isRes || k.isCont).map(build) });
  const graph = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered', 'elk.direction': 'DOWN', 'elk.edgeRouting': 'ORTHOGONAL',
      'elk.hierarchyHandling': 'INCLUDE_CHILDREN', 'elk.spacing.nodeNode': '80', 'elk.layered.spacing.nodeNodeBetweenLayers': '80',
      'elk.spacing.edgeNode': '40', 'elk.spacing.edgeEdge': '20',
    },
    children: d.nodes.root.kids.filter((k) => k.isRes || k.isCont).map(build),
    edges: d.edges.map((e, i) => ({ id: 'e' + i, sources: [e.r.from], targets: [e.r.to] })),
  };
  const out = await new ELK().layout(graph);
  const lines = [];
  let corners = 0;
  const walk = (g) => {
    (g.edges || []).forEach((e) => (e.sections || []).forEach((s) => {
      const pts = [s.startPoint, ...(s.bendPoints || []), s.endPoint].map((p) => [p.x / U, p.y / U]);
      corners += pts.length - 2;
      lines.push({ from: e.sources[0], to: e.targets[0], pts });
    }));
    (g.children || []).forEach(walk);
  };
  walk(out);
  const ours = d.edges.map((e) => ({ from: e.r.from, to: e.r.to, pts: e.pts }));
  const top = d.nodes.root.kids.filter((k) => k.abs);
  const ow = Math.max(...top.map((k) => k.abs[0] + k.abs[2])), oh = Math.max(...top.map((k) => k.abs[1] + k.abs[3]));
  const oc = ours.reduce((a, l) => a + l.pts.length - 2, 0);
  const f = (v) => Math.round(v * 10) / 10;
  return `ELK: ${f(out.width / U)}x${f(out.height / U)} units, ${corners} corners, ${crossings(lines)} crossings | ours: ${ow}x${oh} units, ${oc} corners, ${crossings(ours)} crossings`;
}

module.exports = { compare };
