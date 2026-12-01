(function () {
  'use strict';

  const ink = '#514833', dark = '#39392b', silk = '#e3cfa5';
  const cedar = '#897252', reed = '#b7a47e', red = '#925e49';
  const roofs = ['#85836b', '#848474', '#929079', '#838477'];
  const walls = ['#ccba96', '#d7c5a3', '#c7b899', '#cfbc9c'];
  const cloths = ['#b6ae90', '#ba9778', '#a2a594', '#c7b898'];

  function random(seed) {
    let h = 2166136261;
    const s = String(seed);
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return function () {
      h = (h + 0x6d2b79f5) | 0;
      let a = Math.imul(h ^ (h >>> 15), 1 | h);
      a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a;
      return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, values) => values[Math.floor(r() * values.length)];
  const n = v => String(Math.round(v * 100) / 100);
  const xy = p => n(p[0]) + ' ' + n(p[1]);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const move = (a, x, y) => [a[0] + x, a[1] + y];
  const line = pts => 'M' + pts.map(xy).join('L');
  const seg = (a, b) => line([a, b]);
  const samples = (count, fn) => Array.from({ length: count + 1 }, (_, i) => fn(i / count));
  const path = (d, fill, stroke, w) => d ? '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + n(w) + '"/>' : '';
  const pen = (d, color = ink, w = 0.65) => path(d, 'none', color, w);
  const face = (pts, fill, color = ink, w = 0.85) => path(line(pts) + 'Z', fill, color, w);
  const group = s => '<g stroke-linecap="round" stroke-linejoin="round">' + s + '</g>';
  const project = (x, y) => (u, v, h) => [x + u + 0.80 * v, y + 0.105 * u - 0.52 * v - h];

  function timber(a, b, w, color = cedar, edge = ink) {
    const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy) || 1;
    const x = -0.5 * w * dy / length, y = 0.5 * w * dx / length;
    return face([move(a, x, y), move(b, x, y), move(b, -x, -y), move(a, -x, -y)], color, edge, 0.65);
  }

  function bracket(p, u, v, h, k) {
    const outline = [[-5,4],[-5,2],[-3,2],[-2.5,0],[-1,0],[-1,-2],[1,-2],[1,0],[2.5,0],[3,2],[5,2],[5,4]];
    return line(outline.map(a => p(u + a[0] * k, v, h + a[1] * k))) + 'Z';
  }

  // Strokes for the tea, wine and cloth trade marks; no font dependency.
  const marks = [
    'M1 2L9 2M3 1L3.3 3.5M6.9 1L6.6 3.4M2 6L5 3.6L8.4 5.7M2.3 7L7.6 7M5 5.8L4.9 10M3.4 8L1.9 9.4M6.4 8L8.2 9.3',
    'M1 2L2.2 3M.8 4.7L2 5.4M1 9L2.5 6.9M3.4 2L9 2M5 2.4L5 4M7 2.5L7 4M3.8 4L8.6 4L8.4 9.5L3.8 9.5ZM5.2 4.3L5 6L4.3 6.7M6.8 4.3L6.8 6L8 6M4.3 7.9L8 7.9',
    'M1 3L9 3M5 1L4.1 3.3L2.7 5.1L1.2 6M3.2 8.8L3.2 5.8L8.4 5.8L8.2 8.8L7 8.5M5.7 4.5L5.6 10'
  ];
  function mark(x, y, k, i, color = ink) {
    return '<g transform="translate(' + xy([x, y]) + ') scale(' + n(k) + ')">' + pen(marks[i], color, 0.83) + '</g>';
  }

  function roof(r, p, width, v0, depth, plate, rise, hip, lift, thatch = false) {
    const c = thatch ? '#ab9972' : pick(r, roofs);
    function sheet(u, t, rear = false) {
      const v = v0 + depth * (rear ? 1 - t / 2 : t / 2);
      const z = plate + rise * (0.50 * t + 0.50 * t * t) + lift * Math.pow(Math.abs(u), 4) * (1 - t) * (1 - t);
      return p(u * (width / 2 - hip * t), v, z);
    }
    const edge = (t, back) => samples(16, s => sheet(s * 2 - 1, t, back));
    const slope = (u, back) => samples(7, t => sheet(u, t, back));
    let out = face(edge(0, true).concat(slope(1, true).slice(1), [sheet(-1, 1)], slope(-1, true).reverse().slice(1)), c);
    out += face(slope(1, true).concat(slope(1, false).reverse().slice(1)), thatch ? '#98886b' : '#767869');
    let hips = '';
    for (let i = 1; i < Math.ceil(depth / 3.5); i++) {
      const a = mix(sheet(1, 0), sheet(1, 0, true), i / Math.ceil(depth / 3.5));
      hips += seg(a, mix(a, sheet(1, 1), 0.76 + 0.18 * r()));
    }
    out += pen(hips, ink, 0.52);
    out += face(edge(0, false).concat(slope(1, false).slice(1), [sheet(-1, 1)], slope(-1, false).reverse().slice(1)), c);
    let seams = '', glints = '', courses = '', noses = '';
    const count = Math.ceil(width / (thatch ? 1.7 : 3.45));
    for (let i = 0; i < count; i++) {
      const u = -1 + 2 * (i + 0.35 + 0.25 * r()) / count;
      const end = thatch ? 0.25 + 0.75 * r() : 0.96;
      const foot = sheet(u, 0);
      seams += line([move(foot, 0, thatch ? r() * 2 : 0), ...samples(4, j => sheet(u, end * j)).slice(1)]);
      if (i % 2 === 0) glints += seg(move(sheet(u, 0.08), 0.7, 0), move(sheet(u, 0.35 + r() * 0.4), 0.65, 0));
      if (!thatch) {
        noses += 'M' + xy(move(foot, -0.85, 0)) + 'q0.7 1.9 1.7 0.25';
        const rows = Math.max(3, Math.round(rise / 4.3));
        for (let j = 1; j < rows; j++) {
          if (r() < 0.23) continue;
          const t = (j + (i % 2) * 0.22) / rows;
          courses += seg(sheet(u + 0.12 / count, t), sheet(Math.min(1, u + 1.6 / count), t + 0.01));
        }
      }
    }
    const front = edge(0, false);
    out += face(front.concat(front.map(a => move(a, -0.15, 2.3)).reverse()), thatch ? '#9c8865' : '#686958', ink, 0.65);
    out += pen(seams, thatch ? '#796c50' : '#616353', 0.6) + pen(glints, thatch ? '#c6b68d' : '#aea994', 0.56);
    out += pen(courses, '#6d6e5c', 0.45) + pen(noses, '#b8ad8e', 0.53);
    let ridge = seg(sheet(-1, 1), sheet(1, 1));
    for (const sign of [-1, 1]) {
      const tip = sheet(sign, 1), corner = sheet(sign, 0);
      ridge += 'M' + xy(tip) + 'q' + xy([sign * 3, 0]) + ' ' + xy([sign * 4.3, -3]);
      if (!thatch) ridge += 'M' + xy(corner) + 'q' + xy([sign * 2.2, 0]) + ' ' + xy([sign * 3.3, -2.7]);
    }
    return out + pen(ridge, dark, thatch ? 1.5 : 2.3) + pen(seg(move(sheet(-1, 1), 0, -0.6), move(sheet(1, 1), 0, -0.6)), '#c0b69b', 0.65);
  }

  function lattice(r, p, left, right, low, high, v, style) {
    const q = (u, h) => p(u, v, h);
    const cols = Math.max(2, Math.round((right - left) / (style ? 5.5 : 4)));
    let fret = '';
    for (let i = 1; i < cols; i++) {
      const u = left + (right - left) * i / cols;
      fret += seg(q(u, low), q(u, high));
    }
    if (style) {
      for (let i = 0; i < cols; i++) {
        const a = left + (right - left) * i / cols, b = left + (right - left) * (i + 1) / cols, m = (a + b) / 2;
        fret += line([q(a, (low + high) / 2), q(m, high - 1), q(b, (low + high) / 2), q(m, low + 1), q(a, (low + high) / 2)]);
      }
    } else {
      for (let i = 1; i < 4; i++) fret += seg(q(left, low + (high - low) * i / 4), q(right, low + (high - low) * i / 4));
    }
    return face([q(left, low), q(right, low), q(right, high), q(left, high)], pick(r, ['#a79c80', '#b8ac89', '#998f75'])) + pen(fret, '#655e47', 0.62);
  }

  function wares(r, x, y, k) {
    let pots = '', rims = '', weave = '';
    for (let i = 0; i < 4; i++) {
      const a = i * 5 + 0.65 * r(), b = 0.32 * i, h = 2.8 + r() * 2.2;
      if (i % 2) {
        pots += 'M' + xy([a, b - h]) + 'q2.5 -0.8 4.6 0q-0.4 3.8 -2.3 4q-1.8 -0.2 -2.3 -4Z';
        rims += 'M' + xy([a, b - h + 0.7]) + 'q2 0.7 4.6 -0.1';
      } else {
        pots += 'M' + xy([a + 1, b - h]) + 'h2v1q2.6 1 1.4 ' + n(h - 1.3) + 'q-2 1 -4 0q-1.1 -2 0.6 -3Z';
      }
    }
    for (let i = 0; i < 5; i++) weave += 'M' + xy([22 + i * 1.6, -2.4]) + 'l1.2 3.2';
    return '<g transform="translate(' + xy([x, y]) + ') scale(' + n(k) + ')">' + path(pots, '#beb59b', ink, 0.7) + pen(rims, ink, 0.44) + path('M21 -3Q25 -5 30 -2L28 1Q25 2 22 0Z', reed, ink, 0.7) + pen(weave, ink, 0.4) + '</g>';
  }

  function canopy(r, a, b, c, d) {
    const color = pick(r, cloths), sag = 1.6;
    function rim(t) { return move(mix(a, b, t), 0, sag * Math.sin(t * Math.PI)); }
    let out = face(samples(12, rim).concat([c, d]), color);
    let hem = '', seams = '';
    for (let i = 0; i < 9; i++) {
      const f = rim(i / 9), g = rim((i + 1) / 9);
      hem += line([f, g, move(g, -0.2, 2.2)]) + 'Q' + xy(move(mix(f, g, 0.46), 0.1, 4.1 + r())) + ' ' + xy(move(f, 0, 2)) + 'Z';
      if (i % 2) seams += seg(move(f, 0.7, -0.4), mix(d, c, i / 9));
    }
    return out + pen(seams, '#8d846e', 0.52) + path(hem, color, ink, 0.55);
  }

  function stall(seed) {
    const r = random(seed), p = project(-6, -2.5), w = 24 + 2 * r(), h = 32 + 2 * r();
    let out = timber(p(-w, 12, 0), p(-w, 12, h + 4), 1.9) + timber(p(w, 12, 0), p(w, 12, h + 4), 1.9);
    out += face([p(-w, 0, 13), p(w, 0, 13), p(w, 10, 13), p(-w, 10, 13)], '#c6af87');
    out += face([p(-w, 0, 5), p(w, 0, 5), p(w, 0, 13), p(-w, 0, 13)], '#ad9573');
    let slats = '';
    for (let u = -w + 2; u < w; u += 2.8) slats += seg(p(u, 0, 6), p(u, 0, 12));
    out += pen(slats, '#7c7057', 0.5);
    const a = p(-w + 3, 1, 14), b = p(6, 2, 14);
    out += wares(r, a[0], a[1], 0.85) + wares(r, b[0], b[1], 0.55);
    for (const u of [-w, w]) out += timber(p(u, -1, 0), p(u, -1, h), 1.8);
    out += canopy(r, p(-w - 3, -4, h), p(w + 3, -4, h - 1), p(w + 3, 16, h + 5), p(-w - 3, 16, h + 6));
    return group(out);
  }

  function house(seed, kind) {
    const r = random(seed);
    const inn = kind === 'inn', shop = kind === 'shop', hut = kind === 'hut', hall = kind === 'hall', yard = kind === 'yard';
    const w = (hut ? 80 : yard ? 83 : 98) + r() * 5, d = (hut ? 22 : 26) + 2 * r();
    const h = (inn ? 47 : hall ? 40 : hut ? 26 : 34) + 2 * r();
    const p = project(yard ? -15 : -10, yard ? -13 : -5.5), half = w / 2, z = hall ? 5 : 2;
    const l = -half, e = half, wall = pick(r, walls);
    let out = face([p(l - 2, -2, 0), p(e + 2, -2, 0), p(e + 2, d, 0), p(e + 2, d, z), p(e + 2, -2, z), p(l - 2, -2, z)], '#aba086');
    out += face([p(e, 0, z), p(e, d, z), p(e, d, h), p(e, 0, h)], '#b6aa8c');
    out += face([p(l, 0, z), p(e, 0, z), p(e, 0, h), p(l, 0, h)], wall);
    let grain = '', pegs = '', blocks = '';
    for (let i = 0; i < 18; i++) {
      const v = 1 + r() * (d - 4), y = z + r() * (h - z - 2);
      grain += seg(p(e, v, y), p(e, v + 1 + r() * 2, y + 0.2));
    }
    const bays = hut ? 3 : hall || inn ? 5 : 4;
    const bay = w / bays;
    for (let i = 0; i < bays; i++) {
      const a = l + i * bay + 2, b = a + bay - 4;
      const door = shop ? i === 1 || i === 2 : i === Math.floor(bays / 2);
      const top = inn ? 24 : h - 6, mid = z + 0.48 * (top - z);
      if (door) {
        out += face([p(a, 0, z), p(b, 0, z), p(b, 0, top), p(a, 0, top)], '#635d49');
        const u = a + (b - a) * 0.58;
        if (!shop) {
          out += face([p(a, 0, z), p(u, 2, z), p(u, 2, top), p(a, 0, top)], '#a18a67');
          for (let x = a + 2; x < u; x += 2.7) grain += seg(p(x, 1, z + 1), p(x, 1, top - 1));
        } else {
          const v = p(a + 1, -1, mid - 1);
          out += wares(r, v[0], v[1], 0.54) + timber(p(a, -1, mid - 2), p(b, -1, mid - 2), 2.1);
        }
      } else if (!hut || i === 0) {
        out += lattice(r, p, a, b, mid - 1, top, 0, hall || (shop && i % 2));
        out += timber(p(a - 1, -1, mid - 1.6), p(b + 1, -1, mid - 1.6), 1.3);
        if (hall || inn) grain += line([p(a + 1, 0, z + 2), p(b - 1, 0, z + 2), p(b - 1, 0, mid - 4), p(a + 1, 0, mid - 4), p(a + 1, 0, z + 2)]);
      }
      if (inn) out += lattice(r, p, a, b, 31, h - 5, 0, i % 2);
    }
    for (let i = 0; i <= bays; i++) {
      const u = l + i * bay;
      out += timber(p(u, -0.7, z), p(u, -0.7, h), hut ? 1.6 : 2.5, hall ? '#8b6954' : cedar);
      pegs += seg(p(u - 0.7, -1, h - 5), p(u + 0.8, -1, h - 5));
      if (hall || inn) blocks += bracket(p, u, -1, h - 2.6, 0.88);
    }
    out += timber(p(e, d, z), p(e, d, h), 2) + timber(p(l - 1, 0, h - 3.8), p(e + 1, 0, h - 3.8), 2.6);
    out += pen(grain, '#82755a', 0.52) + path(blocks, '#998164', ink, 0.7) + pen(pegs, dark, 0.8);
    if (inn) out += timber(p(l - 1, -1, 27), p(e + 1, -1, 27), 2.8);
    if (shop || inn) {
      const end = shop ? e - 9 : l + 2.4 * bay, start = l + 4, hh = inn ? 23 : h - 4;
      for (const u of [start, end]) out += timber(p(u, -9, 0), p(u, -9, hh - 4), 1.25);
      out += canopy(r, p(start - 1, -10, hh - 4), p(end + 1, -10, hh - 4), p(end, 0, hh), p(start, 0, hh));
      const a = p(e - 3, -2, inn ? 31 : h - 5);
      out += pen('M' + xy(a) + 'l10 1m-2 -0.2v3', ink, 1.2);
      out += face([move(a, 3, 3), move(a, 11, 3.7), move(a, 10.5, 17), move(a, 3.2, 16.4)], inn ? '#ab7859' : silk);
      out += mark(a[0] + 3.5, a[1] + 5.1, 0.70, inn ? 1 : (r() < 0.5 ? 0 : 2));
    }
    out += roof(r, p, w + (hall ? 17 : 13), -5.5, d + 11, h, (hut ? 16 : hall ? 21 : 17) + r() * 2, hut ? 3 : 8.5, hut ? 2 : hall ? 5.5 : 3.5, hut);
    if (yard) {
      const a = -49, b = 54, gap = [1, 16], v = -17, top = 15;
      out += face([p(b, v, 0), p(b, 19, 0), p(b, 19, top), p(b, v, top)], '#b5aa8f');
      for (const span of [[a, gap[0]], [gap[1], b]]) {
        const [s, f] = span;
        out += face([p(s, v, 0), p(f, v, 0), p(f, v, top), p(s, v, top)], '#cbbb99');
        out += timber(p(s - 1, v, top), p(f + 1, v, top), 2.3, '#84836f');
      }
      out += timber(p(b, v, top), p(b, 19, top), 2.3, '#84836f');
      for (const u of gap) out += timber(p(u, v, 0), p(u, v, 20), 2.7);
      out += face([p(-2, v - 2, 19), p(19, v - 2, 19), p(17, v + 3, 23), p(0, v + 3, 23)], '#888771');
    }
    return group(out);
  }

  // t walks from the left landing to the right, s across the deck from far to near.
  function deck(t, s, z = 0) {
    const a = Math.abs(2 * t - 1);
    return [-210 + 420 * t + 24 * (s - 0.5), -132 + (t < 0.5 ? 22 : 127) * a * a * (2 - a) + 31 * (s - 0.5) - z];
  }

  function pennant(r, a, h, dir) {
    const top = move(a, 1.5, -h), tip = move(top, dir * 19, -1);
    let out = timber(a, top, 1.7, '#a08d68');
    out += pen(seg(move(top, -dir * 2, 3), tip), ink, 1.1);
    const flag = 'M' + xy(move(top, dir * 2.4, 3)) + 'Q' + xy(move(top, dir * 9, 1.4)) + ' ' + xy(tip) + 'q' + xy([-dir, 10]) + ' ' + xy([-dir * 4, 16]) + 'l' + xy([-dir * 3.2, -2]) + 'l' + xy([-dir * 2.2, 3.5]) + 'q' + xy([-dir * 2, -3]) + ' ' + xy([-dir * 6.7, -2]) + 'Z';
    out += path(flag, pick(r, ['#ad8064', '#beb291', '#b29c79']), ink, 0.75);
    out += pen(seg(move(top, dir * 3.5, 5), move(tip, -dir, 2.2)) + seg(move(top, dir * 3, 17.8), move(top, dir * 9, 16.8)), '#e1c69c', 0.85);
    const k = move(top, dir > 0 ? 4.6 : -13.9, 5);
    return out + mark(k[0], k[1], 0.77, r() < 0.5 ? 0 : 1);
  }

  function rail(side) {
    const front = side > .5, stations = 17;
    let posts = '', caps = '', facets = '', upper = '', middle = '', foot = '', dowels = '';
    for (let i = 0; i <= stations; i++) {
      const t = i / stations, a = deck(t, side), tall = i % 3 === 0 || i === stations;
      const b = deck(t, side, tall ? 15 : 12.9), tip = tall ? 1.8 : .8;
      posts += line([move(a,-1.1,.25), move(a,1.1,.3), move(b,.95,0), move(b,.15,-tip), move(b,-1,0)]) + 'Z';
      facets += seg(move(b,-.45,.7),move(a,-.4,-.9));
      caps += seg(move(b,-1.35,.85),move(b,1.22,.9));
      if (i === stations) break;
      const u = (i + 1) / stations, m = (t+u)/2;
      upper += line(samples(3,k => deck(t+(u-t)*k,side,10.5)));
      middle += seg(deck(t,side,5.1),deck(u,side,5.1));
      foot += seg(deck(t,side,.9),deck(u,side,.9));
      dowels += seg(deck(m,side,1.1),deck(m,side,5.1));
    }
    return pen(foot,front ? '#68523c' : '#8b8269',1.3) + pen(dowels,front ? '#916e53' : '#938369',1.12) + pen(middle,front ? '#885e48' : '#97856b',1.35) + pen(upper,front ? '#584a37' : '#786f59',2.55) + pen(upper,front ? '#b38a63' : '#b9a786',1.15) + path(posts,front ? '#92684e' : '#aa9472',front ? ink : '#796f57',.63) + pen(facets,'#c9ae83',.46) + pen(caps,'#69543e',.62);
  }

  // 拱肋由分段直木咬合，不用面填充拱洞；横木在相邻长木交叠处穿出。
  const ribDrop = t => 16.5 + 22 * (1 - Math.sin(Math.PI*t)) ** 1.3;
  const crossAt = [.052,.19,.345,.5,.655,.81,.948];
  function archRibs(side, rear) {
    const p = (t,h) => deck(t,side,-h);
    const low = t => p(t,ribDrop(t)), high = t => p(t,4.6);
    const hues = rear ? ['#776e54','#88785b','#79765e'] : ['#a98156','#b5986c','#a58b66'];
    let out = '', glints = '', grain = '', pegs = '';
    function log(a,b,w,hue) {
      out += timber(a,b,w,hue,rear ? '#645f4c' : '#524834');
      if (!rear) {
        const u=mix(a,b,.09), v=mix(a,b,.89);
        glints += seg(move(u,0,-w*.25),move(v,0,-w*.25));
        grain += seg(move(mix(a,b,.27),0,w*.23),move(mix(a,b,.51),0,w*.21));
      }
    }
    for (let i=0;i<crossAt.length-1;i++) {
      const a=crossAt[i],b=crossAt[i+1];
      log(low(a),low(b),rear ? 3.8 : 5.3,hues[i%3]);
    }
    for (const sign of [-1,1]) {
      const t = a => sign<0 ? a : 1-a;
      for (const [i,j] of [[.007,.162],[.13,.301],[.274,.449],[.418,.557]]) {
        log(high(t(i)),low(t(j)),rear ? 2.8 : 4.1,hues[2]);
      }
      for (const [i,j] of [[.004,.206],[.17,.369],[.327,.527]]) {
        log(low(t(i)),high(t(j)),rear ? 3.5 : 5.15,hues[0]);
        if (!rear) {
          const v=mix(low(t(i)),high(t(j)),.83);
          pegs += 'M'+xy(v)+'l.5 -.16';
        }
      }
    }
    return out + pen(glints,'#d7b88a',.64) + pen(grain,'#81684b',.49) + pen(pegs,dark,1.22);
  }

  function bridgeSeat(t) {
    const dir=t===0 ? 1 : -1, a=deck(t,.02,-34), b=deck(t,1.02,-34);
    const pts=(v,x,y)=>move(v,dir*x,y);
    let out=face([pts(a,-8,1),pts(a,10,-1.1),pts(b,11,-1),pts(b,-9,3)],'#b7a688');
    out+=face([pts(b,-9,3),pts(b,11,-1),pts(b,13,9),pts(b,8,14),pts(b,-12,16)],'#b6a68a');
    out+=face([pts(a,10,-1),pts(b,11,-1),pts(b,13,9),pts(a,13,10)],'#928b71');
    return out+pen(line([pts(b,-10,8),pts(b,1,6),pts(b,3,9),pts(b,12,6)])+seg(pts(b,-2,7),pts(b,-3,14)),'#82785f',.7);
  }

  function beamEnds() {
    let ends='',wood='',bands='',twist='',ties='';
    for (const t of crossAt) {
      const p=deck(t,1.02,-ribDrop(t)), a=deck(t-.013,.986,-ribDrop(t)-.1), b=deck(t+.013,.986,-ribDrop(t)-.1);
      const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy), ux=dx/l,uy=dy/l;
      const knot=(along,across)=>[p[0]+ux*along-uy*across,p[1]+uy*along+ux*across];
      ends+=line([move(p,-2.65,-1.65),move(p,.45,-2.45),move(p,2.8,-.65),move(p,2.05,1.86),move(p,-.84,2.5),move(p,-2.6,1)])+'Z';
      wood+='M'+xy(move(p,-1.65,-.35))+'q2 -1.6 3.45 .3m-2.4 .65q1 -.65 1.8 0';
      for(const x of [-5.8,-4.4,-3]) {
        const op=seg(knot(x-.9,1.5),knot(x+.7,-4.2));bands+=op;twist+=seg(knot(x-.55,.63),knot(x+.38,-2.45));
      }
      ties+='M'+xy(knot(-4.4,1.6))+'q-2 3 -3.5 1.4q-.5 -1.9 2.3 -1.1l-1.6 3.75';
    }
    return pen(bands,'#63533a',1.7)+pen(twist,'#d8bd85',.88)+pen(ties,'#796342',.61)+path(ends,'#b6a078',ink,.69)+pen(wood,'#816847',.48);
  }

  function bridgeBooth(r, t, width) {
    const a = t - width / 840, b = t + width / 840;
    const f = 0.31, back = 0.015;
    let out = '';
    for (const u of [a, b]) out += timber(deck(u, back), deck(u, back, 23), 1.12);
    out += face([deck(a, f, 5), deck(b, f, 5), deck(b, f, 9), deck(a, f, 9)], '#ad9471');
    out += face([deck(a, f, 9), deck(b, f, 9), deck(b, back, 9), deck(a, back, 9)], '#c3b18d');
    const dish = deck(a + 0.009, f - 0.05, 9.6);
    out += wares(r, dish[0], dish[1], 0.63);
    for (const u of [a, b]) out += timber(deck(u, f), deck(u, f, 19.5), 1.15);
    return out + canopy(r, deck(a - 0.005, f + 0.04, 20), deck(b + 0.005, f + 0.04, 19.6), deck(b + 0.005, back - 0.04, 23.5), deck(a - 0.005, back - 0.04, 23));
  }

  function bridge(seed) {
    const r = random(seed);
    let out = bridgeSeat(0) + bridgeSeat(1) + archRibs(.035,true);
    for (const t of crossAt) {
      const z=-ribDrop(t);
      out+=timber(deck(t,-.035,z),deck(t,1.02,z),4.85,'#8d7b5c');
      out+=pen(seg(deck(t,.02,z+.9),deck(t,.92,z+.9)),'#b9a27a',.64);
    }
    out+=archRibs(.96,false)+beamEnds();
    const near = samples(56, t => deck(t, 1)), far = samples(56, t => deck(t, 0));
    out += face(near.concat(samples(56, t => deck(1 - t, 1, -4.6))), '#a18c68');
    out += face(far.concat(near.slice().reverse()), '#c6b18a');
    let joints = '', checks = '', sparks = '', ends = '';
    const count = 77;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.25 * r()) / count, bend = (r() - 0.5) * 0.0032;
      joints += line([deck(t, 0.005), deck(t + bend, 0.43), deck(t + bend * 0.3, 0.995)]);
      const a = r() * 0.65, u = t + 0.004 + r() * 0.002;
      checks += seg(deck(u, a), deck(u + 0.0008, a + 0.10 + r() * 0.12));
      if (i % 3 === 0) sparks += seg(deck(t + 0.0025, 0.51), deck(t + 0.002, 0.83 + 0.14 * r()));
      ends += seg(deck(t, 1, -0.45), deck(t + 0.0006, 1, -3.6));
    }
    out += pen(joints, '#82745a', 0.58) + pen(checks, '#9f8d6c', 0.47) + pen(sparks, '#e0cba2', 0.62) + pen(ends, '#79694f', 0.62);
    out += rail(0.025) + pennant(r, deck(0.022, 0), 42, -1) + pennant(r, deck(0.973, 0.03), 38, 1);
    out += bridgeBooth(r, 0.19 + r() * 0.06, 30 + 3 * r());
    if (r() < 0.72) out += bridgeBooth(r, 0.76 + 0.04 * r(), 23 + r() * 4);
    return group(out + rail(0.98));
  }

  function gate(seed) {
    const r = random(seed), p = project(-33, -18), span = 168, depth = 89, level = 110;
    const center = -2, radius = 31, spring = 38, outer = 38;
    const arc = (theta, rad, v = 0) => p(center + rad * Math.cos(theta), v, spring + rad * Math.sin(theta));
    const arch = (rad, v = 0) => samples(26, t => arc((1 - t) * Math.PI, rad, v));
    const lf = center - radius, rt = center + radius;
    let out = face([p(span, 0, 0), p(span, depth, 0), p(span - 5, depth - 3, level), p(span - 5, 0, level)], '#a29e87');
    const aperture = [p(lf, 0, 0), ...arch(radius), p(rt, 0, 0)];
    out += face(aperture, '#66634f');
    out += face([p(lf, 0, 0), p(lf, 17, 0), p(lf, 17, spring), arc(Math.PI, radius)], '#8c8972');
    const vault = samples(13, t => arc(Math.PI * (1 - 0.5 * t), radius));
    out += face(vault.concat(vault.map(q => move(q, 13.6, -8.84)).reverse()), '#7d7b64');
    let lining = '';
    for (let h = 6; h < spring; h += 6) lining += seg(p(lf, 0, h), p(lf, 17, h));
    for (let i = 1; i < 7; i++) lining += seg(arc(Math.PI - i * Math.PI / 14, radius), arc(Math.PI - i * Math.PI / 14, radius, 17));
    out += pen(lining, '#5e604e', 0.63);
    out += face([p(-span, 0, 0), ...aperture, p(span, 0, 0), p(span - 5, 0, level), p(-span + 5, 0, level)], '#b9b198');
    let mortar = '', sideMortar = '', weather = '', edgeLight = '';
    for (let row = 0; row < 19; row++) {
      const h = 2.5 + row * 5.6, h2 = h + 5.6, bound = span - 5 * h2 / level - 1;
      const gap = h <= spring ? outer + 1 : h < spring + outer ? Math.sqrt(outer * outer - (h - spring) ** 2) + 1 : 0;
      const intervals = gap ? [[-bound, center - gap], [center + gap, bound]] : [[-bound, bound]];
      for (const [left, right] of intervals) {
        let u = left;
        while (u < right - 1) {
          const next = Math.min(right, u + 17 + r() * 12);
          if (r() < 0.83) mortar += seg(p(u + r(), 0, h), p(next, 0, h + (r() - 0.5) * 0.52));
          if (next < right - 1 && r() < 0.88) mortar += seg(p(next, 0, h), p(next + r() * 0.6, 0, h2 - 0.25));
          if (r() < 0.29) edgeLight += seg(p(u + 1, 0, h - 0.7), p(Math.min(next, u + 9), 0, h - 0.7));
          if (next - u > 5 && r() < 0.42) weather += line([p(u + 2, 0, h + 1.4), p(u + 3.2, 0, h + 2.5), p(u + 4.2, 0, h + 2.4)]);
          u = next;
        }
      }
      const x = span - 5 * h / level, d = depth - 3 * h / level;
      sideMortar += seg(p(x, 0.5, h), p(x, d, h));
      for (let v = 5 + (row % 2) * 8; v < d - 2; v += 15 + r() * 7) sideMortar += seg(p(x, v, h), p(x - 0.26, v, h2));
    }
    out += pen(mortar, '#938d78', 0.68) + pen(sideMortar, '#807f6b', 0.63) + pen(edgeLight, '#d2c6a8', 0.62) + pen(weather, '#9d947a', 0.59);
    const ring = arch(outer).concat(arch(radius).reverse());
    out += face(ring, '#c6b99b');
    let voussoirs = '';
    for (let i = 0; i <= 17; i++) voussoirs += seg(arc(Math.PI * i / 17, radius), arc(Math.PI * i / 17, outer));
    for (const sign of [-1, 1]) {
      const a = center + sign * radius, b = center + sign * outer;
      out += face([p(a, 0, 0), p(b, 0, 0), p(b, 0, spring), p(a, 0, spring)], '#c2b59a');
      for (let h = 6; h < spring; h += 6.4) voussoirs += seg(p(a, 0, h), p(b, 0, h));
    }
    out += pen(voussoirs, '#827964', 0.87);
    out += face([p(-164, -1, level), p(164, -1, level), p(164, depth - 2, level), p(-164, depth - 2, level)], '#beb39a');
    out += timber(p(-165, -1, level - 1), p(164, -1, level - 1), 3.8, '#a59b80') + timber(p(164, -1, level - 1), p(164, depth - 2, level - 1), 3.8, '#96917c');
    function parapet(u0, v0, u1, v1, count, color) {
      const at = (t, z) => p(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t, level + z);
      const pts = [at(0, 0), at(0, 5)];
      let caps = '', cracks = '';
      for (let i = 0; i < count; i++) {
        const a = (i + 0.12) / count, b = (i + 0.73) / count;
        pts.push(at(a, 5), at(a, 10), at(b, 10), at(b, 5));
        caps += seg(at(a, 9.1), at(b, 9.1));
        cracks += seg(at((a + b) / 2, 1.7), at((a + b) / 2, 4.8));
      }
      return face(pts.concat([at(1, 5), at(1, 0)]), color) + pen(caps + cracks, '#8b836d', 0.55);
    }
    out += parapet(-163, depth - 3, 163, depth - 3, 20, '#b0ab91') + parapet(163, depth - 3, 163, 0, 6, '#a8a48b');
    const q = (u, v, h) => p(u, 21 + v, h);
    out += face([q(-102, 0, level), q(102, 0, level), q(102, 0, 184), q(-102, 0, 184)], '#c5b698');
    out += face([q(102, 0, level), q(102, 45, level), q(102, 45, 184), q(102, 0, 184)], '#aa9e83');
    let fret = '', braces = '', feet = '';
    for (let i = 0; i <= 7; i++) {
      const u = -101 + i * 202 / 7;
      out += timber(q(u, 0, level + 1), q(u, 0, 184), 4.1, '#987960');
      feet += seg(q(u - 2.9, 0, level + 2), q(u + 2.9, 0, level + 2));
      if (i === 7) break;
      const a = u + 2.5, b = u + 202 / 7 - 2.5;
      if (i === 3) {
        out += face([q(a, 0, level + 1), q(b, 0, level + 1), q(b, 0, 143), q(a, 0, 143)], '#726a54');
        fret += seg(q((a + b) / 2, 0, level + 2), q((a + b) / 2, 0, 142));
      } else out += lattice(r, q, a, b, level + 10, 143, 0, i % 2);
      out += lattice(r, q, a, b, 163, 182, 0, i % 2 === 0);
    }
    for (const v of [14, 29, 44]) {
      out += timber(q(102, v, level), q(102, v, 184), 3.4);
      fret += seg(q(102, v - 11, 128), q(102, v - 3, 128)) + seg(q(102, v - 8, 118), q(102, v - 8, 141));
    }
    out += pen(fret, ink, 0.8) + pen(feet, '#706753', 2.6);
    out += roof(r, q, 233, -8, 61, 147, 10.5, 10, 5.3);
    out += timber(q(-106, -0.6, 184), q(106, -0.6, 184), 4.5, '#897057');
    for (let i = 0; i < 15; i++) braces += bracket(q, -100 + 200 * i / 14, -0.8, 186.3, i % 2 ? 0.94 : 1.35);
    out += path(braces, '#ab8b69', ink, 0.86);
    out += roof(r, q, 249, -11, 68, 190, 29, 17, 7.3);
    return group(out + parapet(-163, -1, 163, -1, 21, '#c2b69a'));
  }

  window.Arch = { house, bridge, gate, stall };
})();
