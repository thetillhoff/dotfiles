'use strict';
// Builds a draw.io file from a fact model. A script declares containers, shows model elements
// at rough positions and links model relations. write() sizes boxes, fits containers, routes
// arrows, runs the checks and emits the file. Fix every warning before export.
const fs = require('fs');
const U = 40;
const PAD = 1; // container padding in units: left, right, bottom
const TITLE = 1.5; // container title band in units
const GREY = '#6B6B6B';
const ALPHA = { platform: 8, object: 30 }; // fill opacity in percent
const BASE = '#0072B2'; // colour of an object outside any coloured platform
const MAXT = 150; // widest text line in a box, px; longer text wraps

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
const SRC = { live: 'verified live on', doc: 'from docs on', assumed: 'assumed on' };
const tag = (o) => (o && o.src ? `<br><font style="font-size:9px;color:${GREY}"><i>${SRC[o.src] || o.src} ${o.date || ''}</i></font>` : '');
const DOT = 'dashed=1;dashPattern=1 3;';
const DASH = 'dashed=1;dashPattern=8 6;';
const cpx = (i) => (i === 0 ? 7 : 6.3);
function wrapCount(line, i) {
  const per = Math.max(1, Math.floor(MAXT / cpx(i)));
  let n = 1, cur = 0;
  line.split(' ').forEach((w) => { if (cur && cur + 1 + w.length > per) { n++; cur = w.length; } else cur += (cur ? 1 : 0) + w.length; });
  return n;
}
function wrapLabel(text) {
  const out = [];
  text.split(' ').forEach((w) => { if (out.length && (out[out.length - 1] + ' ' + w).length <= 22) out[out.length - 1] += ' ' + w; else out.push(w); });
  return out;
}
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
  cont(name, label, color, rect, parent, align, kind) {
    const n = this.node(name, parent || 'root', rect);
    Object.assign(n, { isCont: true, label, color, align: align || 'left', autoAlign: !align, kind: kind || 'platform' });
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
  legend(lineItems) { this.legendLines = lineItems; }

  layout() {
    const res = Object.values(this.nodes).filter((n) => n.isRes);
    const size = {};
    res.forEach((n) => {
      const t = TYPES[n.type];
      n.padL = (this.icons && t.s) || t.actor ? 60 : 10;
      const tw = Math.min(MAXT, Math.max(...n.lines.map((l, i) => l.length * cpx(i)), n.src ? 130 : 0));
      n.nl = n.lines.reduce((a, l, i) => a + wrapCount(l, i), 0);
      const w = Math.ceil((tw + n.padL + 8) / U);
      const h = Math.max(2, Math.ceil((n.nl * 15 + (n.src ? 11 : 0) + 12) / U));
      const s = size[n.type] || (size[n.type] = { w: 0, h: 0 });
      s.w = Math.max(s.w, w);
      s.h = Math.max(s.h, h);
    });
    res.forEach((n) => {
      const s = size[n.type];
      const cx = (n.old.length === 2 ? n.old[0] : n.old[0] + n.old[2] / 2) * this.sx, cy = (n.old.length === 2 ? n.old[1] : n.old[1] + n.old[3] / 2) * this.sy;
      n.abs = [Math.round(cx - s.w / 2), Math.round(cy - s.h / 2), s.w, s.h];
    });
    // rounding noise: boxes of one row get equal gaps
    const rows = {};
    res.forEach((n) => (rows[n.parent.name + '@' + n.abs[1]] = rows[n.parent.name + '@' + n.abs[1]] || []).push(n));
    Object.values(rows).filter((l) => l.length > 1).forEach((l) => {
      l.sort((a, b) => a.abs[0] - b.abs[0]);
      const gaps = l.slice(1).map((n, i) => n.abs[0] - (l[i].abs[0] + l[i].abs[2]));
      if (Math.max(...gaps) - Math.min(...gaps) > 1) return;
      const g = Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length);
      let x = l[0].abs[0];
      l.forEach((n) => { n.abs[0] = x; x += n.abs[2] + g; });
    });
    Object.values(this.nodes).filter((n) => n.isCont).sort((a, b) => b.depth - a.depth).forEach((n) => {
      const k = n.kids.filter((c) => c.abs);
      if (!k.length) throw new Error(`${n.name} has no children`);
      const x0 = Math.min(...k.map((c) => c.abs[0])) - PAD, y0 = Math.min(...k.map((c) => c.abs[1])) - TITLE;
      const x1 = Math.max(...k.map((c) => c.abs[0] + c.abs[2])) + PAD, y1 = Math.max(...k.map((c) => c.abs[1] + c.abs[3])) + PAD;
      n.abs = [x0, y0, x1 - x0, y1 - y0];
    });
    const all = Object.values(this.nodes).filter((n) => n.abs);
    const dx = Math.ceil(1 - Math.min(...all.map((n) => n.abs[0]))), dy = Math.ceil(2 - Math.min(...all.map((n) => n.abs[1])));
    this.shift = [dx, dy];
    all.forEach((n) => { n.abs = [n.abs[0] + dx, n.abs[1] + dy, n.abs[2], n.abs[3]]; });
    this.edges.forEach((e) => this.route(e));
    // A container title with no set alignment moves aside when an arrow runs through it.
    const crossed = (n) => { const [t] = [this.titleRects().find((r) => r.n === n)]; return this.edges.some((e) => e.pts.slice(1).some((q, k) => hitsRect(e.pts[k], q, t))); };
    Object.values(this.nodes).filter((n) => n.isCont && n.autoAlign).forEach((n) => {
      for (const a of ['left', 'right', 'center']) { n.align = a; if (!crossed(n)) return; }
      // No alignment clears the arrows: widen the container to the right and put the title in the new space.
      const w = this.titleRects().find((r) => r.n === n)[2] + 0.4;
      n.abs[2] += w;
      n.align = 'right';
      for (let p = n.parent; p && p.abs; p = p.parent) {
        const need = n.abs[0] + n.abs[2] + PAD - (p.abs[0] + p.abs[2]);
        if (need > 0) p.abs[2] += need;
        n = p;
      }
    });
    // Arrows from one source with the same label share one label, drawn on the first.
    const seenLabel = new Set();
    this.edges.forEach((e) => {
      const k = e.r.from + '|' + e.r.label + '|' + e.r.src;
      e.show = !e.r.label || e.o.step !== undefined || !seenLabel.has(k);
      seenLabel.add(k);
    });
  }
  // Arrows attach by side: 't', 'b', 'l', 'r', optionally with a position along the side, 'b:0.25'.
  // o.mid (0..1) sets where a three-segment route turns, o.out (units) how far a U-route leaves.
  route(e) {
    const s = this.nodes[e.r.from], t = this.nodes[e.r.to];
    if (!s || !t) throw new Error(`relation ${e.id}: node missing in this view`);
    const parse = (p) => { const [side, f] = String(p).split(':'); return { side, f: f === undefined ? 0.5 : +f }; };
    const as = parse(e.sp), at = parse(e.tp);
    let S = onSide(s, as), E = onSide(t, at);
    const vS = as.side === 'b' || as.side === 't', vE = at.side === 'b' || at.side === 't';
    const o = e.o;
    let via = [];
    if (as.side === at.side) {
      const out = o.out === undefined ? 1.5 : o.out;
      if (vS) { const y = as.side === 'b' ? Math.max(S[1], E[1]) + out : Math.min(S[1], E[1]) - out; via = [[S[0], y], [E[0], y]]; }
      else { const x = as.side === 'r' ? Math.max(S[0], E[0]) + out : Math.min(S[0], E[0]) - out; via = [[x, S[1]], [x, E[1]]]; }
    } else if (vS && vE) {
      const lo = Math.max(s.abs[0], t.abs[0]) + 0.3, hi = Math.min(s.abs[0] + s.abs[2], t.abs[0] + t.abs[2]) - 0.3;
      if (lo <= hi && o.mid === undefined) { const x = Math.min(hi, Math.max(lo, S[0])); S = [x, S[1]]; E = [x, E[1]]; }
      else { const my = S[1] + (o.mid === undefined ? 0.5 : o.mid) * (E[1] - S[1]); via = [[S[0], my], [E[0], my]]; }
    } else if (!vS && !vE) {
      const lo = Math.max(s.abs[1], t.abs[1]) + 0.3, hi = Math.min(s.abs[1] + s.abs[3], t.abs[1] + t.abs[3]) - 0.3;
      if (lo <= hi && o.mid === undefined) { const y = Math.min(hi, Math.max(lo, S[1])); S = [S[0], y]; E = [E[0], y]; }
      else { const mx = S[0] + (o.mid === undefined ? 0.5 : o.mid) * (E[0] - S[0]); via = [[mx, S[1]], [mx, E[1]]]; }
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
      cells.push({ kind: 'cat', dash: DOT, a: ALPHA.platform, text: 'Platform' }, { kind: 'cat', dash: '', a: ALPHA.object, text: 'Object' });
    }
    const W = Math.max(maxX - minX, 17), cw = 7;
    const cols = Math.max(1, Math.floor((W - 1) / cw));
    const rows = Math.ceil(cells.length / cols);
    const lg = { name: 'legend', parent: this.nodes.root, abs: [minX, maxY + 1, W, 1.5 + rows] };
    this.nodes.legend = lg;
    this.cell('Legend', 'rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;fillOpacity=0;strokeColor=#9E9E9E;strokeWidth=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fontStyle=1;fontSize=12;container=1;collapsible=0;arcSize=4;', 1, this.rel(lg));
    lg.id = 'c' + this.n;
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
      n.id = this.cell(esc(n.label), `rounded=1;whiteSpace=wrap;html=1;fillColor=${n.color};fillOpacity=${ALPHA[n.kind]};strokeColor=${n.color};strokeWidth=2;${n.kind === 'platform' ? DOT : ''}verticalAlign=top;align=${n.align};spacingLeft=8;spacingRight=8;spacingTop=4;fontStyle=1;fontSize=13;fontColor=${n.color};container=1;collapsible=0;arcSize=3;`, n.parent.id || 1, this.rel(n));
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
      let style = `endArrow=classic;html=1;rounded=0;strokeWidth=1.5;strokeColor=#37474F;fontSize=11;exitX=${ex};exitY=${ey};entryX=${nx};entryY=${ny};exitPerimeter=0;entryPerimeter=0;`;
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
      else if (label && straightV) off = `<mxPoint x="${(e.lside || 1) * Math.round(this.textPx(lines, e.r) / 2 + 10)}" y="0" as="offset"/>`;
      const pts = inner.map((p) => `<mxPoint x="${Math.round(p[0] * U)}" y="${Math.round(p[1] * U)}"/>`).join('');
      this.out.push(`<mxCell id="c${++this.n}" value="${label ? esc(lines.join('<br>') + tag(e.r)) : ''}" style="${style}" edge="1" parent="1" source="${s.id}" target="${t.id}"><mxGeometry${lx ? ` x="${lx}"` : ''} relative="1" as="geometry">${pts ? `<Array as="points">${pts}</Array>` : ''}${off}</mxGeometry></mxCell>`);
    });
    this.out.push(`<mxCell id="c${++this.n}" value="${esc(title)}" style="text;html=1;fontSize=18;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1"><mxGeometry x="${U}" y="0" width="${20 * U}" height="${U}" as="geometry"/></mxCell>`);
  }

  // Text areas that no arrow label may touch: container titles.
  titleRects() {
    return Object.values(this.nodes).filter((n) => n.abs && n.isCont).map((n) => {
      const w = (n.label.length * 8 + 16) / U;
      const r = [n.abs[0] + (n.align === 'left' ? 0.2 : n.align === 'right' ? n.abs[2] - w - 0.2 : (n.abs[2] - w) / 2), n.abs[1] + 0.05, w, 0.9];
      r.n = n;
      return r;
    });
  }
  // Width in px of the label text, including the source tag line under it.
  textPx(lines, o) { const tagLen = o && o.src ? `${SRC[o.src] || o.src} ${o.date || ''}`.length : 0; return Math.max(...lines.map((l) => l.length * 6), tagLen * 4.8); }
  // Slide the label of a straight arrow along it until it is clear of container borders and boxes.
  labelX(e, lines, h, v) {
    if (e.o.lx !== undefined) return e.o.lx;
    if (!lines.length) return 0;
    const [S, E] = [e.pts[0], e.pts[1]];
    const L = Math.hypot(E[0] - S[0], E[1] - S[1]);
    const lw = (this.textPx(lines, e.r) + 10) / U, lh = (lines.length * 14 + 23) / U;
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
    for (const side of v ? [1, -1] : [1]) for (const x of [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6]) {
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
    // boxes that touch
    res.forEach((p, i) => res.slice(i + 1).forEach((q) => {
      if (p.parent !== q.parent) return;
      const gx = Math.max(p.abs[0] - (q.abs[0] + q.abs[2]), q.abs[0] - (p.abs[0] + p.abs[2])), gy = Math.max(p.abs[1] - (q.abs[1] + q.abs[3]), q.abs[1] - (p.abs[1] + p.abs[3]));
      if (Math.max(gx, gy) < 0.5 && Math.max(gx, gy) >= 0) this.warn.push(`${p.name} and ${q.name} touch (gap ${Math.max(gx, gy)})`);
    }));
    // equal gaps within a row of boxes
    const rows = {};
    res.forEach((n) => (rows[n.parent.name + '@' + n.abs[1]] = rows[n.parent.name + '@' + n.abs[1]] || []).push(n));
    Object.entries(rows).forEach(([k, list]) => {
      if (list.length < 3) return;
      list.sort((a, b) => a.abs[0] - b.abs[0]);
      const gaps = list.slice(1).map((n, i) => n.abs[0] - (list[i].abs[0] + list[i].abs[2]));
      if (new Set(gaps).size > 1) this.warn.push(`row ${k}: gaps ${gaps.join(', ')} are not equal`);
    });
    // text
    res.forEach((n) => {
      const high = n.nl * 15 + (n.src ? 11 : 0) + 12;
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
        this.edges.slice(i + 1).forEach((f) => {
          for (let m = 0; m < f.pts.length - 1; m++) if (cross(p, q, f.pts[m], f.pts[m + 1])) crossings.push(`${e.id} x ${f.id}`);
        });
      }
    });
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
    const xml = `<mxfile host="app.diagrams.net"><diagram id="d" name="${esc(title)}"><mxGraphModel dx="1600" dy="1000" grid="1" gridSize="${U / 2}" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="2400" pageHeight="3000" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${this.out.join('\n')}</root></mxGraphModel></diagram></mxfile>\n`;
    fs.writeFileSync(file, xml);
    const count = Object.values(this.nodes).filter((n) => n.isRes).length;
    console.log(`${file.split('/').pop()}: ${count} elements, ${this.edges.length} arrows, ${this.warn.length} warnings`);
    this.warn.forEach((w) => console.log('  WARN', w));
  }
}

module.exports = { Diagram, U, TYPES };
