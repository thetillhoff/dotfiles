'use strict';
const fs = require('fs');
const U = 40;

const TYPES = {
  person:  { c: '#08427B', actor: true },
  firewall:{ c: '#C62828', icon: 'cfw_cloud_firewall' },
  lb:      { c: '#F9A825', icon: 'nlb_network_load_balancer_01' },
  gateway: { c: '#8D6E63', icon: 'apigateway' },
  eip:     { c: '#6A1B9A', icon: 'eip_elastic_ip_address' },
  cluster: { c: '#1565C0', icon: 'ask_ack_container_service_for_kubernetes' },
  vm:      { c: '#1565C0', icon: 'ecs_elastic_compute_service' },
  db:      { c: '#2E7D32', cyl: true },
  cache:   { c: '#00838F', icon: 'redis_kvstore' },
  queue:   { c: '#00838F', icon: 'mq_message_queue' },
  storage: { c: '#00838F', icon: 'oss_object_storage_service' },
  dns:     { c: '#AD1457', icon: 'dns_domain_name_system' },
  mail:    { c: '#757575', icon: 'directmail' },
  web:     { c: '#757575', cloud: true },
  unknown: { c: '#757575' },
  service: { c: '#3949AB' },
  obs:     { c: '#546E7A' },
  git:     { c: '#3949AB' },
};

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function html(lines) {
  const h = '<b>' + lines[0] + '</b>' + lines.slice(1).map((l) => '<br>' + l).join('');
  return esc(h);
}

class Diagram {
  constructor(title) {
    this.title = title;
    this.n = 0;
    this.nodes = {};
    this.out = [];
    this.warn = [];
    this.node('root', null, [0, 0, 0, 0]);
  }
  id() { return 'c' + (++this.n); }
  node(name, parent, rect) {
    const p = parent ? this.nodes[parent] : null;
    const abs = rect.slice();
    const rel = p ? [rect[0] - p.abs[0], rect[1] - p.abs[1], rect[2], rect[3]] : rect.slice();
    const n = { name, id: name === 'root' ? '1' : this.id(), parent: p, abs, rel };
    this.nodes[name] = n;
    if (p && p.name !== 'root') {
      const [x, y, w, h] = abs;
      const [px, py, pw, ph] = p.abs;
      if (x < px || y < py || x + w > px + pw || y + h > py + ph) this.warn.push(name + ' is outside ' + p.name);
    }
    return n;
  }
  px(v) { return Math.round(v * U); }
  geom(r) { return `<mxGeometry x="${this.px(r[0])}" y="${this.px(r[1])}" width="${this.px(r[2])}" height="${this.px(r[3])}" as="geometry"/>`; }
  cont(name, label, color, rect, parent, align) {
    const n = this.node(name, parent || 'root', rect);
    const style = `rounded=1;whiteSpace=wrap;html=1;fillColor=${color};fillOpacity=8;strokeColor=${color};strokeWidth=2;dashed=1;verticalAlign=top;align=${align || 'left'};spacingLeft=8;spacingRight=8;spacingTop=4;fontStyle=1;fontSize=13;fontColor=${color};container=1;collapsible=0;arcSize=3;`;
    this.out.push(`<mxCell id="${n.id}" value="${esc(label)}" style="${style}" vertex="1" parent="${n.parent.id}">${this.geom(n.rel)}</mxCell>`);
    return n;
  }
  res(name, lines, type, rect, parent) {
    const t = TYPES[type];
    const n = this.node(name, parent, rect);
    const hasIcon = t.icon || t.actor || t.cyl || t.cloud;
    const style = `rounded=1;whiteSpace=wrap;html=1;fillColor=${t.c};fillOpacity=15;strokeColor=${t.c};strokeWidth=2;fontColor=#1A1A1A;fontSize=12;align=left;spacingLeft=${hasIcon ? 60 : 10};spacingRight=6;arcSize=8;`;
    this.out.push(`<mxCell id="${n.id}" value="${html(lines)}" style="${style}" vertex="1" parent="${n.parent.id}">${this.geom(n.rel)}</mxCell>`);
    if (hasIcon) {
      const h = rect[3] * U;
      const iy = Math.round((h - 40) / 2);
      let istyle;
      if (t.icon) istyle = `shape=mxgraph.alibaba_cloud.${t.icon};html=1;aspect=fixed;fillColor=${t.c};strokeColor=none;`;
      else if (t.cyl) istyle = `shape=cylinder3;boundedLbl=1;backgroundOutline=1;size=8;html=1;fillColor=${t.c};strokeColor=none;`;
      else if (t.cloud) istyle = `ellipse;shape=cloud;html=1;fillColor=${t.c};strokeColor=none;`;
      else istyle = `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;fillColor=#FFFFFF;strokeColor=${t.c};strokeWidth=2;`;
      const iw = t.actor ? 24 : 40;
      const ix = t.actor ? 14 : 10;
      this.out.push(`<mxCell id="${this.id()}" value="" style="${istyle}" vertex="1" parent="${n.id}"><mxGeometry x="${ix}" y="${iy}" width="${iw}" height="40" as="geometry"/></mxCell>`);
    }
    return n;
  }
  title_(text) {
    this.out.push(`<mxCell id="${this.id()}" value="${esc(text)}" style="text;html=1;fontSize=18;fontStyle=1;align=left;verticalAlign=middle;" vertex="1" parent="1"><mxGeometry x="${U}" y="0" width="${20 * U}" height="${U}" as="geometry"/></mxCell>`);
  }
  edge(src, sp, tgt, tp, label, o) {
    o = o || {};
    const s = this.nodes[src];
    const t = this.nodes[tgt];
    const fr = (pt, r) => [Math.min(1, Math.max(0, (pt[0] - r[0]) / r[2])), Math.min(1, Math.max(0, (pt[1] - r[1]) / r[3]))];
    const [ex, ey] = fr(sp, s.abs);
    const [nx, ny] = fr(tp, t.abs);
    let style = `endArrow=classic;html=1;rounded=0;strokeWidth=1.5;strokeColor=#37474F;fontSize=11;exitX=${ex};exitY=${ey};entryX=${nx};entryY=${ny};exitPerimeter=0;entryPerimeter=0;`;
    if (o.dashed) style += 'dashed=1;';
    const vertical = o.voff || (!o.h && !(o.via || []).length && sp[0] === tp[0]);
    style += o.h || vertical ? 'labelBackgroundColor=none;' : 'labelBackgroundColor=#FFFFFF;';
    const pts = (o.via || []).map((p) => `<mxPoint x="${this.px(p[0])}" y="${this.px(p[1])}"/>`).join('');
    const arr = pts ? `<Array as="points">${pts}</Array>` : '';
    let off = '';
    if (o.h) off = '<mxPoint x="0" y="-14" as="offset"/>';
    else if (vertical) off = `<mxPoint x="${(o.left ? -1 : 1) * Math.round(label.length * 3.3 + 12)}" y="0" as="offset"/>`;
    const lx = o.lx !== undefined ? ` x="${o.lx}"` : '';
    this.out.push(`<mxCell id="${this.id()}" value="${esc(label)}" style="${style}" edge="1" parent="1" source="${s.id}" target="${t.id}"><mxGeometry${lx} relative="1" as="geometry">${arr}${off}</mxGeometry></mxCell>`);
  }
  legend(rect, items) {
    const n = this.node('legend', 'root', rect);
    this.out.push(`<mxCell id="${n.id}" value="Legend" style="rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;fillOpacity=0;strokeColor=#9E9E9E;strokeWidth=1;verticalAlign=top;align=left;spacingLeft=8;spacingTop=4;fontStyle=1;fontSize=12;container=1;collapsible=0;arcSize=4;" vertex="1" parent="1">${this.geom(n.rel)}</mxCell>`);
    items.forEach((it, i) => {
      const y0 = 1.5 * U + i * 1.5 * U;
      const x = 0.75 * U;
      const dash = it.dashed ? 'dashed=1;' : '';
      this.out.push(`<mxCell id="${this.id()}" value="" style="endArrow=classic;html=1;rounded=0;strokeWidth=1.5;strokeColor=#37474F;${dash}" edge="1" parent="${n.id}"><mxGeometry width="50" height="50" relative="1" as="geometry"><mxPoint x="${x}" y="${y0 + U}" as="sourcePoint"/><mxPoint x="${x}" y="${y0}" as="targetPoint"/></mxGeometry></mxCell>`);
      this.out.push(`<mxCell id="${this.id()}" value="${esc(it.label)}" style="text;html=1;align=left;verticalAlign=middle;fontSize=11;" vertex="1" parent="${n.id}"><mxGeometry x="${1.25 * U}" y="${y0}" width="${rect[2] * U - 1.5 * U}" height="${U}" as="geometry"/></mxCell>`);
    });
  }
  checkOverlaps() {
    const leaves = Object.values(this.nodes).filter((n) => n.name !== 'root' && n.out !== 1);
    const res = leaves.filter((n) => n.isRes);
    return res;
  }
  write(file, title) {
    this.title_(title);
    const xml = `<mxfile host="app.diagrams.net"><diagram id="d" name="${esc(title)}"><mxGraphModel dx="1600" dy="1000" grid="1" gridSize="${U / 2}" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="2400" pageHeight="3000" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${this.out.join('\n')}</root></mxGraphModel></diagram></mxfile>\n`;
    fs.writeFileSync(file, xml);
    if (this.warn.length) console.log(file, 'WARN', this.warn);
  }
}

module.exports = { Diagram, U };
