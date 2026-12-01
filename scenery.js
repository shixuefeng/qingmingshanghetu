(function () {
  'use strict';

  const W = 12774, H = 600, id = 'qms-land-', ink = '#655b43';
  const sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const n = v => String(Math.round(v * 10) / 10);
  const xy = (x, y) => n(x) + ' ' + n(y);
  const pt = p => xy(p[0], p[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const blend = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
  const path = (d, attr) => d ? '<path d="' + d + '" ' + attr + '/>' : '';
  const line = (d, c, w, o) => path(d, 'fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + o + '"');
  const pigment = (d, c, o) => path(d, 'fill="' + c + '" opacity="' + o + '"');
  const group = (inner, tr, o) => '<g transform="' + tr + '" opacity="' + o + '">' + inner + '</g>';
  const move = (x, y) => 'translate(' + xy(x, y) + ')';
  const seg = (x, y, u, v) => 'M' + xy(x, y) + 'l' + xy(u, v);
  function hash(v) {
    v = Math.imul(v ^ (v >>> 16), 0x21f0aaad);
    v = Math.imul(v ^ (v >>> 15), 0x735a2d97);
    return (v ^ (v >>> 15)) >>> 0;
  }
  function random(seed, salt) {
    let s = 2166136261;
    const text = String(seed);
    for (let j = 0; j < text.length; j++) s = Math.imul(s ^ text.charCodeAt(j), 16777619);
    s = hash(s ^ salt);
    return () => hash(s = (s + 0x9e3779b9) >>> 0) / 4294967296;
  }
  function curve(ps) {
    let d = 'M' + pt(ps[0]);
    for (let i = 1; i < ps.length - 1; i++) d += 'Q' + pt(ps[i]) + ' ' + pt(blend(ps[i], ps[i + 1], 0.5));
    return d + 'L' + pt(ps[ps.length - 1]);
  }
  // 枝条两侧分别收锋，分叉处不以粗圆线封头。
  function wood(ps, widths) {
    const left = [], right = [];
    ps.forEach((p, i) => {
      const a = ps[Math.max(i - 1, 0)], b = ps[Math.min(i + 1, ps.length - 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], k = widths[i] / (Math.hypot(dx, dy) || 1);
      left.push([p[0] - dy * k, p[1] + dx * k]);
      right.push([p[0] + dy * k, p[1] - dx * k]);
    });
    return curve(left) + curve(right.reverse()).replace('M', 'L') + 'Z';
  }
  function tree(seed, kind) {
    if (!['willow', 'pine', 'bare', 'elm'].includes(kind)) kind = 'elm';
    const r = random(seed, { willow: 327, pine: 647, bare: 829, elm: 419 }[kind]);
    const willow = kind === 'willow', pine = kind === 'pine', bare = kind === 'bare';
    const scale = .86 + .23 * r(), mirror = r() < .5 ? -1 : 1;
    // 先立骨：松横出、柳欹水、榆分杈、寒树露梢；枝长不按层等差缩小。
    const profiles = {
      pine: [[0,0],[-11,-15],[-8,-38],[17,-43],[32,-58],[30,-74],[52,-84]],
      willow: [[0,0],[-8,-16],[-3,-39],[12,-56],[16,-70],[11,-86],[20,-100]],
      elm: [[0,0],[5,-17],[2,-35],[-11,-55],[-8,-73],[5,-84],[7,-102]],
      bare: [[0,0],[-6,-12],[-4,-33],[10,-56],[8,-76],[21,-95],[19,-116]]
    };
    const bend = r() * 17 - 8;
    const trunk = profiles[kind].map(([x,y],i) => [x + i*bend/6 + (i ? 4*r()-2 : 0),y+(i ? 4*r()-2 : 0)]);
    const radius = (pine ? 7.7 : willow ? 6.9 : bare ? 5.5 : 8) * (.88 + .23*r());
    let bark = '', roots = '', boughs = '', boughBark = '', twigs = '', twigsLight = '', veils = '', cones = '', openLeaves = '';
    const leaves = ['', '', ''];
    function foliage(x, y, dx, depth) {
      const broad = 7.5 + 6 * r(), high = 3.6 + 3.8 * r();
      if (r() < .62) veils += 'M' + xy(x - broad, y) + 'q' + xy(2, -high) + ' ' + xy(broad * .8, -high * .65) + 'q' + xy(broad, -2) + ' ' + xy(broad * 1.25, 2) + 'q' + xy(-broad * .7, high) + ' ' + xy(-broad * 2.05, high * .65 - 2) + 'Z';
      const tone = (r()*3)|0;
      for (let j = 0; j < 9 + depth * 2; j++) {
        const a = r() * 2 * PI, t = Math.sqrt(r()), px = x + cos(a) * t * broad, py = y + sin(a) * t * high;
        const side = r() < .3 ? -dx : dx, w = (1.5 + r() * 2.6) * side, h = -1.4 - r() * 3;
        const leaf = 'M' + xy(px, py) + 'q' + xy(-w * .18, h * .86) + ' ' + xy(w, h) + 'q' + xy(.34*w, -h * .84) + ' ' + xy(-w, -h) + 'Z';
        if (j%4===0) openLeaves += leaf; else leaves[r()<.73 ? tone : (r()*3)|0] += leaf;
      }
    }
    function needles(x, y, side) {
      const count = 8 + Math.floor(r() * 4), turn = (r() - .5) * .7;
      for (let j = 0; j < count; j++) {
        const a = -.2 - j * 2.9 / count + turn + (r() - .5) * .23, len = 3.2 + r() * 5.6;
        leaves[(r() * 3) | 0] += seg(x + (r() - .5) * 1.6, y, side * cos(a) * len, sin(a) * len);
      }
      if (r() < .13) cones += seg(x, y + .4, -.3, 2.6);
    }
    function streamer(x, y, side, depth) {
      const reach = Math.min(-y - 2, (16 + 34 * r()) * depth), wind = side * (2.2 + r() * 5) + 2;
      const swing = 2 + r() * 3.7, phase = r() * 1.2;
      const point = t => [x + wind * t + swing * (sin(2.8 * t + phase) - sin(phase)), y + reach * t];
      const d = curve([point(0), point(.23), point(.52), point(.78), point(1)]);
      if (r() < .47) twigsLight += d; else twigs += d;
      const step = .12 + .055 * r();
      for (let t = .11 + .07 * r(), k = 0; t < .98; t += step, k++) {
        const p = point(t), w = (k % 2 ? -1 : 1) * (1.2 + r() * 1.85), h = 2.3 + 2.7 * r();
        leaves[(r() * 3) | 0] += 'M' + pt(p) + 'q' + xy(w, h * .25) + ' ' + xy(w * .78, h) + 'q' + xy(-w * .64, -h * .22) + ' ' + xy(-w * .78, -h) + 'Z';
      }
    }
    const limbs = pine ? 7 : bare ? 8 : 9;
    const foreshorten = .79+.22*r();
    for (let i = 0; i < limbs; i++) {
      const t = (.23 + .67 * (i + r() * .6) / limbs) * (trunk.length - 1);
      const start = blend(trunk[Math.floor(t)], trunk[Math.ceil(t)], t % 1);
      const side = i % 2 ? 1 : -1;
      const span = (pine ? 77 : willow ? 65 : bare ? 47 : 73) * (.65 + .46*r()) * (i===0 ? 1.18 : 1 - .40*i/limbs) * (side < 0 ? foreshorten : 1);
      const rise = pine ? 3 + r()*14 : (bare ? 26 : willow ? 22 : 19) + 17*r();
      const sag = (pine ? 11 : willow ? -8 : 1) + r()*8;
      const p = [start, [start[0]+side*span*.17,start[1]+sag-rise*.15], [start[0]+side*span*.53,start[1]-rise*.65+sag*.4], [start[0]+side*span*.72,start[1]-rise*.59], [start[0]+side*span,start[1]-rise]];
      const baseWidth = radius*(i<2 ? .64 : .48-i*.027);
      boughs += wood(p, [baseWidth, baseWidth*.82, baseWidth*.52, .86, .17]);
      boughBark += curve([p[0], [p[1][0],p[1][1]+baseWidth*.44], [p[2][0],p[2][1]+baseWidth*.2]]) + curve([p[2],p[3],p[4]]);
      if (pine) veils += 'M'+pt(p[3])+'q-9-5-13-1q-7 3-14 1q8 5 17 4q11 1 15-4Z';
      for (let k = 0; k < (pine ? 4 : 5); k++) {
        const u = 1.1 + k * .58 + r() * .27, base = blend(p[u | 0], p[(u | 0) + 1], u % 1);
        const dir = k === 1 && r() < .72 ? -side : side, len = 4 + 10 * r(), lift = pine ? 2 + r() * 5 : 4 + r() * 9;
        const a = [base[0] + dir * len * .36, base[1] - lift * .35], tip = [base[0] + dir * len, base[1] - lift];
        twigs += curve([base, a, [tip[0] - dir * 2, tip[1] + 1], tip]);
        if (willow) {
          streamer(tip[0], tip[1], dir, .85 + r() * .27);
          if (r() < .7) streamer(a[0], a[1], dir, .7 + r() * .27);
        } else {
          for (let j = 0; j < 3; j++) {
            const fork = j === 0 ? a : tip, sign = j === 2 ? -dir : dir;
            const v = (2.1 + r() * 4.7) * sign, h = -(2 + r() * (pine ? 4.2 : 7.5));
            const end = [fork[0] + v, fork[1] + h];
            twigsLight += curve([fork, [fork[0] + v * .74, fork[1] + h * .25], end]);
            if (pine) needles(end[0], end[1], dir);
            else if (!bare && (j !== 1 || r() < .55)) foliage(end[0], end[1], dir, j % 2);
            else {
              twigsLight += 'M' + pt(end) + 'q' + xy(v * .2, -2.2) + ' ' + xy(v * .04, -3.5 - r() * 3.8);
              if (r() < .5) twigsLight += seg(end[0] - v * .19, end[1] + 1, -v * .24, -3 - 3 * r());
            }
          }
        }
      }
    }
    for (let k = 0; k < (pine ? 5 : 4); k++) {
      const a = trunk[6], x = a[0] + (r() - .5) * 13, y = a[1] - 1 - r() * 8;
      twigs += curve([trunk[5], [a[0] + k - 2, a[1] + 5], [x, y]]);
      if (pine) needles(x, y, 1); else if (willow) streamer(x, y, k % 2 ? -1 : 1, .7); else if (!bare) foliage(x, y, k % 2 ? -1 : 1, 0);
    }
    const widths = [radius * 1.27, radius, radius * .92, radius * .75, radius * .54, radius * .35, .31];
    for (let j = 0; j < 23; j++) {
      const k = Math.floor(r() * 5), a = trunk[k], b = trunk[k + 1], t = r() * .83, u = Math.min(t + .18 + .45 * r(), .98);
      const start = blend(a, b, t), end = blend(a, b, u), offset = (r() - .55) * widths[k] * 1.4;
      bark += curve([[start[0] + offset, start[1]], [(start[0] + end[0]) * .5 + offset - .8, (start[1] + end[1]) * .5], [end[0] + offset * .91 + .3, end[1]]]);
    }
    for (let j = 0; j < 5; j++) {
      const dir = j % 2 ? -1 : 1, len = dir * (4 + r() * 7);
      roots += 'M' + xy(dir * (1 + r() * 2), -5 - r() * 4) + 'q' + xy(dir, 6) + ' ' + xy(len * .68, 7) + 'l' + xy(len * .46, 1.5 - r() * 3);
    }
    const trunkD = wood(trunk, widths), woodTint = pine ? '#a18a6b' : '#ad9877';
    const base = pigment('M-22 2q7-3 15-3t23 1q-5 2-18 3Z','#9c9472',.32);
    let out = base + pigment(veils, pine ? '#727c67' : '#8f956f', .48) + path(boughs, 'fill="'+woodTint+'" stroke="#645c48" stroke-width=".8" stroke-linejoin="round"') + line(boughBark, '#76684f', .65, .81) + path(trunkD, 'fill="' + woodTint + '" stroke="' + ink + '" stroke-width="1.04" stroke-linejoin="round"');
    const spur = trunk[2];
    out += group(pigment('M-2 2q-1-6 1-8q3 2 1 6l-1 3Z','#655a45',.8)+line('M-3 4q-2-9 2-12m2-1q3 4-.4 11m-4-6 1-4','#7b694e',.62,.95), move(spur[0],spur[1]),1);
    out += line(bark, '#695e47', .78, .91) + line(roots, ink, 1, .91) + line(twigs, willow ? '#747554' : ink, willow ? .62 : .85, .92) + line(twigsLight, willow ? '#888660' : '#6d624a', willow ? .53 : .57, .88);
    const colors = pine ? ['#59674f', '#737b5e', '#435647'] : willow ? ['#818450', '#a19c65', '#6a794f'] : ['#64744f', '#999968', '#4d634b'];
    leaves.forEach((d, i) => { out += pine ? line(d, colors[i], .68, .9) : pigment(d, colors[i], .94); });
    out += path(openLeaves, 'fill="#b2ae7e" stroke="#5f6b50" stroke-width=".57" stroke-linejoin="round"');
    return group(out + line(cones, '#716047', 1.3, .9), 'scale(' + (scale * mirror).toFixed(3) + ' ' + scale.toFixed(3) + ')', 1);
  }

  function field(seed) {
    const r = random(seed, 1349), length = 115 + r() * 16, skew = 43 + 9 * r(), height = 29 + r() * 6;
    const project = (u, v) => [skew * (1 - v) + u * length, v * height + (1 - u) * 10 + 1.7 * sin(u * 4 + v)];
    let beds = '', earth = '', sprigs = '', glints = '';
    const tiles = 3 + (r() * 2 | 0);
    for (let i = 0; i < tiles; i++) {
      const a = i / tiles + .014, b = (i + 1) / tiles - .022, band = [project(a, 0), project(b, 0), project(b, 1), project(a, 1)];
      beds += pigment('M' + band.map(pt).join('L') + 'Z', ['#bdad7c', '#aaab7b', '#c6b281', '#abad80'][i], .52);
      earth += curve([band[0], project(a, .53), band[3], project((a + b) / 2, 1.02), band[2]]) + curve([band[0], project((a + b) / 2, 0), band[1]]);
      for (let j = 1; j <= 4; j++) {
        const u = lerp(a, b, j / 5), tip = .06 + .08 * r(), end = .88 + .08 * r();
        earth += curve([project(u, tip), project(u + .004, .52), project(u, end)]);
        for (let k = 0; k < 7; k++) {
          const p = project(u, lerp(tip, end, (k + r() * .7) / 7));
          sprigs += 'M' + pt(p) + 'l' + xy(-.8 - r(), -1.2 - r() * 2.2) + 'm' + xy(1, 1.6) + 'l' + xy(1.3 + r(), -1.6 - r() * 1.8);
        }
      }
      glints += curve([project(a, 1.09), project(a + .05, 1.07), project(b, 1.06)]);
    }
    let fallow='';
    for(let i=0;i<3;i++){
      const a=.08+r()*.4,b=a+.1+r()*.22,v=.18+r()*.59;
      fallow+=curve([project(a,v),project(a+.04,v-.07),project(b,v-.05),project(b-.04,v+.05),project(a+.02,v+.09),project(a,v)])+'Z';
    }
    return beds + pigment(fallow,'#889573',.2) + line(earth, '#8f805d', .74, .77) + line(glints, '#e8d4a7', 1.35, .76) + line(sprigs, '#79805b', .8, .84);
  }
  function rocks(seed) {
    const r = random(seed, 2143);
    let stones = pigment('M-37 2q14-6 29-5t45 3q-6 3-20 3t-54-1Z','#8b9078',.29);
    for (const [x,y,w,h] of [[-22,-1,11,6],[-8,-2,18,14],[6,-2,15,10],[19,0,12,6],[-20,2,7,3],[1,3,10,5],[29,2,5,3]]) {
      const a = w*(.79+.36*r()), b = h*(.76+.49*r()), twist=r()*.24;
      const q=(u,v)=>xy(a*u,b*v);
      const d='M'+q(-1,0)+'Q'+q(-.75,-.32)+' '+q(-.72,-.68)+'L'+q(-.24+twist,-1)+'Q'+q(.12,-1.03)+' '+q(.33,-.79)+'L'+q(.59,-.81)+'Q'+q(.78,-.71)+' '+q(.81,-.42)+'L'+q(1,-.11)+'Q'+q(.74,.08)+' '+q(.13,.14)+'T'+q(-1,0)+'Z';
      let s=path(d,'fill="'+(h>7?'#b0ad94':'#beb398')+'" stroke="#746e59" stroke-width=".8" stroke-linejoin="round"');
      s+=pigment('M'+q(-.73,-.63)+'L'+q(-.25+twist,-.98)+'Q'+q(-.35,-.63)+' '+q(-.15,-.54)+'L'+q(-.39,-.28)+' '+q(-.34,-.11)+' '+q(-.84,-.02)+'Z','#7a8576',.52);
      let hatch='',moss='';
      for(let k=0;k<8;k++){const u=-.62+r()*1.13,v=-.58+r()*.31;hatch+='M'+q(u,v)+'q'+q(-.06,.11)+' '+q(-.18-r()*.08,.18+r()*.08);if(k%2===0)moss+=seg(a*u,-b*(.75+.15*r()),1.3+r(),-.4);}
      s+=line('M'+q(-.62,-.65)+'l'+q(.33,-.21)+' '+q(.18,.13)+'m'+q(.09,-.06)+'l'+q(.21,.11),'#e4d3ac',.8,.95)+line(hatch,'#807b65',.53,.8)+line(moss,'#666f54',1.2,.86);
      stones+=group(s,move(x+(r()-.5)*5,y),1);
    }
    return group(stones,'scale('+(r()<.5?-1:1)+' 1)',1);
  }
  function reeds(seed) {
    const r = random(seed, 3271); let stems = '', blades = '', ears = '';
    for (let i = 0; i < 21; i++) {
      const x = (r() - .5) * 15, y = (r() - .5) * 3.1, v = 7 + r() * 20, u = (r() - .42) * 20;
      stems += 'M' + xy(x, y) + 'q' + xy(u * .16, -v * .67) + ' ' + xy(u, -v);
      blades += 'M' + xy(x, y) + 'q' + xy(u * .5 - 1, -v * .69) + ' ' + xy(u * 1.3 - 3, -v * .74) + 'q' + xy(-u * .68 + 1, v * .38) + ' ' + xy(3 - u * 1.3, v * .74) + 'Z';
      if (i % 3 === 0) ears += seg(x + u, y - v, u * .16 + .5, -2.3 - r() * 2.4);
    }
    return pigment(blades, '#8a8963', .81) + line(stems, '#797c58', .69, .96) + line(ears, '#8a7657', 1.48, .9);
  }

  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  const rip = x => 22 * sin(x / 381) + 15 * sin(x / 793 + .9) + 8 * cos(x / 167) + 3 * sin(x / 79);
  const widthWave = x => 12 * sin(x / 238 + .7) + 11 * sin(x / 567) + 4 * cos(x / 124);
  function farBank(x) { return 288 + rip(x) - rip(6940) + 435 * (ease((4250 - x) / 940) + ease((x - 10180) / 940)); }
  const bridgeWidth = 395 - farBank(7360);
  function nearBank(x) { return farBank(x) + bridgeWidth + widthWave(x) - widthWave(7360); }
  function hasRiver(x) { return x >= 0 && x <= W && farBank(x) < H; }
  function span(x0, x1) { return [clamp(Math.min(x0, x1), 0, W), clamp(Math.max(x0, x1), 0, W)]; }
  // 岸形采样锁定世界网格，裁在两个采样点之间时只插值，不重新拟合岸线。
  function grid(a, b) {
    const out = [a];
    for (let x = (Math.floor(a / 16) + 1) * 16; x < b; x += 16) out.push(x);
    out.push(b); return out;
  }
  function gridY(x, fn) {
    const a = Math.floor(x / 16) * 16;
    return a === x ? fn(a) : lerp(fn(a), fn(a + 16), (x - a) / 16);
  }
  function cells(a, b, step, padding, cb) {
    for (let i = Math.floor((a - padding) / step); i <= Math.floor((b + padding) / step); i++) cb(i, i * step);
  }
  const bankFace = x => farBank(x) + 8.2 + 3.5 * sin(x / 43) + 2.8 * cos(x / 22) + 1.3*sin(x/8);
  const bankFoot = x => nearBank(x) - 9 - 3.2 * sin(x / 32) - 2.7 * sin(x / 68) - 1.4*cos(x/11);
  const nearSilt = x => bankFoot(x) - 4.1 - 1.6 * cos(x / 35);
  const farSilt = x => bankFace(x) + 2 + 1.4 * sin(x / 30);
  function terrain(x0, x1) {
    const [a, b] = span(x0, x1); if (!(b > a)) return '';
    const rect = '<rect x="' + a + '" y="0" width="' + (b - a) + '" height="600" ', xs = grid(a, b);
    const points = fn => xs.map(x => [x, gridY(x, fn)]);
    const band = (top, bottom) => 'M' + points(top).concat(points(bottom).reverse()).map(pt).join('L') + 'Z';
    let out = rect + 'fill="#e3cfa5"/>' + rect + 'fill="url(#' + id + 'ground)"/>';
    let wash = '', waves = '', foam = '', hatching = '', lip = '', grass = '', ground = '', silt = '', shoal = '', banks = '';
    if (xs.some(x => farBank(x) < H + 12)) {
      const flow = (x,v) => lerp(bankFace(x),bankFoot(x),v);
      const run = x => .22+.08*sin(x/141)+.037*cos(x/73);
      out += pigment(band(farBank, nearBank), '#c3c5ac', 1)
        + pigment(band(bankFace,x=>flow(x,run(x))), '#92a49b', .25)
        + pigment(band(x=>flow(x,.42+.15*sin(x/167)),x=>flow(x,.53+.12*sin(x/158))), '#e1d1aa', .24)
        + pigment(band(x=>flow(x,.87+.05*cos(x/123)),bankFoot), '#97a898', .23)
        + pigment(band(bankFace, farSilt), '#8e9b87', .52) + pigment(band(nearSilt, bankFoot), '#a4ad94', .7)
        + pigment(band(farBank, bankFace), '#c2a780', 1) + pigment(band(bankFoot, nearBank), '#cbb38c', 1)
        + line('M' + points(bankFace).map(pt).join('L'), '#827e65', .91, .77) + line('M' + points(bankFoot).map(pt).join('L'), '#82785e', 1.02, .77);
    }
    // 每簇水纹沿同一股水势分合，两簇之间留出不着笔的素水。
    cells(a,b,107,155,(i,left)=>{
      const r=random(i,7937),x=left+8+r()*60,v=.14+.72*r(),f=bankFace(x),b=bankFoot(x);
      if(f>H+12 || r()<.2) return;
      const y=lerp(f,b,v), amp=.8+2.2*r(), spread=20+28*r(), count=2+(r()*4|0), sign=r()<.5?-1:1;
      let threads='',white='';
      for(let j=0;j<count;j++){
        const xx=x+(r()-.5)*21, yy=y+j*(1.9+r()*1.4),w=spread*(.6+.65*r());
        const d='M'+xy(xx,yy)+'c'+xy(w*.3,-amp*sign)+' '+xy(w*.42,amp*.46*sign)+' '+xy(w*.57,amp*.36*sign)+'s'+xy(w*.31,-amp*1.23*sign)+' '+xy(w*.48,-amp*.77*sign);
        if(j===1)white+=d;else threads+=d;
      }
      shoal+=line(threads,'#788d84',.69,.65)+line(white,'#f1e1b9',1,.78);
    });
    cells(a,b,139,125,(i,left)=>{
      const r=random(i,2283), x=left+23+r()*101, back=r()<.47, y=back?bankFace(x):bankFoot(x);
      if(y>H+10 || r()<.25) return;
      const dir=back?1:-1,s=.52+.43*r();
      let ledge=pigment('M-51 1q14-4 26-4q11-2 21-6q13-2 28 2l23 3q-18 1-28 4Q-4 4-19 2t-32-1Z','#a69b7a',.56)
        +line('M-45 1q11-3 21-3l15-4q8-3 16-2m6 0q11 4 25 4M-34 2q14 1 24-2m4-1q11-4 18-3','#89795c',.72,.8);
      let cun='';for(let k=0;k<17;k++){const u=r()*54-24,v=-5.5-r()*2+Math.abs(u)*.1;cun+='M'+xy(u,v)+'q-2 2-5 3.2l-3 .9';}
      ledge+=line(cun,'#948164',.61,.83);
      banks+=group(ledge,move(x,y)+' scale('+n(s)+' '+n(s*dir)+')',.95);
      if(r()<.66) banks+=group(rocks(i+34),move(x+7,y+(back?-.6:1.5))+' scale('+n(s*.73)+')',.96);
      if(!back && r()<.62) banks+=group(reeds(i),move(x-12,y+4)+' scale('+n(.48+r()*.28)+')',.9);
    });
    cells(a, b, 70, 75, (i, left) => {
      const r = random(i, 6067);
      for (let k = 0; k < 4; k++) {
        const x = left + r() * 70, y = 235 + r() * 359, w = 8 + r() * 36;
        if (y > farBank(x) - 7 && y < nearBank(x) + 6) continue;
        ground += 'M' + xy(x, y) + 'q' + xy(w * .36, -2.8) + ' ' + xy(w, -1 - r() * 2.1);
        if (r() < .48) grass += seg(x + 1, y, 1.3, -1.8) + seg(x + 3, y - .1, 2.6, -1.4);
      }
      for (let k = 0; k < 7; k++) {
        const x = left + r() * 70, farY = bankFace(x), nearY = bankFoot(x), v = .06 + .86 * r(), y = lerp(farY, nearY, v);
        const w = 5 + 22 * r(), sway = (r() - .5) * 1.6;
        if (y > H + 4) continue;
        const d = 'M' + xy(x, y) + 'q' + xy(w * .32, -.9 + sway) + ' ' + xy(w * .56, -.45 + sway) + 't' + xy(w * .44, sway * .36);
        if (v < .26 || k % 4 === 1) foam += d; else waves += d;
        if (k % 5 === 0) wash += 'M' + xy(x + w * .25, y + 2.2) + 'q' + xy(w * .41, -.8) + ' ' + xy(w * .85, -.85) + 'q' + xy(-w * .49, 1.7) + ' ' + xy(-w * .85, .85) + 'Z';
      }
      for (let k = 0; k < 11; k++) {
        const x = left + r() * 70, back = k % 2 === 0, top = back ? farBank(x) : bankFoot(x), bottom = back ? bankFace(x) : nearBank(x);
        if (top > H + 4) continue;
        const w = 2 + r() * 9, h = (bottom - top) * (.35 + .46 * r());
        hatching += 'M' + xy(x, top + 1) + 'q' + xy(-w * .26, h * .52) + ' ' + xy(-w, h);
        if (k % 3 === 0) {
          lip += 'M' + xy(x, top) + 'q' + xy(w, -.5) + ' ' + xy(w * 1.8, .3);
          silt += seg(x - 1, bottom + .4, w * .63, -.35);
        }
        if (k % 4 === 0) for (let j = 0; j < 5; j++) {
          const dx = r() * 6, y = back ? farBank(x + dx) : nearBank(x + dx);
          grass += seg(x + dx, y - .5, r() * 3 - .8, -1 - r() * 3.5);
        }
      }
    });
    return out + pigment(wash, '#92a18c', .36) + shoal + line(waves, '#889885', .68, .57) + line(foam, '#ede1bf', .89, .65) + line(hatching, '#94805b', .69, .66) + line(silt, '#e8d8b3', 1.05, .85) + line(lip, '#817857', .72, .8) + line(ground, '#ae9871', .71, .32) + banks + line(grass, '#888362', .7, .77) + rect + 'fill="url(#' + id + 'silk)" pointer-events="none"/>';
  }

  function distantTree(seed) {
    const r = random(seed, 9059), h = 12 + 11 * r(), w = h * (.2 + .11 * r());
    let limbs = '', flecks = '', mist = '';
    for (let k = 0; k < 7; k++) {
      const side = k % 2 ? -1 : 1, t = .28 + k * .09, u = side * w * (1 - .47 * t) * (.79 + .45 * r());
      const p = [u + 1.2 * t, -h * t - 3 - r() * 3];
      limbs += curve([[t, -h * t + 1], [u * .6, -h * t -.6], p]);
      mist += 'M' + xy(p[0] - 2.7, p[1] + .4) + 'q-1-2 1.5-3.3q2-2 4 .3q1.2 1.8-.6 3.1q-2.1 1.5-4.9-.1Z';
      for (let j = 0; j < 5; j++) flecks += seg(p[0] + (r() - .5) * 5, p[1] + (r() - .5) * 3.6, .6 + r(), -1.1);
    }
    return pigment(mist, '#9c9d7c', .61) + line(curve([[0, 0], [-.8, -h * .33], [1, -h * .52], [.8, -h]]), '#7e7a60', 1, .9) + line(limbs, '#88846b', .64, .86) + line(flecks, '#87896a', .9, .83);
  }
  function far(x0, x1) {
    const [a, b] = span(x0, x1); if (!(b > a)) return '';
    let out = '';
    cells(a, b, 178, 185, (i, left) => {
      const r = random(i, 11059), x = left + 15 + r() * 66, y = 130 + 23 * sin(x / 457) + 11 * cos(x / 209) + r() * 34;
      const w = 68 + r() * 99, rise = 3 + 12 * r();
      const crest = [[x - 28, y + 2], [x - 11, y + 1], [x + w * .19, y - rise * .5], [x + w * .34, y - rise], [x + w * .64, y - rise * .77], [x + w * .87, y - 2], [x + w, y]];
      const ridge = curve(crest), apron = 'q' + xy(-w * .22, 2.1) + ' ' + xy(-w * .41, 3.1) + 't' + xy(-w * .62 - 24, -.4) + 'Z';
      out += pigment(ridge + apron, '#b2ad87', .33) + line(ridge, '#999779', .67, .55);
      let earth = '', plants = '';
      const count = 3 + Math.floor(r() * (x < 3400 ? 4 : 8));
      for (let j = 0; j < count; j++) {
        const t = .19 + .6 * r(), px = x + w * t, py = y - rise * sin(t * PI) + 1 + 3 * r(), s = (.48 + .61 * r()).toFixed(2);
        plants += '<use href="#' + id + 'far-tree-' + (r() * 8 | 0) + '" transform="' + move(px, py) + ' scale(' + s + ')"/>';
      }
      for (let j = 0; j < 4; j++) {
        const px = x + w * r(), py = y + 3 + 5 * r(), len = 6 + r() * 23;
        earth += 'M' + xy(px, py) + 'q' + xy(len * .4, -1.25) + ' ' + xy(len, -1.7);
      }
      out += group(plants, 'translate(0 0)', .74) + line(earth, '#a79c76', .64, .67);
      if (x > 3100 && r() < .53) {
        const px = left + 8 + 31 * r(), py = y + 23 + r() * 24;
        out += '<use href="#' + id + 'far-field-' + (r() * 3 | 0) + '" transform="' + move(px, py) + ' scale(.67 .43)" opacity=".51"/>';
      }
    });
    return out;
  }
  function defs() {
    const r = random(191, 13001); let pale = '', dark = '', slub = '';
    for (let j = 0; j < 180; j++) {
      const x = 3 + 138 * r(), y = 1 + 92 * r(), len = .8 + 3.1 * r();
      if (j % 4 === 0) pale += seg(x, y, len, (r() - .5) * .35);
      else if (j % 4 === 1) dark += seg(x, y, (r() - .5) * .34, len * .64);
      else slub += seg(x, y, len * .39, -.13);
    }
    let out = '<linearGradient id="' + id + 'ground" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#f1e1be" stop-opacity=".51"/><stop offset=".49" stop-color="#ead9b4" stop-opacity=".19"/><stop offset="1" stop-color="#b69b73" stop-opacity=".1"/></linearGradient>' + '<pattern id="' + id + 'silk" width="147" height="98" patternUnits="userSpaceOnUse">' + line(pale, '#fff1d0', .69, .4) + line(dark, '#9a845d', .45, .26) + line(slub, '#ae956d', .63, .26) + '</pattern>';
    for (let j = 0; j < 8; j++) out += '<g id="' + id + 'far-tree-' + j + '">' + distantTree(j) + '</g>';
    for (let j = 0; j < 3; j++) out += '<g id="' + id + 'far-field-' + j + '">' + field(j + 15) + '</g>';
    return out;
  }
  window.Land = { tree, field, rocks, reeds, terrain, far, nearBank, farBank, hasRiver, defs };
})();
