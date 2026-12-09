'use strict';
// Builds a draw.io file from a fact model. A script declares containers, shows model elements
// at rough positions and links model relations. write() sizes boxes, fits containers, routes
// arrows, runs the checks and emits the file. Fix every warning before export.
const fs = require('fs');
const { execFileSync } = require('child_process');
const path = require('path');
const U = 40;
const PAD = 1; // container padding in units: left, right, bottom
const TITLE = 2; // container title band in units
const GREY = '#6B6B6B';
const ALPHA = { platform: 8, object: 30 }; // fill opacity in percent
const BASE = '#0072B2'; // colour of an object outside any coloured platform
const MAXT = 120; // widest text line in a box, px; longer text wraps

// Icons (core draw.io shapes) are drawn only with { icons: true }. Colour of a type is not used.
// A platform (dotted, light) and an object (solid, stronger) differ in line and fill alpha.
const TYPES = {
  person:   { label: 'Person', c: '#0072B2', actor: true },
  firewall: { label: 'Firewall', c: '#D55E00', s: 'shape=hexagon;perimeter=hexagonPerimeter2;' },
  lb:       { label: 'Load balancer', c: '#c68900', s: 'rhombus;' },
  gateway:  { label: 'Gateway', c: '#CC79A7', s: 'shape=parallelogram;perimeter=parallelogramPerimeter;' },
  eip:      { label: 'Elastic IP', c: '#4a9bc8', s: 'ellipse;' },
  cluster:  { label: 'Kubernetes cluster', c: '#0072B2', s: 'shape=cube;size=10;darkOpacity=0;darkOpacity2=0;' },
  vm:       { label: 'Virtual machine', c: '#0072B2', s: 'shape=process;' },
  db:       { label: 'Database', c: '#009E73', s: 'shape=cylinder3;boundedLbl=1;backgroundOutline=1;size=8;' },
  cache:    { label: 'Cache', c: '#009E73', s: 'shape=trapezoid;perimeter=trapezoidPerimeter;' },
  queue:    { label: 'Queue', c: '#009E73', s: 'shape=tape;size=0.3;' },
  storage:  { label: 'Object storage', c: '#009E73', s: 'shape=folder;tabWidth=12;tabHeight=6;' },
  dns:      { label: 'DNS zone', c: '#CC79A7', s: 'shape=document;' },
  mail:     { label: 'Mail', c: '#757575', s: 'shape=note;size=10;' },
  web:      { label: 'Web page', c: '#757575', s: 'ellipse;shape=cloud;' },
  unknown:  { label: 'Unknown', c: '#757575', s: 'shape=triangle;perimeter=trianglePerimeter;' },
  obs:      { label: 'Observability', c: '#4a9bc8', s: 'shape=step;perimeter=stepPerimeter;size=0.3;' },
  git:      { label: 'Source code', c: '#9e962c', s: 'shape=card;size=10;' },
  service:  { label: 'Service', c: '#0072B2' },
};

const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (h) => 1.05 / (lum(h) + 0.05);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Only an assumed box carries a mark. The source and the date stay in the model.
const tag = (o) => (o && o.src === 'assumed' ? `<br><font style="font-size:11px;color:${GREY}"><i>assumed</i></font>` : '');
const DOT = 'dashed=1;dashPattern=1 3;';
const DASH = 'dashed=1;dashPattern=8 6;';
// Width of a text in px. An estimate per glyph class, in em: narrow 0.3, wide 0.86, capitals 0.68, digits 0.6, others 0.55.
const NARROW = new Set("il1.,:;'|!");
const WIDE = new Set('mwMW@%');
function textW(str, fontPx, bold) {
  let em = 0;
  for (const ch of str) em += NARROW.has(ch) ? 0.3 : WIDE.has(ch) ? 0.86 : /[A-Z]/.test(ch) ? 0.68 : /[0-9]/.test(ch) ? 0.6 : 0.55;
  return em * fontPx * (bold ? 1.05 : 1) * 1.03; // 3 percent reserve, because draw.io measures a little wider
}
const ARC = 12; // radius of a bend in px
const BOX_FONT = 12, LABEL_FONT = 11, TITLE_FONT = 13, MIN_FONT = 12;
// Words wrap into lines of at most maxPx. Returns the lines.
function wrapPx(text, fontPx, bold, maxPx) {
  const out = [];
  text.split(' ').forEach((w) => { if (out.length && textW(out[out.length - 1] + ' ' + w, fontPx, bold) <= maxPx) out[out.length - 1] += ' ' + w; else out.push(w); });
  return out;
}
function wrapCount(line, i) { return wrapPx(line, BOX_FONT, i === 0, MAXT).length; }
// A container title that fills more than half of the width breaks into two lines, so arrows can pass beside it.
function titleLines(label, widthUnits) {
  if (textW(label, TITLE_FONT, true) + 16 <= 0.55 * widthUnits * U || !label.includes(' ')) return [label];
  const mid = label.length / 2;
  let best = -1;
  label.split('').forEach((c, i) => { if (c === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i; });
  return [label.slice(0, best), label.slice(best + 1)];
}
function wrapLabel(text) { return wrapPx(text, LABEL_FONT, false, 110); }
const eq = (a, b) => Math.abs(a - b) < 1e-6;

function cross(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
function hitsRect(p, q, r) {
  const e = 0.05;
  const [x, y, w, h] = [r[0] + e, r[1] + e, r[2] - 2 * e, r[3] - 2 * e];
  let t0 = 0, t1 = 1;
  const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [pp, qq] of [[-dx, p[0] - x], [dx, x + w - p[0]], [-dy, p[1] - y], [dy, y + h - p[1]]]) {
    if (pp === 0) { if (qq < 0) return false; } else {
      const t = qq / pp;
      if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
  }
  return t1 - t0 > 1e-6;
}
function onSide(n, a) {
  const [x, y, w, h] = n.abs;
  return { l: [x, y + a.f * h], r: [x + w, y + a.f * h], t: [x + a.f * w, y], b: [x + a.f * w, y + h] }[a.side];
}

class Diagram {
  // o.sx, o.sy scale the rough positions of the script (default 1).
  constructor(model, o) {
    o = o || {};
    this.model = model || { elements: {}, relations: {} };
    this.sx = o.sx || 1;
    this.sy = o.sy || 1;
    this.icons = !!o.icons;
    this.auto = !!o.auto;
    this.delivered = o.delivered || 1400; // width in px at which the PNG is shown on the page
    // Off by default: the search lowers area and corners, but its cost does not see grouping or arrows along borders.
    this.optimize = o.optimize === true || process.env.DIAGRAM_OPT === '1';
    this.updated = o.updated || new Date().toISOString().slice(0, 10);
    this.names = { platform: 'Platform', object: 'Service' };
    this.nodes = {};
    this.edges = [];
    this.warn = [];
    this.legendLines = [];
    this.node('root', null, [0, 0, 0, 0]);
  }
  node(name, parent, old) {
    const p = parent ? this.nodes[parent] : null;
    if (parent && !p) throw new Error(`${name}: parent ${parent} missing`);
    if (this.nodes[name]) throw new Error(`${name} exists twice`);
    const n = { name, parent: p, old, kids: [], depth: p ? p.depth + 1 : 0 };
    if (p) p.kids.push(n);
    this.nodes[name] = n;
    return n;
  }
  // The rect only places the container in the script order. write() fits it to its children.
  // kind: 'platform' (default; cloud, project, account) or 'object' (cluster, VM, group of resources).
  // skip: empty rows above the children, so they line up with the boxes of a neighbour container.
  cont(name, label, color, rect, parent, align, kind, skip) {
    const n = this.node(name, parent || 'root', rect);
    Object.assign(n, { isCont: true, label, color, align: 'left', autoAlign: false, kind: kind || 'platform', skip: skip || 0 });
    if (contrast(color) < 3) this.warn.push(`${name} colour ${color} has contrast ${contrast(color).toFixed(1)}:1, need 3:1`);
    return n;
  }
  // Element from the model. Only the centre of the rough rect counts: write() sizes the box.
  show(key, rect, parent) {
    const e = this.model.elements[key];
    if (!e) throw new Error('unknown element ' + key);
    if (!TYPES[e.type]) throw new Error(`${key}: unknown type ${e.type}`);
    const n = this.node(key, parent, rect);
    Object.assign(n, { isRes: true, type: e.type, lines: [e.name, ...(e.detail ? [e.detail] : [])], src: e.src, date: e.date });
    return n;
  }
  // Relation from the model. sp and tp are sides of the boxes, see route().
  // o.step numbers the arrow for a dynamic view.
  link(id, sp, tp, o) {
    const r = this.model.relations[id];
    if (!r) throw new Error('unknown relation ' + id);
    this.edges.push({ id, r, sp, tp, o: o || {} });
  }
  // Line types of the view. write() adds the types, the assumed mark and the source tag.
  // names: what the legend calls the two categories, for example { object: 'VM' }.
  legend(lineItems, names) { this.legendLines = lineItems; Object.assign(this.names, names); }

  // One size for every box. Boxes and containers sit on a grid: positions that are close share a
  // column or a row, the gaps are whole units, and a gap has room for the label of its arrows.
  layout() {
    const res = Object.values(this.nodes).filter((n) => n.isRes);
    let W = 0, H = 0;
    res.forEach((n) => {
      const t = TYPES[n.type];
      n.padL = (this.icons && t.s) || t.actor ? 60 : 10;
      const tw = Math.min(MAXT, Math.max(...n.lines.map((l, i) => Math.max(...wrapPx(l, BOX_FONT, i === 0, MAXT).map((x) => textW(x, BOX_FONT, i === 0))))));
      n.nl = n.lines.reduce((a, l, i) => a + wrapCount(l, i), 0);
      W = Math.max(W, Math.ceil((tw + n.padL + 8) / U));
      H = Math.max(H, 2, Math.ceil((n.nl * 15 + (n.src === 'assumed' ? 14 : 0) + 12) / U));
    });
    const under = (x, n) => { for (let p = x.parent; p; p = p.parent) if (p === n) return true; return false; };
    const centre = (n) => {
      const r = n.isRes ? [n] : res.filter((x) => under(x, n));
      const c = (x) => (x.old.length === 2 ? [x.old[0], x.old[1]] : [x.old[0] + x.old[2] / 2, x.old[1] + x.old[3] / 2]);
      return [r.reduce((a, x) => a + c(x)[0], 0) / r.length * this.sx, r.reduce((a, x) => a + c(x)[1], 0) / r.length * this.sy];
    };
    const atLevel = (x, n) => { while (x && x.parent !== n) x = x.parent; return x; };
    const cluster = (kids, axis, tol) => {
      const m = new Map();
      let idx = -1, last = -Infinity;
      kids.slice().sort((a, b) => a.c[axis] - b.c[axis]).forEach((k) => { if (k.c[axis] - last > tol) idx++; last = k.c[axis]; m.set(k, idx); });
      return m;
    };
    const place = (n) => {
      const kids = n.kids.filter((k) => k.isRes || k.isCont);
      const root = n.name === 'root';
      const G = root ? 3 : 2;
      kids.forEach((k) => { k.sz = k.isRes ? [W, H] : place(k); k.c = centre(k); });
      let plan = this.plan.get(n.name);
      if (!plan) {
        // first guess: close rough positions share a column or a row
        let cols, rows, ok = false;
        for (const fct of [0.9, 0.7, 0.5, 0.3, 0.1]) {
          cols = cluster(kids, 0, fct * Math.max(...kids.map((k) => k.sz[0]))); rows = cluster(kids, 1, fct * Math.max(...kids.map((k) => k.sz[1])));
          if (new Set(kids.map((k) => cols.get(k) + ',' + rows.get(k))).size === kids.length) { ok = true; break; }
        }
        if (!ok) throw new Error(`${n.name}: two boxes have the same rough position`);
        plan = new Map(kids.map((k) => [k, [cols.get(k), rows.get(k)]]));
        this.plan.set(n.name, plan);
        this.plan0.set(n.name, new Map(plan));
      }
      const cols = { get: (k) => plan.get(k)[0], values: () => kids.map((k) => plan.get(k)[0]) };
      const rows = { get: (k) => plan.get(k)[1], values: () => kids.map((k) => plan.get(k)[1]) };
      const nc = Math.max(...cols.values()) + 1, nr = Math.max(...rows.values()) + 1;
      const cw = Array(nc).fill(0), rh = Array(nr).fill(0), gx = Array(nc - 1).fill(G), gy = Array(nr - 1).fill(G);
      kids.forEach((k) => { cw[cols.get(k)] = Math.max(cw[cols.get(k)], k.sz[0]); rh[rows.get(k)] = Math.max(rh[rows.get(k)], k.sz[1]); });
      this.edges.forEach((e) => {
        const a = this.nodes[e.r.from], b = this.nodes[e.r.to];
        if (!a || !b || !e.r.label) return;
        const ka = atLevel(a, n), kb = atLevel(b, n);
        if (!ka || !kb || ka === kb || !kids.includes(ka) || !kids.includes(kb)) return;
        const ca = cols.get(ka), cb = cols.get(kb);
        if (Math.abs(ca - cb) === 1 && rows.get(ka) === rows.get(kb)) { const i = Math.min(ca, cb); gx[i] = Math.max(gx[i], Math.ceil(this.textPx(wrapLabel(e.r.label)) / U + 1.5)); }
      });
      // equal spacing: every gap of a row of columns is as wide as the widest one
      gx.fill(Math.max(G, ...gx)); gy.fill(Math.max(G, ...gy));
      const sum = (a) => a.reduce((x, y) => x + y, 0);
      const cx = [], ry = [];
      let acc = 0; cw.forEach((w, i) => { cx.push(acc); acc += w + (gx[i] || 0); });
      acc = 0; rh.forEach((h, i) => { ry.push(acc); acc += h + (gy[i] || 0); });
      const contentW = sum(cw) + sum(gx), contentH = sum(rh) + sum(gy);
      let w = contentW, h = contentH, ox = 0, oy = 0;
      if (!root) {
        const tl = titleLines(n.label, contentW + 2 * PAD);
        w = Math.max(contentW + 2 * PAD, Math.ceil((Math.max(...tl.map((l) => textW(l, TITLE_FONT, true))) + 16) / U + 0.4));
        oy = TITLE + n.skip * (H + G);
        h = contentH + oy + PAD;
        ox = Math.round(((w - contentW) / 2) * 2) / 2;
      }
      const half = (v) => Math.round(v * 2) / 2;
      kids.forEach((k) => { k.rel = [half(ox + cx[cols.get(k)] + (cw[cols.get(k)] - k.sz[0]) / 2), half(oy + ry[rows.get(k)] + (rh[rows.get(k)] - k.sz[1]) / 2)]; });
      n.gutRel = { x: cw.slice(0, -1).map((c, i) => ox + cx[i] + c + gx[i] / 2), y: rh.slice(0, -1).map((c, i) => oy + ry[i] + c + gy[i] / 2) };
      return [w, h];
    };
    const assign = (n, ox, oy) => { this.gut.x.push(...n.gutRel.x.map((v) => v + ox)); this.gut.y.push(...n.gutRel.y.map((v) => v + oy)); n.kids.filter((k) => k.rel).forEach((k) => { k.abs = [ox + k.rel[0], oy + k.rel[1], k.sz[0], k.sz[1]]; if (k.isCont) assign(k, k.abs[0], k.abs[1]); }); };
    this.plan = new Map(); this.plan0 = new Map();
    const arrange = () => { this.gut = { x: [], y: [] }; place(this.nodes.root); assign(this.nodes.root, 1, 2); };
    arrange();
    if (this.optimize) this.anneal(arrange);
    this.routeAll();
    // A container title with no set alignment moves aside when an arrow runs through it.
    const crossed = (n) => { const t = this.titleRects().find((r) => r.n === n); return this.edges.some((e) => e.pts.slice(1).some((q, k) => hitsRect(e.pts[k], q, t))); };
    let widened = false;
    Object.values(this.nodes).filter((n) => n.isCont && n.autoAlign).forEach((n) => {
      for (const a of ['left', 'right', 'center']) { n.align = a; if (!crossed(n)) return; }
      // No alignment clears the arrows: widen the container to the right and put the title in the new space.
      n.abs[2] += Math.ceil((this.titleRects().find((r) => r.n === n)[2] + 0.4) * 2) / 2;
      n.align = 'right';
      widened = true;
      for (let p = n.parent; p && p.abs; p = p.parent) {
        const need = n.abs[0] + n.abs[2] + PAD - (p.abs[0] + p.abs[2]);
        if (need > 0) p.abs[2] += need;
        n = p;
      }
    });
    if (widened) this.routeAll();
    // Arrows from one source, or into one target, with the same label share one label, drawn on the first.
    const seen = new Set();
    this.edges.forEach((e) => {
      const ks = ['>' + e.r.from + '|' + e.r.label];
      e.show = !e.r.label || e.o.step !== undefined || !ks.some((k) => seen.has(k));
      ks.forEach((k) => seen.add(k));
    });
  }
  // Simulated annealing over the cells of the plan. The cost is made of the rules of the skill:
  // little area, few corners, no crossings, arrows that run straight, flow downwards.
  // Several runs from the first guess. The best result by the real routes wins, and the first guess
  // is a candidate too, so the result is never worse than without the search.
  anneal(arrange) {
    const clone = (p) => new Map([...p].map(([k, v]) => [k, new Map([...v].map(([a, c]) => [a, c.slice()]))]));
    const start = clone(this.plan);
    const bases = [start];
    const elk = this.elkPlan(arrange);
    if (elk) bases.push(elk);
    const candidates = [];
    bases.forEach((b) => { candidates.push(b); [7, 13].forEach((sd) => { this.plan = clone(b); candidates.push(this.annealOnce(arrange, sd)); }); });
    let bestC = Infinity, best = start;
    candidates.forEach((p) => {
      this.plan = p; arrange(); this.routeAll();
      const c = this.realCost();
      if (c < bestC - 1e-9) { bestC = c; best = p; }
    });
    this.plan = best; arrange();
  }
  // ELK places the boxes by their arrows. Its positions become one more first guess, as a plan of cells.
  // Without elkjs (npm ci in the skill folder) the search starts from the guess of the script only.
  elkPlan(arrange) {
    if (!fs.existsSync(path.join(__dirname, '..', 'node_modules', 'elkjs'))) return null;
    const first = Object.values(this.nodes).find((n) => n.isRes && n.abs);
    const bw = first.abs[2] * U, bh = first.abs[3] * U;
    const build = (n) => (n.isRes ? { id: n.name, width: bw, height: bh }
      : { id: n.name, layoutOptions: { 'elk.padding': '[top=80,left=40,bottom=40,right=40]' }, children: n.kids.filter((k) => k.isRes || k.isCont).map(build) });
    const graph = {
      id: 'root',
      layoutOptions: { 'elk.algorithm': 'layered', 'elk.direction': 'DOWN', 'elk.edgeRouting': 'ORTHOGONAL', 'elk.hierarchyHandling': 'INCLUDE_CHILDREN', 'elk.spacing.nodeNode': '80', 'elk.layered.spacing.nodeNodeBetweenLayers': '80' },
      children: this.nodes.root.kids.filter((k) => k.isRes || k.isCont).map(build),
      edges: this.edges.filter((e) => this.nodes[e.r.from] && this.nodes[e.r.to]).map((e, i) => ({ id: 'e' + i, sources: [e.r.from], targets: [e.r.to] })),
    };
    let pos;
    try { pos = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'elk-place.js')], { input: JSON.stringify(graph), encoding: 'utf8', timeout: 30000 })); } catch (e) { this.warn.push('ELK start failed: ' + String(e.message).split('\n')[0]); return null; }
    const plan = new Map();
    this.plan.forEach((old, name) => {
      const kids = [...old.keys()];
      const c = (k, ax) => pos[k.name][ax] / U;
      const sz = (k, ax) => (k.sz ? k.sz[ax] : pos[k.name][ax + 2] / U);
      const cluster = (ax, tol) => { const m = new Map(); let idx = -1, last = -Infinity; kids.slice().sort((a, b) => c(a, ax) - c(b, ax)).forEach((k) => { if (c(k, ax) - last > tol) idx++; last = c(k, ax); m.set(k, idx); }); return m; };
      let cells = null;
      for (const fct of [0.6, 0.45, 0.3, 0.15, 0.05]) {
        const cols = cluster(0, fct * Math.max(...kids.map((k) => sz(k, 0)))), rows = cluster(1, fct * Math.max(...kids.map((k) => sz(k, 1))));
        const m = new Map(kids.map((k) => [k, [cols.get(k), rows.get(k)]]));
        if (new Set([...m.values()].map((v) => v.join(','))).size === kids.length) { cells = m; break; }
      }
      if (cells) plan.set(name, cells);
    });
    if (plan.size !== this.plan.size) return null;
    this.plan0.forEach((p, name) => { if (!plan.has(name)) plan.set(name, p); });
    return plan;
  }
  // The cost of a placement after routing: area, corners, crossings, arrows through boxes.
  realCost() {
    const top = this.nodes.root.kids.filter((k) => k.abs);
    const W = Math.max(...top.map((k) => k.abs[0] + k.abs[2])), H = Math.max(...top.map((k) => k.abs[1] + k.abs[3]));
    const res = Object.values(this.nodes).filter((n) => n.isRes);
    let c = 0.05 * W * H + this.edges.reduce((a, e) => a + 8 * (e.pts.length - 2) + 0.3 * e.pts.slice(1).reduce((t, q, i) => t + Math.abs(q[0] - e.pts[i][0]) + Math.abs(q[1] - e.pts[i][1]), 0), 0);
    this.edges.forEach((e, i) => {
      const a = this.nodes[e.r.from], b = this.nodes[e.r.to];
      e.pts.slice(1).forEach((q, k) => {
        res.filter((n) => n !== a && n !== b && !(function u(x, n2) { for (let p = x; p; p = p.parent) if (p === n2) return true; return false; })(n, a) && !(function u(x, n2) { for (let p = x; p; p = p.parent) if (p === n2) return true; return false; })(n, b)).forEach((n) => { if (hitsRect(e.pts[k], q, n.abs)) c += 500; });
        this.edges.slice(i + 1).filter((f) => f.r.from !== e.r.from && f.r.to !== e.r.to).forEach((f) => f.pts.slice(1).forEach((r2, m) => { if (cross(e.pts[k], q, f.pts[m], r2)) c += 60; }));
      });
    });
    return c;
  }
  annealOnce(arrange, seed0) {
    let seed = seed0;
    const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const conts = Object.values(this.nodes).filter((n) => (n.name === 'root' || n.isCont) && this.plan.get(n.name) && this.plan.get(n.name).size > 1);
    if (!conts.length) return;
    const cost = () => { arrange(); return this.proxyCost(); };
    const clone = () => new Map([...this.plan].map(([k, v]) => [k, new Map([...v].map(([a, c]) => [a, c.slice()]))]));
    const compact = (plan) => {
      [0, 1].forEach((ax) => {
        const u = [...new Set([...plan.values()].map((c) => c[ax]))].sort((a, b) => a - b);
        plan.forEach((c) => { c[ax] = u.indexOf(c[ax]); });
      });
    };
    let cur = cost(), best = cur, bestPlan = clone();
    const N = 1500, T0 = 20, T1 = 0.2;
    for (let i = 0; i < N; i++) {
      const T = T0 * Math.pow(T1 / T0, i / N);
      const c = conts[Math.floor(rnd() * conts.length)];
      const plan = this.plan.get(c.name), backup = new Map([...plan].map(([k, v]) => [k, v.slice()]));
      const kids = [...plan.keys()];
      const k = kids[Math.floor(rnd() * kids.length)];
      if (rnd() < 0.5) {
        const o = kids[Math.floor(rnd() * kids.length)];
        if (o === k) continue;
        const a = plan.get(k).slice(); plan.set(k, plan.get(o).slice()); plan.set(o, a);
      } else {
        const nc = Math.max(...[...plan.values()].map((v) => v[0])) + 1, nr = Math.max(...[...plan.values()].map((v) => v[1])) + 1;
        const cell = [Math.floor(rnd() * (nc + 2)) - 1, Math.floor(rnd() * (nr + 2)) - 1];
        if ([...plan.values()].some((v) => v[0] === cell[0] && v[1] === cell[1])) continue;
        plan.set(k, cell);
      }
      compact(plan);
      const next = cost();
      if (next <= cur || rnd() < Math.exp((cur - next) / T)) { cur = next; if (cur < best - 1e-9) { best = cur; bestPlan = clone(); } } else backup.forEach((v, kk) => plan.set(kk, v));
    }
    this.plan = bestPlan;
    arrange();
    return bestPlan;
  }
  // A quick estimate of the cost of the current placement. The routes come later.
  proxyCost() {
    const res = Object.values(this.nodes).filter((n) => n.isRes && n.abs);
    const under = (x, n) => { for (let p = x; p; p = p.parent) if (p === n) return true; return false; };
    const top = this.nodes.root.kids.filter((k) => k.abs);
    const Wt = Math.max(...top.map((k) => k.abs[0] + k.abs[2])), Ht = Math.max(...top.map((k) => k.abs[1] + k.abs[3]));
    let c = 0.05 * Wt * Ht + 0.5 * (Wt + Ht);
    const lines = [];
    this.edges.forEach((e) => {
      const a = this.nodes[e.r.from], b = this.nodes[e.r.to];
      if (!a || !b || !a.abs || !b.abs) return;
      const ox = Math.min(a.abs[0] + a.abs[2], b.abs[0] + b.abs[2]) - Math.max(a.abs[0], b.abs[0]);
      const oy = Math.min(a.abs[1] + a.abs[3], b.abs[1] + b.abs[3]) - Math.max(a.abs[1], b.abs[1]);
      const ca = [a.abs[0] + a.abs[2] / 2, a.abs[1] + a.abs[3] / 2], cb = [b.abs[0] + b.abs[2] / 2, b.abs[1] + b.abs[3] / 2];
      const others = res.filter((n) => !under(n, a) && !under(n, b));
      const blocked = (p, q) => others.some((n) => hitsRect(p, q, n.abs));
      let pts, bends = 0;
      if (ox >= 1) { const x = Math.abs(ca[0] - cb[0]) < 1e-6 ? ca[0] : (Math.max(a.abs[0], b.abs[0]) + Math.min(a.abs[0] + a.abs[2], b.abs[0] + b.abs[2])) / 2; pts = [[x, ca[1]], [x, cb[1]]]; c += 3 * Math.abs(ca[0] - cb[0]) / Math.max(1, a.abs[2]); }
      else if (oy >= 1) { const y = Math.abs(ca[1] - cb[1]) < 1e-6 ? ca[1] : (Math.max(a.abs[1], b.abs[1]) + Math.min(a.abs[1] + a.abs[3], b.abs[1] + b.abs[3])) / 2; pts = [[ca[0], y], [cb[0], y]]; c += 3 * Math.abs(ca[1] - cb[1]) / Math.max(1, a.abs[3]); }
      else {
        const l1 = [ca, [ca[0], cb[1]], cb], l2 = [ca, [cb[0], ca[1]], cb];
        const ok1 = !blocked(l1[0], l1[1]) && !blocked(l1[1], l1[2]), ok2 = !blocked(l2[0], l2[1]) && !blocked(l2[1], l2[2]);
        pts = ok1 ? l1 : ok2 ? l2 : l1; bends = 1; if (!ok1 && !ok2) bends += 2;
      }
      if (pts.length === 2 && blocked(pts[0], pts[1])) bends += 2;
      const len = pts.slice(1).reduce((t, q, i) => t + Math.abs(q[0] - pts[i][0]) + Math.abs(q[1] - pts[i][1]), 0);
      c += len + 8 * bends + 0.5 * Math.max(0, ca[1] - cb[1]);
      lines.push({ e, pts });
    });
    lines.forEach((p, i) => lines.slice(i + 1).forEach((q) => {
      if (p.e.r.from === q.e.r.from || p.e.r.to === q.e.r.to || p.e.r.from === q.e.r.to || p.e.r.to === q.e.r.from) return;
      for (let m = 0; m < p.pts.length - 1; m++) for (let k = 0; k < q.pts.length - 1; k++) if (cross(p.pts[m], p.pts[m + 1], q.pts[k], q.pts[k + 1])) c += 40;
    }));
    this.plan0.forEach((p0, name) => { const p = this.plan.get(name); p0.forEach((v, k) => { const w = p.get(k); c += 0.4 * (Math.abs(v[0] - w[0]) + Math.abs(v[1] - w[1])); }); });
    return c;
  }
  // Without auto mode, the script names the sides. With auto mode, every arrow takes the route with
  // the fewest corners that crosses no box. Arrows that share a side spread along it.
  routeAll() {
    if (!this.auto) { this.edges.forEach((e) => this.route(e)); return; }
    const dist = (e) => { const a = this.nodes[e.r.from].abs, b = this.nodes[e.r.to].abs; return Math.hypot(a[0] + a[2] / 2 - b[0] - b[2] / 2, a[1] + a[3] / 2 - b[1] - b[3] / 2); };
    const order = this.edges.slice().sort((a, b) => dist(a) - dist(b));
    const pass = (fixed) => {
      const done = [], used = {};
      order.forEach((e) => {
        const b = this.bestRoute(e, done, used, fixed && fixed.get(e));
        Object.assign(e, { pts: b.pts, sp: b.sp, tp: b.tp, fs: b.fs, ft: b.ft });
        done.push(e);
        [[e.r.from, b.sp], [e.r.to, b.tp]].forEach(([n, sd]) => { used[n + '|' + sd] = (used[n + '|' + sd] || 0) + 1; });
      });
    };
    pass(null);
    const groups = {};
    this.edges.forEach((e) => [[e.r.from, e.sp, 'fs', e.r.to], [e.r.to, e.tp, 'ft', e.r.from]].forEach(([n, sd, k, other]) => (groups[n + '|' + sd] = groups[n + '|' + sd] || []).push({ e, k, other, sd })));
    const fixed = new Map();
    let spread = false;
    Object.values(groups).filter((l) => l.length > 1).forEach((list) => {
      const axis = list[0].sd === 't' || list[0].sd === 'b' ? 0 : 1;
      const pos = (o) => { const n = this.nodes[o.other]; return n.abs[axis] + n.abs[axis + 2] / 2; };
      // Arrows with the same label share one point, like a bus. An arrow without label joins the only label of the group.
      const labels = [...new Set(list.map((o) => o.e.r.label).filter(Boolean))];
      const slotOf = (o) => (o.e.r.label || (labels.length === 1 ? labels[0] : '')) + '|' + o.k;
      const slots = new Map();
      list.forEach((o) => { const k = slotOf(o); if (!slots.has(k)) slots.set(k, []); slots.get(k).push(o); });
      if (slots.size < 2) return;
      spread = true;
      [...slots.values()].sort((p, q) => p.reduce((t, o) => t + pos(o), 0) / p.length - q.reduce((t, o) => t + pos(o), 0) / q.length).forEach((slot, i) => {
        slot.forEach((o) => {
          const x = fixed.get(o.e) || { sp: o.e.sp, tp: o.e.tp, fs: o.e.fs, ft: o.e.ft };
          x[o.k] = (i + 1) / (slots.size + 1);
          fixed.set(o.e, x);
        });
      });
    });
    if (spread) {
      pass(fixed);
    }
  }
  bestRoute(e, others, used, fixed) {
    const s = this.nodes[e.r.from], t = this.nodes[e.r.to];
    if (!s || !t) throw new Error(`relation ${e.id}: node missing in this view`);
    const sides = ['t', 'b', 'l', 'r'];
    let best = null;
    const pairs = fixed ? [[fixed.sp, fixed.tp]] : sides.flatMap((a) => sides.map((b) => [a, b]));
    pairs.forEach(([sp, tp]) => {
      const fs = fixed ? fixed.fs : 0.5, ft = fixed ? fixed.ft : 0.5;
      this.cands(s, t, sp, tp, fs, ft, !fixed).forEach((pts) => {
        const c = this.cost(pts, s, t, others, e) + 3 * ((used[e.r.from + '|' + sp] || 0) + (used[e.r.to + '|' + tp] || 0));
        if (!best || c < best.c) best = { c, pts, sp, tp, fs, ft };
      });
    });
    if (!best && fixed) return this.bestRoute(e, others, used, null);
    if (!best) throw new Error(`relation ${e.id}: no route`);
    return best;
  }
  // Orthogonal routes from side sp of s to side tp of t. free: an end can slide to make the line straight.
  cands(s, t, sp, tp, fs, ft, free) {
    const nrm = { t: [0, -1], b: [0, 1], l: [-1, 0], r: [1, 0] };
    const S = onSide(s, { side: sp, f: fs }), E = onSide(t, { side: tp, f: ft });
    const vS = sp === 't' || sp === 'b', vE = tp === 't' || tp === 'b';
    const out = [];
    const g = this.gut || { x: [], y: [] };
    const between = (arr, a, b) => arr.filter((v) => v > Math.min(a, b) + 0.2 && v < Math.max(a, b) - 0.2);
    if (vS && vE && sp !== tp) {
      if (Math.abs(S[0] - E[0]) < 1e-6) out.push([S, E]);
      if (free) {
        const lo = Math.max(s.abs[0], t.abs[0]) + 0.3, hi = Math.min(s.abs[0] + s.abs[2], t.abs[0] + t.abs[2]) - 0.3;
        if (lo <= hi) { const x = S[0] >= lo && S[0] <= hi ? S[0] : E[0] >= lo && E[0] <= hi ? E[0] : (lo + hi) / 2; out.push([[x, S[1]], [x, E[1]]]); for (let v = Math.ceil(lo * 2) / 2; v <= hi; v += 0.5) out.push([[v, S[1]], [v, E[1]]]); }
      }
      between([...g.y, Math.round((S[1] + E[1])) / 2], S[1], E[1]).forEach((my) => out.push([S, [S[0], my], [E[0], my], E]));
    } else if (!vS && !vE && sp !== tp) {
      if (Math.abs(S[1] - E[1]) < 1e-6) out.push([S, E]);
      if (free) {
        const lo = Math.max(s.abs[1], t.abs[1]) + 0.3, hi = Math.min(s.abs[1] + s.abs[3], t.abs[1] + t.abs[3]) - 0.3;
        if (lo <= hi) { const y = S[1] >= lo && S[1] <= hi ? S[1] : E[1] >= lo && E[1] <= hi ? E[1] : (lo + hi) / 2; out.push([[S[0], y], [E[0], y]]); for (let v = Math.ceil(lo * 2) / 2; v <= hi; v += 0.5) out.push([[S[0], v], [E[0], v]]); }
      }
      between([...g.x, Math.round((S[0] + E[0])) / 2], S[0], E[0]).forEach((mx) => out.push([S, [mx, S[1]], [mx, E[1]], E]));
    } else if (sp === tp) {
      [1, 2, 3].forEach((o) => {
        if (vS) { const y = sp === 'b' ? Math.max(S[1], E[1]) + o : Math.min(S[1], E[1]) - o; out.push([S, [S[0], y], [E[0], y], E]); }
        else { const x = sp === 'r' ? Math.max(S[0], E[0]) + o : Math.min(S[0], E[0]) - o; out.push([S, [x, S[1]], [x, E[1]], E]); }
      });
    } else out.push(vS ? [S, [S[0], E[1]], E] : [S, [E[0], S[1]], E]);
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
    return out.map((p) => p.map((q) => q.slice())).filter((p) => {
      const v1 = [p[1][0] - p[0][0], p[1][1] - p[0][1]], n = p.length, v2 = [p[n - 1][0] - p[n - 2][0], p[n - 1][1] - p[n - 2][1]];
      return dot(v1, nrm[sp]) > 1e-6 && dot(v2, nrm[tp]) < -1e-6;
    });
  }
  // Arrows from one source, or into one target, form a bus: they can share a run.
  cost(pts, s, t, others, me) {
    const under = (x, n) => { for (let p = x; p; p = p.parent) if (p === n) return true; return false; };
    const boxes = Object.values(this.nodes).filter((n) => n.isRes && !under(n, s) && !under(n, t));
    const titles = this.titleRects();
    let c = (pts.length - 2) * 10, hits = 0;
    // a straight arrow that is off the centre of its boxes costs a little
    if (pts.length === 2) {
      const v = Math.abs(pts[0][0] - pts[1][0]) < 1e-6, ax = v ? 0 : 1;
      c += 1.5 * (Math.abs(pts[0][ax] - (s.abs[ax] + s.abs[ax + 2] / 2)) + Math.abs(pts[0][ax] - (t.abs[ax] + t.abs[ax + 2] / 2)));
    }
    for (let k = 0; k < pts.length - 1; k++) {
      const p = pts[k], q = pts[k + 1];
      c += 0.05 * Math.hypot(q[0] - p[0], q[1] - p[1]);
      boxes.forEach((n) => { if (hitsRect(p, q, n.abs)) hits++; });
      titles.forEach((r) => { if (hitsRect(p, q, r)) c += 30; }); // titles are always left aligned, so the arrow takes another way
      others.filter((o) => ![o.r.from, o.r.to].some((n) => n === me.r.from || n === me.r.to)).forEach((o) => o.pts.slice(1).forEach((b, m) => {
        const a = o.pts[m];
        if (cross(p, q, a, b)) c += 40;
        const vp = Math.abs(p[0] - q[0]) < 1e-6, vo = Math.abs(a[0] - b[0]) < 1e-6;
        if (vp && vo && Math.abs(p[0] - a[0]) < 0.01 && Math.min(Math.max(p[1], q[1]), Math.max(a[1], b[1])) - Math.max(Math.min(p[1], q[1]), Math.min(a[1], b[1])) > 0.1) c += 60;
        if (!vp && !vo && Math.abs(p[1] - a[1]) < 0.01 && Math.min(Math.max(p[0], q[0]), Math.max(a[0], b[0])) - Math.max(Math.min(p[0], q[0]), Math.min(a[0], b[0])) > 0.1) c += 60;
      }));
    }
    return c + 1000 * hits;
  }
  // Arrows attach by side: 't', 'b', 'l', 'r', optionally with a position along the side, 'b:0.25'.
  // o.mid (0..1) sets where a three-segment route turns, o.out (units) how far a U-route leaves.
  route(e) {
    const s = this.nodes[e.r.from], t = this.nodes[e.r.to];
    if (!s || !t) throw new Error(`relation ${e.id}: node missing in this view`);
    const parse = (p) => { const [side, f] = String(p).split(':'); return { side, f: f === undefined ? 0.5 : +f, fixed: f !== undefined }; };
    const conts = Object.values(this.nodes).filter((n) => n.isCont && n.abs);
    // A run of a route never lies on a container border.
    const off = (axis, v, a, b) => {
      const lo = Math.min(a, b), hi = Math.max(a, b);
      for (let i = 0; i < 4; i++) {
        const hitB = conts.some((n) => { const [x, y, w, h] = n.abs, p = axis === 0 ? [x, x + w, y, y + h] : [y, y + h, x, x + w]; return (Math.abs(v - p[0]) < 0.2 || Math.abs(v - p[1]) < 0.2) && p[3] > lo && p[2] < hi; });
        if (!hitB) return v;
        v += 0.5;
      }
      return v;
    };
    const as = parse(e.sp), at = parse(e.tp);
    let S = onSide(s, as), E = onSide(t, at);
    const vS = as.side === 'b' || as.side === 't', vE = at.side === 'b' || at.side === 't';
    const o = e.o;
    let via = [];
    if (as.side === at.side) {
      const out = o.out === undefined ? 1.5 : o.out;
      if (vS) { const y = off(1, as.side === 'b' ? Math.max(S[1], E[1]) + out : Math.min(S[1], E[1]) - out, S[0], E[0]); via = [[S[0], y], [E[0], y]]; }
      else { const x = off(0, as.side === 'r' ? Math.max(S[0], E[0]) + out : Math.min(S[0], E[0]) - out, S[1], E[1]); via = [[x, S[1]], [x, E[1]]]; }
    } else if (vS && vE) {
      const lo = Math.max(s.abs[0], t.abs[0]) + 0.3, hi = Math.min(s.abs[0] + s.abs[2], t.abs[0] + t.abs[2]) - 0.3;
      if (lo <= hi && o.mid === undefined) { const x = !as.fixed && S[0] >= lo && S[0] <= hi ? S[0] : !at.fixed && E[0] >= lo && E[0] <= hi ? E[0] : Math.min(hi, Math.max(lo, S[0])); S = [x, S[1]]; E = [x, E[1]]; }
      else { const my = off(1, S[1] + (o.mid === undefined ? 0.5 : o.mid) * (E[1] - S[1]), S[0], E[0]); via = [[S[0], my], [E[0], my]]; }
    } else if (!vS && !vE) {
      const lo = Math.max(s.abs[1], t.abs[1]) + 0.3, hi = Math.min(s.abs[1] + s.abs[3], t.abs[1] + t.abs[3]) - 0.3;
      if (lo <= hi && o.mid === undefined) { const y = !as.fixed && S[1] >= lo && S[1] <= hi ? S[1] : !at.fixed && E[1] >= lo && E[1] <= hi ? E[1] : Math.min(hi, Math.max(lo, S[1])); S = [S[0], y]; E = [E[0], y]; }
      else { const mx = off(0, S[0] + (o.mid === undefined ? 0.5 : o.mid) * (E[0] - S[0]), S[1], E[1]); via = [[mx, S[1]], [mx, E[1]]]; }
    } else via = [vS ? [S[0], E[1]] : [E[0], S[1]]];
    e.pts = [S, ...via, E];
  }

  glyph(t, parentId, x, y, size) {
    const style = t.actor
      ? `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;fillColor=#FFFFFF;strokeColor=${t.c};strokeWidth=2;`
      : t.s ? `${t.s}html=1;fillColor=${t.c};strokeColor=none;` : `rounded=1;html=1;arcSize=15;fillColor=${t.c};fillOpacity=15;strokeColor=${t.c};strokeWidth=2;`;
    this.cell('', style, parentId, [x, y, t.actor ? size * 0.6 : size, size]);
  }
  // An object takes the colour of the nearest coloured container.
  colorOf(n) { for (let p = n.parent; p; p = p.parent) if (p.color) return p.color; return BASE; }
  cell(value, style, parent, g) {
    const id = 'c' + (++this.n);
    this.out.push(`<mxCell id="${id}" value="${value}" style="${style}" vertex="1" parent="${parent}"><mxGeometry x="${g[0]}" y="${g[1]}" width="${g[2]}" height="${g[3]}" as="geometry"/></mxCell>`);
    return id;
  }
  rel(n) { const p = n.parent.abs ? n.parent.abs : [0, 0]; return [(n.abs[0] - p[0]) * U, (n.abs[1] - p[1]) * U, n.abs[2] * U, n.abs[3] * U]; }
  drawLegend() {
    const all = Object.values(this.nodes).filter((n) => n.abs);
    const minX = Math.min(...all.map((n) => n.abs[0])), maxX = Math.max(...all.map((n) => n.abs[0] + n.abs[2]));
    const maxY = Math.max(...all.map((n) => n.abs[1] + n.abs[3]));
    const hasAssumed = this.edges.some((e) => e.r.src === 'assumed');
    const cells = [];
    this.legendLines.filter((it) => !it.dashed || this.edges.some((e) => e.r.dashed)).forEach((it) => cells.push({ kind: 'line', dash: it.dashed ? DASH : '', text: it.label }));
    if (!this.legendLines.length && hasAssumed) cells.push({ kind: 'line', dash: '', text: 'Direct connection' });
    if (hasAssumed) cells.push({ kind: 'line', dash: DOT, text: 'Dotted line: assumed, not verified' });
    if (all.some((n) => n.isCont && n.kind === 'platform') && all.some((n) => n.isRes || (n.isCont && n.kind === 'object'))) {
      cells.push({ kind: 'cat', dash: DOT, a: ALPHA.platform, text: this.names.platform }, { kind: 'cat', dash: '', a: ALPHA.object, text: this.names.object });
    }
    const W = Math.max(maxX - minX, 17), cw = 7;
    const cols = Math.max(1, Math.floor((W - 1) / cw));
    const rows = Math.ceil(cells.length / cols);
    const lg = { name: 'legend', parent: this.nodes.root, abs: [minX, maxY + 1, W, 1.5 + rows] };
    this.nodes.legend = lg;
    this.cell('Legend', 'rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;fillOpacity=0;strokeColor=#9E9E9E;strokeWidth=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fontStyle=1;fontSize=12;container=1;collapsible=0;arcSize=4;', 1, this.rel(lg));
    lg.id = 'c' + this.n;
    this.cell(esc(`<font style="font-size:11px;color:${GREY}">Last updated ${this.updated}</font>`), 'text;html=1;align=right;verticalAlign=middle;', lg.id, [(W - 9) * U, 0.1 * U, 8.5 * U, U]);
    cells.forEach((c, i) => {
      const x0 = 0.5 * U + (i % cols) * cw * U, y0 = 1.25 * U + Math.floor(i / cols) * U;
      if (c.kind === 'line') {
        this.out.push(`<mxCell id="c${++this.n}" value="" style="endArrow=classic;html=1;rounded=0;strokeWidth=1.5;strokeColor=#37474F;${c.dash}" edge="1" parent="${lg.id}"><mxGeometry width="50" height="50" relative="1" as="geometry"><mxPoint x="${x0}" y="${y0 + 0.5 * U}" as="sourcePoint"/><mxPoint x="${x0 + U}" y="${y0 + 0.5 * U}" as="targetPoint"/></mxGeometry></mxCell>`);
      } else this.cell('', `rounded=1;html=1;arcSize=15;fillColor=${BASE};fillOpacity=${c.a};strokeColor=${BASE};strokeWidth=2;${c.dash}`, lg.id, [x0 + 4, y0 + 8, 24, 24]);
      const lo = 1.25;
      this.cell(esc(c.text), 'text;html=1;whiteSpace=wrap;align=left;verticalAlign=middle;fontSize=11;', lg.id, [x0 + lo * U, y0, (cw - lo - 0.5) * U, U]);
    });
  }
  emit(title) {
    this.n = 0;
    this.out = [];
    const ordered = Object.values(this.nodes).filter((n) => n.abs && n.name !== 'legend').sort((a, b) => a.depth - b.depth);
    ordered.filter((n) => n.isCont).forEach((n) => {
      n.id = this.cell(esc(titleLines(n.label, n.abs[2]).join('<br>')), `rounded=1;whiteSpace=wrap;html=1;fillColor=${n.color};fillOpacity=${ALPHA[n.kind]};strokeColor=${n.color};strokeWidth=2;${n.kind === 'platform' ? DOT : ''}verticalAlign=top;align=${n.align};spacingLeft=8;spacingRight=8;spacingTop=4;fontStyle=1;fontSize=13;fontColor=${n.color};container=1;collapsible=0;arcSize=3;`, n.parent.id || 1, this.rel(n));
    });
    ordered.filter((n) => n.isRes).forEach((n) => {
      const t = TYPES[n.type], col = t.actor ? t.c : this.colorOf(n);
      const html = esc('<b>' + n.lines[0] + '</b>' + n.lines.slice(1).map((l) => '<br>' + l).join('') + tag(n));
      n.id = this.cell(html, `rounded=1;whiteSpace=wrap;html=1;fillColor=${col};fillOpacity=${ALPHA.object};strokeColor=${col};strokeWidth=2;fontColor=#1A1A1A;fontSize=12;align=left;spacingLeft=${n.padL};spacingRight=6;arcSize=8;`, n.parent.id || 1, this.rel(n));
      if ((this.icons && t.s) || t.actor) this.glyph(t, n.id, t.actor ? 14 : 10, Math.round((n.abs[3] * U - 40) / 2), 40);
    });
    this.edges.forEach((e) => {
      const s = this.nodes[e.r.from], t = this.nodes[e.r.to];
      const fx = (n, p) => Math.min(1, Math.max(0, (p[0] - n.abs[0]) / n.abs[2])), fy = (n, p) => Math.min(1, Math.max(0, (p[1] - n.abs[1]) / n.abs[3]));
      const [ex, ey, nx, ny] = [fx(s, e.pts[0]), fy(s, e.pts[0]), fx(t, e.pts[e.pts.length - 1]), fy(t, e.pts[e.pts.length - 1])];
      let style = `endArrow=classic;html=1;rounded=1;arcSize=${ARC};strokeWidth=1.5;strokeColor=#37474F;fontSize=11;exitX=${ex};exitY=${ey};entryX=${nx};entryY=${ny};exitPerimeter=0;entryPerimeter=0;`;
      style += e.r.src === 'assumed' ? DOT : e.r.dashed ? DASH : '';
      const inner = e.pts.slice(1, -1);
      const label = e.show ? (e.o.step !== undefined ? `${e.o.step}. ` : '') + e.r.label : '';
      const lines = label ? wrapLabel(label) : [];
      const straightH = !inner.length && eq(e.pts[0][1], e.pts[1][1]);
      const straightV = !inner.length && eq(e.pts[0][0], e.pts[1][0]);
      style += straightH || straightV ? 'labelBackgroundColor=none;' : 'labelBackgroundColor=#FFFFFF;';
      const lx = this.labelX(e, lines, straightH, straightV);
      let off = '';
      if (label && straightH) off = '<mxPoint x="0" y="-20" as="offset"/>';
      else if (label && straightV) off = `<mxPoint x="${(e.lside || 1) * Math.round(this.textPx(lines) / 2 + 10)}" y="0" as="offset"/>`;
      const pts = inner.map((p) => `<mxPoint x="${Math.round(p[0] * U)}" y="${Math.round(p[1] * U)}"/>`).join('');
      this.out.push(`<mxCell id="c${++this.n}" value="${label ? esc(lines.join('<br>')) : ''}" style="${style}" edge="1" parent="1" source="${s.id}" target="${t.id}"><mxGeometry${lx ? ` x="${lx}"` : ''} relative="1" as="geometry">${pts ? `<Array as="points">${pts}</Array>` : ''}${off}</mxGeometry></mxCell>`);
    });
    this.out.push(`<mxCell id="c${++this.n}" value="${esc(title)}" style="text;html=1;fontSize=18;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1"><mxGeometry x="${U}" y="0" width="${20 * U}" height="${U}" as="geometry"/></mxCell>`);
  }

  // Text areas that no arrow label may touch: container titles.
  titleRects() {
    return Object.values(this.nodes).filter((n) => n.abs && n.isCont).map((n) => {
      const tl = titleLines(n.label, n.abs[2]), w = (Math.max(...tl.map((l) => textW(l, TITLE_FONT, true))) + 16) / U;
      const r = [n.abs[0] + (n.align === 'left' ? 0.2 : n.align === 'right' ? n.abs[2] - w - 0.2 : (n.abs[2] - w) / 2), n.abs[1] + 0.05, w, tl.length * 0.8 + 0.1];
      r.n = n;
      return r;
    });
  }
  // Width in px of the label text.
  textPx(lines) { return Math.max(...lines.map((l) => textW(l, LABEL_FONT, false))); }
  // Slide the label of a straight arrow along it until it is clear of container borders and boxes.
  labelX(e, lines, h, v) {
    if (e.o.lx !== undefined) return e.o.lx;
    if (!lines.length) return 0;
    const [S, E] = [e.pts[0], e.pts[1]];
    const L = Math.hypot(E[0] - S[0], E[1] - S[1]);
    const lw = (this.textPx(lines) + 10) / U, lh = (lines.length * 14 + 12) / U;
    const blocks = [];
    Object.values(this.nodes).filter((n) => n.abs && n.isCont).forEach((n) => {
      const [x, y, w, hh] = n.abs;
      blocks.push([x - 0.1, y - 0.1, w + 0.2, 0.2], [x - 0.1, y + hh - 0.1, w + 0.2, 0.2], [x - 0.1, y - 0.1, 0.2, hh + 0.2], [x + w - 0.1, y - 0.1, 0.2, hh + 0.2]);
    });
    Object.values(this.nodes).filter((n) => n.isRes && n.name !== e.r.from && n.name !== e.r.to).forEach((n) => blocks.push(n.abs));
    blocks.push(...this.titleRects());
    const clear = (r) => !this.edges.some((f) => f !== e && !(f.r.from === e.r.from && (!f.r.label || f.r.label === e.r.label)) && f.pts.slice(1).some((q, m) => hitsRect(f.pts[m], q, r))) && !blocks.some((b) => r[0] < b[0] + b[2] && b[0] < r[0] + r[2] && r[1] < b[1] + b[3] && b[1] < r[1] + r[3]);
    if (!(h || v)) {
      // draw.io puts the label of a bent arrow at the middle of its path, and x in -1..1 slides it along the path
      const tot = e.pts.slice(1).reduce((a, q, m) => a + Math.hypot(q[0] - e.pts[m][0], q[1] - e.pts[m][1]), 0);
      for (const x of [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3, 0.4, -0.4, 0.5, -0.5, 0.6, -0.6, 0.7, -0.7, 0.8, -0.8]) {
        let at = tot * (0.5 + x / 2), c = e.pts[e.pts.length - 1];
        for (let m = 0; m < e.pts.length - 1; m++) {
          const d = Math.hypot(e.pts[m + 1][0] - e.pts[m][0], e.pts[m + 1][1] - e.pts[m][1]);
          if (at <= d) { c = [e.pts[m][0] + (e.pts[m + 1][0] - e.pts[m][0]) * at / (d || 1), e.pts[m][1] + (e.pts[m + 1][1] - e.pts[m][1]) * at / (d || 1)]; break; }
          at -= d;
        }
        const r = [c[0] - lw / 2, c[1] - lh / 2, lw, lh];
        e.lrect = r;
        if (clear(r)) return x;
      }
      this.warn.push(`label "${lines.join(' ')}" of ${e.id} overlaps a border, a box, a title or an arrow`);
      return 0;
    }
    // A vertical arrow carries its label on the right first, then on the left.
    for (const side of v ? [1, -1] : [1]) for (const x of [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6, 0.8, -0.8]) {
      const c = [(S[0] + E[0]) / 2 + (E[0] - S[0]) * x / 2, (S[1] + E[1]) / 2 + (E[1] - S[1]) * x / 2];
      const r = v ? [side > 0 ? c[0] + 0.3 : c[0] - 0.3 - lw, c[1] - lh / 2, lw, lh] : [c[0] - lw / 2, c[1] - 0.5 - lh, lw, lh];
      if (clear(r)) { e.lrect = r; e.lside = side; return x; }
    }
    this.warn.push(`label "${lines.join(' ')}" of ${e.id} overlaps a border, a box, a title or an arrow`);
    return 0;
  }

  // ---- checks ----
  checks() {
    const res = Object.values(this.nodes).filter((n) => n.isRes);
    const conts = Object.values(this.nodes).filter((n) => n.isCont);
    // sizes per type
    const seen = {};
    res.forEach((n) => {
      const sz = n.abs[2] + 'x' + n.abs[3];
      if (seen[n.type] && seen[n.type] !== sz) this.warn.push(`${n.name} (${sz}) differs from other ${n.type} (${seen[n.type]})`);
      seen[n.type] = seen[n.type] || sz;
    });
    // overlaps of siblings
    [...res, ...conts].forEach((a, i, arr) => arr.slice(i + 1).forEach((b) => {
      if (a.parent !== b.parent) return;
      const [ax, ay, aw, ah] = a.abs, [bx, by, bw, bh] = b.abs;
      if (ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah) this.warn.push(`${a.name} overlaps ${b.name}`);
    }));
    this.edges.forEach((e) => [[e.pts[0], e.pts[1]], [e.pts[e.pts.length - 2], e.pts[e.pts.length - 1]]].forEach(([p, q], k) => {
      if (e.pts.length > 2 && Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.5 - 1e-6) this.warn.push(`arrow ${e.id}: the ${k ? 'last' : 'first'} segment is shorter than 20 px, so its bend cannot curve`);
    }));
    // The smallest text must stay readable at the delivered width.
    const topK = this.nodes.root.kids.filter((k) => k.abs);
    const imagePx = (Math.max(...topK.map((k) => k.abs[0] + k.abs[2])) + 1) * U + 20;
    this.effectiveFont = Math.min(BOX_FONT, LABEL_FONT, TITLE_FONT) * this.delivered / imagePx;
    if (this.effectiveFont < MIN_FONT) this.warn.push(`the smallest text is about ${this.effectiveFont.toFixed(1)} px at the delivered width of ${this.delivered} px, minimum ${MIN_FONT} px: split the diagram or make it narrower`);
    // children stay inside their container with its padding
    [...res, ...conts].forEach((n) => {
      const p = n.parent;
      if (!p || !p.isCont || !p.abs) return;
      const [x, y, w, h] = n.abs, [px, py, pw, ph] = p.abs, e = 0.01;
      if (x < px + PAD - e || x + w > px + pw - PAD + e || y < py + TITLE - e || y + h > py + ph - PAD + e) this.warn.push(`${n.name} is not inside ${p.name} with its padding`);
    });
    // boxes that touch
    res.forEach((p, i) => res.slice(i + 1).forEach((q) => {
      if (p.parent !== q.parent) return;
      const gx = Math.max(p.abs[0] - (q.abs[0] + q.abs[2]), q.abs[0] - (p.abs[0] + p.abs[2])), gy = Math.max(p.abs[1] - (q.abs[1] + q.abs[3]), q.abs[1] - (p.abs[1] + p.abs[3]));
      if (Math.max(gx, gy) < 0.5 && Math.max(gx, gy) >= 0) this.warn.push(`${p.name} and ${q.name} touch (gap ${Math.max(gx, gy)})`);
    }));
    // text
    res.forEach((n) => {
      const high = n.nl * 15 + (n.src === 'assumed' ? 14 : 0) + 12;
      if (high > n.abs[3] * U) this.warn.push(`${n.name}: text about ${high} px high, box has ${n.abs[3] * U} px`);
    });
    // sources
    res.forEach((n) => {
      if (!n.src) this.warn.push(`${n.name} has no source`);
      else if (!/^\d{4}-\d{2}-\d{2}$/.test(n.date || '')) this.warn.push(`${n.name} has no date in yyyy-mm-dd`);
    });
    // arrows
    const crossings = [];
    this.edges.forEach((e, i) => {
      if (e.r.label && !e.r.src) this.warn.push(`arrow "${e.r.label}" has no source`);
      if (e.r.src === 'assumed' && e.r.dashed) this.warn.push(`arrow ${e.id} is assumed and indirect: dotted and dashed clash`);
      for (let k = 0; k < e.pts.length - 1; k++) {
        const p = e.pts[k], q = e.pts[k + 1];
        res.filter((n) => n.name !== e.r.from && n.name !== e.r.to).forEach((n) => {
          if (hitsRect(p, q, n.abs)) this.warn.push(`arrow ${e.id} crosses box ${n.name}`);
        });
        this.edges.slice(i + 1).filter((f) => f.r.from !== e.r.from && f.r.to !== e.r.to).forEach((f) => {
          for (let m = 0; m < f.pts.length - 1; m++) if (cross(p, q, f.pts[m], f.pts[m + 1])) crossings.push(`${e.id} x ${f.id}`);
        });
      }
    });
    this.edges.forEach((e) => [[e.r.from, e.pts[0]], [e.r.to, e.pts[e.pts.length - 1]]].forEach(([nm, p]) => {
      const [x, y, w, h] = this.nodes[nm].abs;
      const on = (Math.abs(p[0] - x) < 0.05 || Math.abs(p[0] - x - w) < 0.05) && p[1] >= y - 0.05 && p[1] <= y + h + 0.05 || (Math.abs(p[1] - y) < 0.05 || Math.abs(p[1] - y - h) < 0.05) && p[0] >= x - 0.05 && p[0] <= x + w + 0.05;
      if (!on) this.warn.push(`arrow ${e.id} does not end on the border of ${nm}`);
    }));
    const lab = this.edges.filter((e) => e.lrect);
    const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
    lab.forEach((e, i) => {
      lab.slice(i + 1).forEach((f) => { if (hit(e.lrect, f.lrect)) this.warn.push(`labels of ${e.id} and ${f.id} overlap`); });
      this.titleRects().forEach((t) => { if (hit(e.lrect, t)) this.warn.push(`label of ${e.id} overlaps a container title`); });
      res.filter((n) => n.name !== e.r.from && n.name !== e.r.to).forEach((n) => { if (hit(e.lrect, n.abs)) this.warn.push(`label of ${e.id} overlaps box ${n.name}`); });
    });
    const borders = conts.flatMap((n) => { const [x, y, w, h] = n.abs; return [[x - 0.1, y - 0.1, w + 0.2, 0.2], [x - 0.1, y + h - 0.1, w + 0.2, 0.2], [x - 0.1, y - 0.1, 0.2, h + 0.2], [x + w - 0.1, y - 0.1, 0.2, h + 0.2]]; });
    const segs = (e) => e.pts.slice(1).map((q, k) => [e.pts[k], q]);
    lab.forEach((e) => {
      if (borders.some((b) => hit(e.lrect, b))) this.warn.push(`label of ${e.id} sits on a container border`);
      this.edges.filter((f) => f !== e && !(f.r.from === e.r.from && (!f.r.label || f.r.label === e.r.label))).forEach((f) => { if (segs(f).some(([p, q]) => hitsRect(p, q, e.lrect))) this.warn.push(`label of ${e.id} is crossed by arrow ${f.id}`); });
    });
    this.edges.forEach((e) => this.titleRects().forEach((t) => { if (segs(e).some(([p, q]) => hitsRect(p, q, t))) this.warn.push(`arrow ${e.id} runs through the title of ${t.n.name} (${t.n.align})`); }));
    if (crossings.length) this.warn.push(`${crossings.length} arrow crossings, target 0: ${crossings.join('; ')}`);
  }
  write(file, title) {
    this.layout();
    this.emit(title);
    this.checks();
    this.drawLegend();
    const xml = `<mxfile host="app.diagrams.net"><diagram id="d" name="${esc(title)}"><mxGraphModel background="#ffffff" dx="1600" dy="1000" grid="1" gridSize="${U / 2}" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="2400" pageHeight="3000" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${this.out.join('\n')}</root></mxGraphModel></diagram></mxfile>\n`;
    fs.writeFileSync(file, xml);
    const count = Object.values(this.nodes).filter((n) => n.isRes).length;
    const top = this.nodes.root.kids.filter((k) => k.abs), corners = this.edges.reduce((a, e) => a + e.pts.length - 2, 0);
    const size = `${Math.max(...top.map((k) => k.abs[0] + k.abs[2]))}x${Math.max(...top.map((k) => k.abs[1] + k.abs[3]))} units, ${corners} corners, text ${this.effectiveFont.toFixed(1)} px`;
    console.log(`${file.split('/').pop()}: ${count} elements, ${this.edges.length} arrows, ${size}, ${this.warn.length} warnings`);
    this.warn.forEach((w) => console.log('  WARN', w));
    if (process.env.DIAGRAM_ELK) require('./elk-compare.js').compare(this).then((l) => console.log('  ' + file.split('/').pop() + ' ' + l)).catch((e) => console.log('  ELK failed: ' + e.message));
  }
}

module.exports = { Diagram, U, TYPES };
