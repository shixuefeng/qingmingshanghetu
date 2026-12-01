(function (global) {
  'use strict';

  const ink = '#494232', silk = '#dccdae', paper = '#e4d7bb', straw = '#c4ab79';
  const wood = '#ac8c64', timber = '#816b52', shade = '#777f74', blue = '#848f8c';
  const green = '#909780', rust = '#a27c65', skin = '#cfb493', hair = '#595449';
  const coats = [blue, green, '#a9a28b', '#b9ad90', '#94968b', '#ba987d', '#9a9f92'];
  const under = ['#787c70', '#918374', '#757f7b', '#9b937c'];

  function random(seed) {
    let s = 2166136261;
    for (const ch of String(seed == null ? 0 : seed)) s = Math.imul(s ^ ch.charCodeAt(0), 16777619);
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const path = (d, fill = 'none', w, attr = '') => `<path d="${d}" fill="${fill}"${w == null ? '' : ` stroke-width="${w}"`}${attr ? ' ' + attr : ''}/>`;
  const detail = (d, w = .43, color = ink) => path(d, 'none', w, `stroke="${color}"`);
  const group = (inner, attr = '') => `<g${attr ? ' ' + attr : ''}>${inner}</g>`;
  const at = (inner, tf) => group(inner, `transform="${tf}"`);
  const action = (inner, name) => group(inner, `class="fg-${name}"`);
  const ellipse = (x, y, a, b, fill, w = .6) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke-width="${w}"/>`;
  const root = (inner, cls, r, w) => group(inner, `class="fg-${cls}" style="--fg-delay:-${(.15 + r() * 8).toFixed(2)}s;--fg-beat:${(1.64 + r() * .58).toFixed(2)}s;--fg-sway:${(5.3 + r() * 2).toFixed(2)}s" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"`);

  // 同一张斜侧脸留出鼻尖的负形；不同头饰不靠放大头部辨认。
  function head(hat, beard, scarf) {
    const neck = path('M-.7-22.7 Q.1-20.7-.9-19.4 L1.5-18.2 3-19.8 Q1.8-20.8 2.7-22', skin, .54);
    const face = path('M-1.9-24.8 Q-1.5-26.6 1-26.2 3.2-26.2 3.3-24.4 L3.5-23.7 4.2-22.8 3.5-22.5 Q3.6-20.8 2.4-20.8 L1.1-21.1 Q.1-21.7-.4-22.5 C-1.7-21.8-2.3-23.2-1.9-24.8Z', skin, .53);
    const features = detail('M2-24.2q.55-.23 1.02-.02 M2.62-23.71l.16.03 M2.96-21.83l.54-.06 M-.94-23.36q.45-.48.78.29', .36);
    let cap = '';
    if (hat === 'reed') {
      cap = path('M-5.8-24.3 Q-3.5-25.5-1.2-27.9 L.2-28.6 Q2-26.8 5.5-25.2 Q1.8-23.7-5.8-24.3Z', straw, .61) + detail('M-4.9-24.6q5 .3 9.5-.7 M-1-27.1l-2 1.8 M.1-27.6l-.4 1.9 M.9-27.1l1.6 1.3 M-2.4-24.1l3 3.4 2.4-3.5', .36, timber);
    } else if (hat === 'scholar') {
      cap = path('M-2.8-24.5l-.7-2 .9-.8-.3-1.3q2.3-1.2 4.8.2l.6 3.2-1.1.6-3.1-.1-.3 1.7Z', hair, .55) + path('M-2.6-25.4q-1.4-.1-3.8-1.4l-.2.7q2.4 1.8 4.2 1.5 M-2.1-24.8q-1 1.3-2.3 2l.4.5q2.1-.9 2.9-2.2', '#706f62', .44) + detail('M-2.4-26.1q2 .4 4.7-.1', .38, '#b6ae92');
    } else if (hat === 'bun') {
      cap = path('M-2.3-23.1 Q-3.4-23.9-2.3-25.8 Q-3.9-27.5-2.3-28.5 Q-.4-29.8.4-27 Q2.8-27.3 3.4-25.2 Q1.2-25 .5-24 Q.1-23.6-.5-23.8 L-.8-22.2Z', hair, .52) + detail('M-2.4-26.6q1.1.6 2.8-.3 M-3.4-27.6l4 .6', .41, scarf);
    } else {
      cap = path('M-2.5-22.9q-.6-1.1.1-3-.7-1.7 1.1-2.3 1.4-.6 2.1 1.2 2.1.3 2.5 2.1l-4.3.8-.3 1.4Z', hair, .54) + path('M-2.8-25.1q2.9.2 5.9-1l.3.7q-2.5 1.3-5.1 1.2l-.8 2.6-.8.3.8-3Z', scarf, .43);
    }
    return neck + face + features + cap + (beard ? detail('M1.3-21.3q.5 1.3 1.3 2 .8-1.1.6-2.1 M2-21l.45.95', .45, hair) : '');
  }

  function foot(x, back, cloth, move, riding) {
    const leg = riding ? (back ? 'M-.9-10.8Q-1.6-8.7-4.1-7.9L-3-1.9l1.4-.3-.3-5q3.8-.8 4.6-3Z' : 'M-.8-11q3.2.5 5.6 3.1l-1.4 6.2-1.5-.2.6-5.1L-1-8.4Z') : (back ? 'M-.8-10.1 1-9.7Q.7-6-.3-5.1L-2.1-1.2l-1.5-.6 1.7-4.3Z' : 'M-.9-10.2l2.2.1.6 4.1L3-1.7l-1.5.5L-.4-5.7Z');
    const fx = riding ? (back ? -2.2 : 3) : (back ? -2.8 : 2.2);
    const shoe = at(path('M-.9-1.9q.6.5 1.45.2l1.25.52q.58-.02 1.03-.33.55.47.17.93Q1.9-.12.6-.1l-1.55-.07Z', hair, .48) + detail('M-.5-.57q1.6.24 3.1-.27', .28, silk), `translate(${fx} 0)`);
    const marks = riding ? '' : (back ? detail('M-1.8-4l1.57.55 M-2.3-3l1.4.45', .32, silk) : detail('M.4-4.1l1.52-.45 M.85-3.1l1.49-.44', .32, silk));
    const art = path(leg, cloth, .61) + marks + shoe;
    return at(move ? action(art, back ? 'step-b' : 'step-a') : art, `translate(${x} 0)`);
  }

  function basket(x, y, size, full) {
    const art = path('M-4.6-4.1Q-1.4-4.9 4.9-4.2L4.1-.8Q.6.6-3.9-.4Z', straw, .56) + ellipse(.13, -4.2, 4.72, 1.04, full ? '#aa9675' : '#948363', .44) + detail('M-4.1-3.1q4 .9 8.5-.1 M-3.9-1.9q4.2.9 8.1-.1 M-2.6-3.7l.5 3 M-.9-3.4l.2 3.2 M1.2-3.5l-.1 3.2 M3.1-3.7l-.4 3', .29, timber);
    return at(art, `translate(${x} ${y}) scale(${size})`);
  }

  function yoke() {
    const rig = detail('M-12.2-17.9-15-9.1 M-12.2-17.9-9.5-9 M11.9-17.3 9-7.6 M12-17.4 15-7.7', .4) + basket(-12.3, -6.15, .69, true) + basket(12, -4.72, .69, true) + path('M-14-17.5Q-1-21.2 13.8-17.1l-.05.59Q.2-19.85-14-16.97Z', wood, .49);
    return action(rig, 'yoke');
  }

  function person(seed, role = 'walker', face = 1) {
    const r = random(seed), coat = pick(r, coats), pants = pick(r, under), scarf = pick(r, [shade, rust, silk]);
    if (!['walker','porter','vendor','watcher','boatman','rider','scholar','woman'].includes(role)) role = 'walker';
    const lady = role === 'woman', long = lady || role === 'scholar', carry = role === 'porter', pole = role === 'boatman', ride = role === 'rider';
    const walk = role === 'walker' || carry || lady, lean = role === 'watcher' ? (r() < .5 ? 3 : 23) : carry ? 9 : pole ? 11 : ride ? 4 : 0;
    const hat = lady ? 'bun' : role === 'scholar' ? 'scholar' : pole || ((carry || role === 'vendor') && r() < .5) ? 'reed' : 'wrap';
    const robe = long ? (lady ? '#a29780' : pick(r, ['#b0b3a3','#bec0ae',silk])) : coat;
    const legs = foot(-.72, true, pants, walk, ride) + foot(.58, false, pants, walk, ride);
    const body = long ? path('M-1.5-19.9Q-3.6-19.7-3.6-17.4l.5 5.8Q-3.5-7.4-5.2-3.4q2.5 1.1 5 .7l1.5.55 4.2-1q-1.3-3.7-2.2-8.8l.2-5.2q-.1-1.6-2.4-2.8Z', robe, .65) + detail('M-1.6-10.3q-.45 3.8-1.8 6.3 M.1-9.3l-.15 5.9 M1.7-10.4q.25 3.7 1.8 6.8') : path('M-1.4-20q-2.5.1-3 2.5l.7 6q-.1 2.4-1.1 4.8 2.7 1.2 5.2.55l1.9.5 2.35-1.18Q3.4-9.1 3-12l.4-4.8q.15-2.1-2.3-3.4Z', robe, .66) + detail('M-2.6-10.8l-.8 3.1 M.6-10.6l1.05 3.4 M1.85-10.3l1 2.2');
    const collar = path('M-1.4-20.1.7-18.6l1.35-1.48.83.7L.8-16.8l-2.86-2.72Z', lady ? rust : silk, .42) + detail('M.9-16.9.2-13.3 M-2.6-17.2l.5 3.2', .34);
    const belt = path('M-3.25-12.9q3.15.7 6.45-.24l-.08 1.23q-3.42 1.02-6.33.14Z', lady ? rust : pants, .45) + detail('M1.4-11.6q-.1 2.1 1.2 3.2 M1.8-11.6l1.6 2.1', .37);
    const fingers = (x, y, angle = 0) => at(path('M-.6-.45.63-.5l.72.64 1.02.08q.45.2.13.53l-.94.13q-.9.3-1.64-.35Z', skin, .4), `translate(${x} ${y}) rotate(${angle})`);
    let near, far;
    if (pole) {
      far = '';
      near = action(path('M-8.2-32.9Q-3-24.9 12.8.6l-.48.28Q-1-20.7-8.7-32.6Z', wood, .41) + path('M1.1-18.7q1.5-.3 3.3 1.9l2 1.6-.86 1.4-3.3-1.8Z', pants, .55) + fingers(6,-14.4,-28) + path('M-2.8-18.2q1.5-1.45 2.7.35l1.2 3.3 1.95-2.2 1.35.95q-.8 2.7-3.1 4.1-2.4-1.1-4.1-5.1Z', coat, .61) + fingers(3.85,-16.5,-85) + detail('M-1.1-15.9l1.75 2.2 M2.65-16.15l1.4.95', .4), 'poling');
    } else if (carry) {
      far = path('M1.1-18.4q1.4-.35 2.7 2.5l2.5-.7.35 1.33-3.7 1.6-2.2-2.6Z', coat, .56) + fingers(6.2,-16,-85);
      near = path('M-3-18.3q1.2-1.25 2.3.35l1.5 3.6q1.85-1.5 2.6-4.05l1.45.5q-.58 4.3-3.85 6.12-2.9-1.55-4-6Z', coat, .64) + fingers(3.95,-18.55,-96) + detail('M-1.7-16.45l1.5 2.95 M3.15-17.35l1.15.44', .38);
    } else if (role === 'watcher' || ride || role === 'vendor') {
      const pointing = role === 'watcher' && lean > 10;
      far = path('M1.6-18.5q1.35-.1 2.15 1.6l.9 3.1 2.64 1.12-.55 1.2-3.49-1.04-2.2-3.3Z', coat, .55) + fingers(6.9,-12.22,12);
      near = path('M-3.3-18.2q1.1-1.1 2.25.1l1.9 4.55 3.6.86-.55 1.94q-3.6.05-5.15-1.38-1.5-1.9-2.15-6.07Z', coat, .63) + fingers(4.5,-11.7,pointing ? 21 : -12) + detail('M-1.7-16.5q.5 2.3 1.55 3.4 M3.55-12.8l-.45 1.68', .38);
      if (pointing) near += detail('M5.7-11l2.15 1.2', .47);
      if (role === 'vendor') near += path('M4.7-11.9l3.1-1.3 1.1.6-3.5 1.7Z', straw, .43);
    } else if (long) {
      far = '';
      near = path('M-3.15-18.32q1.3-1 2.4.65l1.8 3.14 3.65-.6.6 2.75q-3 .85-5.1.12-2.55-2.23-3.35-6.06Z', lady ? coat : robe, .62) + fingers(5.1,-14.3,-19) + detail('M-2-17.4q1.1 2.7 2.35 3.3 M3.75-14.95l.58 2.6', .37);
    } else {
      far = action(path('M1.6-18.5q1.5 0 1.9 2.8l2.1 3.4-1.22.91-2.94-3.15Z', coat, .56) + fingers(5.22,-11.95,52), 'arm-b');
      near = action(path('M-3.45-18.1q1.5-1.28 2.4.55l-.1 3.85-1.26 3.93-1.85-.47.7-4Z', coat, .65) + fingers(-3.18,-9.55,77) + detail('M-2.4-16.8l-.03 3.2 M-3.96-11.1l1.6.4', .38), 'arm-a');
    }
    const torso = far + body + collar + belt + head(hat, !lady && !pole && r() < .26, scarf) + (carry ? yoke() : '') + near;
    return root(at(legs + at(torso, `rotate(${lean} 0 -9)`), `scale(${Number(face) < 0 ? -1 : 1} 1)`), 'person fg-' + role, r, .62);
  }

  // 船的近舷最后落墨，盖住船工鞋底与货垛底部。
  function hull(sx, sy, wash) {
    const top = path('M-99-24Q-83-18-62-18.4L68-22.2Q88-23 101-31l-4.3 6.2Q76-15.7 64-15.2L-62-11.8Q-82-12.7-99-24Z', '#c2ad88', .85) + detail('M-90-21.3Q-77-17-63-16.6l129-4.1Q84-21.5 95-26.4 M-73-16.6l7.5 3.8 M-52-17.45l8.9 4.35 M-32-18l8.5 4.18 M-11-18.5l8.8 4 M12-19.3l9 3.8 M34-20.1l9.1 3.9 M56-20.8l8 3.8 M77-22l6 2.2', .51, timber);
    const side = path('M-99-24Q-80-13.2-62-12.8L63-16.3Q82-17.5 101-31 95-15.4 79-9.7 69.5-4.2 55-3.3L-51-1.3Q-66-1-76.7-6.6-89-12.3-99-24Z', wash, .89) + path('M-98.2-23.3Q-78-12.7-62-12.6l125-3.55Q83-18 99.9-29.5l-1.5 3.05Q80-15 63.5-14.1L-61-10.7q-20-1-35.8-10.7Z', timber, .53) + detail('M-88-16.5q15.5 9.15 29.6 9.25L60.5-10q16-.85 30.15-10.05 M-80.2-10.5q11.5 6.7 26.7 6.6L56.2-6.2q15.7-.9 26.2-7.13 M-60-10.2l1.35 2.8 M-39-7.5l1.2 3.4 M-19.7-11.7l1.1 3.46 M2.2-8.5l.95 3.2 M28-13.1l1.4 3.4 M49-9.6l1.28 3.4 M73-14.8l.85 2.7', .53, '#72604d') + detail('M-65-9.5l8.5.6m5.2.1 9-.2 M-30-5.9l13.2-.35 M9.2-11.4l11.5-.3 M36.5-7.9l7.75-.24 M61-11.8l5.6-.74', .34, '#d3bc97');
    return [top, side].map(p => at(p, `scale(${sx} ${sy})`));
  }

  function awning(x, y, w, h, tint) {
    const roof = path('M0 0Q3-22 16-23.3L73-26Q83-25.1 88-5.1L72-.9Z', tint, .85) + path('M0 0q4-21.3 15.8-23.3Q24-20.7 28-1.1Z', '#aa9677', .7) + path('M3.7-.7q3.2-17.9 11.8-19.3 6.4 1.15 9 18.5Z', '#6d6959', .61) + detail('M5-1.3q3.4-16.2 9.1-17.3 M15.4-19.6l.35 18 M20.4-13.4l-.12 11.6', .5, wood) + detail('M25-23.7q9.6 4.8 13.3 22 M38.5-24.3q9.7 5.3 13.2 22.2 M52.2-25q9.7 5.4 13.25 22.3 M66.8-25.6q9.5 5.4 13 21.2 M17.8-22.5l55.3-2.45 M22.4-17.65l56.4-2.74 M25.4-12.25l56.6-2.7 M27.3-7.8l56.8-2.35 M28.35-4.15l57.1-2.5', .51, '#877558') + detail('M30-21.4l4-.23m8.7-.4 3.9-.22m9.5-.42 4.8-.22 M36-14l4.1-.2m9-.4 4.4-.22m9.7-.5 4.1-.2 M43.5-5.35l4.35-.2m10-.4 4.2-.22m9.4-.42 4.5-.23', .39, '#ded0ac');
    return at(roof, `translate(${x} ${y}) scale(${(w/88).toFixed(3)} ${(h/26).toFixed(3)})`);
  }

  function sack(x, y, k, tint) {
    return at(path('M-5.9-.3Q-8-2.6-5.4-5.6l2.8-2.2-.6-1.4 1.9-.4.65 1.4q3.9-.3 6.15 2.6Q8-3 6.7-.8q-5.6 2-12.6.5Z', tint, .61) + detail('M-3.65-5.85l1.8-1.25 M-.6-7.4l1.75 1.75 M3.4-2.3l1.65-.9 M-4.5-1.15l2.5.35', .4, timber), `translate(${x} ${y}) scale(${k})`);
  }
  const aboard = (seed, who, x, y, k, facing) => at(person(seed, who, facing), `translate(${x} ${y}) scale(${k})`);
  function mooringCoil(x, y, k) {
    return at(detail('M-6 .4C-12-1.9-2-5.5 5.6-3.7 13-1.9 6.3.6-.2.8-6.4 1-8.3-.8-5.1-2.1-.8-3.8 7.7-3.1 6.3-1.35 5.4-.23-1.75.18-3.2-.75q-.6-.85 3.7-1.25 M6-.35q4 1.7 9.8-.15', .67, '#77674d'), `translate(${x} ${y}) scale(${k})`);
  }
  function boat(seed, kind = 'cargo') {
    const r = random(seed);
    if (!['cargo','ferry','skiff','moored','lowered'].includes(kind)) kind = 'cargo';
    const cargo = kind === 'cargo'||kind === 'lowered', ferry = kind === 'ferry', moored = kind === 'moored';
    const sx = cargo ? 1 : ferry ? .75 : moored ? .65 : .49, sy = cargo ? 1 : ferry ? .77 : moored ? .74 : .55;
    const [deck, wall] = hull(sx, sy, pick(r, ['#ac8e6c','#b59b77','#a38b6e']));
    const woven = pick(r, [straw, '#bdab85', '#b1a589']);
    let gear = '', trim = '';
    if (cargo) {
      gear = detail('M-83-19.9Q-40-44-14.5-84.3 M-73-16.4Q-37-43-14.5-84.3 M-14-83.9Q23-49.1 80-21.4 M-13.7-77.6Q19.5-48 63-19.9', .65, '#726c5a') + path('M-11.6-18.1-15.7-86.9l1.65-.5 4.7 69.1Z', wood, .77) + path('M-28.6-69.4-1-77l.57 1.27-27.9 7.7Z', timber, .54) + path('M-26.6-68.6q10.3-5.15 24.4-6.8l.45 2.1q-11.8 2.5-24.9 7.05Z', silk, .56) + detail('M-24-69.4l1 2.55 M-18.9-70.9l.95 2.42 M-12.9-72.5l.75 2.3 M-7.1-74.1l.9 2.27 M-2.1-73q.75 16.7-7.4 38.1 M-26.6-67q3.1 14.8 14.2 30', .44, timber);
      if(kind==='lowered') gear = path('M-67 -34l1.2 -1.4 55 16 -.7 2z',wood,.74)+detail('M-67 -34q28 5 50 4l36 11 M-63 -32q16 9 37 12 M-62 -33l34 7m-29 -8 1 2m11 1.2-.4 1.5',.59,'#746a55')+aboard(seed+'mast','watcher',-16,-18,.81,-1);
      gear += aboard(seed+'aft', 'boatman', -74, -16, .77, -1) + awning(-61,-14.9,52,27,woven) + sack(6,-17,1.43,silk) + sack(19,-17.3,1.5,'#bab297') + sack(12.4,-24.6,1.19,'#c5b392') + basket(34,-16.8,2.17,true) + basket(46,-17.5,1.67,true) + aboard(seed+'bow', 'boatman', 70,-19.6,.86,1);
      trim = mooringCoil(57,-17.8,.67) + detail('M-67-19l-.5-4.4 M-64.5-18.7l-.5-4.2 M81.8-22l-.55-4.3 M84.1-22.5l-.65-4.3', 1.15, timber);
    } else if (ferry) {
      gear = aboard(seed+'stern','boatman',-51,-12,.73,-1) + awning(-40,-11.7,40,20,woven) + aboard(seed+'guest','scholar',8,-13,.72,1) + aboard(seed+'guest2','woman',19,-14.1,.69,-1) + sack(31,-14,.81,silk) + aboard(seed+'bow','boatman',48,-14.8,.75,1);
      trim = path('M-3-22.3l39-1.15v1.24l-39 1.2Z', wood, .5) + detail('M-1.7-21.9v8.6 M11-22.3v8.65 M24-22.7v8.65 M35-22.9v8.45', .9, timber);
    } else if (moored) {
      gear = awning(-31,-10.6,52,24,woven) + basket(32,-12.2,1.25,true) + mooringCoil(42,-13.8,.72) + path('M-55-15.4 19-24.7l.15.95-74.3 9.65Z', wood, .51);
      trim = detail('M55-15.6q5.3-6.5 7.5-4.8 1.5 2.1-2.3 3.5', .66, timber);
    } else {
      gear = path('M-21-9.7l6.3-.3 2.6 2.2-6.6.15Z M3-10.3l5.7-.26 2.6 2.1-5.63.25Z', wood, .47) + aboard(seed+'scull','boatman',-25,-8.5,.73,-1) + basket(18,-9.6,1.29,false) + mooringCoil(28,-10.4,.52);
    }
    const water = at(detail('M-101-4.7q4.6 1.65 13 .9m3.6.7q6 1.6 11.5 1 M-92-2.2q5 .9 9.4.7 M71-2.1q9.3.1 15.5-1.8m4.6-.7 7.45-1.55 M86-.8l7.8-1', .58, shade), `scale(${sx} ${sy})`);
    return root(water + action(deck + gear + trim + wall, 'rock'), 'boat fg-'+kind, r, .74);
  }

  function animalLeg(x, y, h, step, hoof, tint) {
    const art = path('M-2.6 0q-.3 3.4.9 5.9l-.7 4.2L-3.7 15l.4 1.45 1.38-.12L.14 11.1l1.26-4.16Q3 3.5 2.77 0Z', tint, .64) + path('M-3.49 15.15l1.81.15.6 1.68-3.56-.1Z', hoof, .49) + detail('M-.45 6.4l.68.68 M-2.6 13.8l1.18.4', .34, timber);
    return at(art, `translate(${x} ${y}) skewX(${step}) scale(1 ${(h / 17).toFixed(3)})`);
  }
  function animal(seed, kind = 'donkey') {
    const r = random(seed);
    if (!['donkey','camel','ox'].includes(kind)) kind = 'donkey';
    const camel = kind === 'camel', ox = kind === 'ox';
    const coat = camel ? pick(r, ['#b8a07c','#b39b77']) : ox ? pick(r, ['#a08d71','#a79477','#9d8f79']) : pick(r, ['#9c9989','#a39b85','#989b90']);
    let torso, tail, headArt, acc, legs;
    if (camel) {
      legs = animalLeg(-12,-22,21,-14,hair,'#a68f70') + animalLeg(12,-22,21,13,hair,'#a68f70') + animalLeg(-16,-22,22,8,hair,coat) + animalLeg(16,-22,22,-12,hair,coat);
      torso = path('M-23-24q-.6-6.5 3.35-9.4 3.7-2.3 6.2-10.5 1.6-3.8 3.8.25l3.8 7.25q2 2.5 4.1-.8l4-8.4q1.7-3.35 3.5.55l3.2 8.85q2.4 5.25 9 4.5l1 8.7q-3.65 5.1-9.1 2.9-8.1 4.2-17.4.9-4.34 3.65-9.2.8Z',coat,.84);
      headArt = path('M13.5-31.3q6.5 1.7 9.25-4.3 2.1-4.85 3.3-13.65l-.6-3.6q.1-1.7 1.3-1.2l1.64 2.6q2.4-2.2 5.9-.8l2.28 1.86 4.8 1.2q1.2 1.35-.7 2.65l-4.2.65q-2.9 1.3-4.8-.45-1.45 15.1-5.15 21.8-4.55 8.3-11.4 4.3',coat,.77) + detail('M29.16-49.2q.9-.73 1.95-.5 M30-49.15l.32.05 M38.5-48.55l1-.14 M36.8-46.8l3.8-.81 M28-44.9q-1.2 9.7-3.5 14.1 M18.1-27q2.1-.1 4.2-3.5',.48);
      tail = path('M-21.7-31.5q-5.3 2-4.1 11.4l-.9 3.55q1.65-.22 2.4-2.3l-.15-4.05q-.2-5.15 3.05-6.4Z',coat,.64);
      acc = path('M-15-36.7q6.4 3.6 13.7 2.3L9-37.5l2.9 10.1q-12.7 4.7-25.6-.25Z', rust,.61) + sack(-5,-27.3,1.35,straw) + detail('M-13.2-36.1l3.15 14.7 M1.3-34.65l1.8 14.25 M33.5-51.3l1.55 5.4q-3.8 13.5-15.8 20.5',.64,timber);
    } else if (ox) {
      legs = animalLeg(-10.4,-16,15.4,-12,hair,'#8b816d') + animalLeg(11,-15.4,14.9,13,hair,'#8b816d') + animalLeg(-13.8,-15.9,15.9,7,hair,coat) + animalLeg(14.7,-15.6,15.6,-10,hair,coat);
      torso = path('M-20.5-20q-.1-5.8 4-7.4 6.7-2.4 15.1-.9 6.5.85 10.6-2 3.85-2.75 8.1.2 3.2 3.7 7.1 5.8l-1.8 6.8q-2.1 2.5-4.7 2.1-1.3 2.6-3.6 3.1-3.4-.2-5.2-2.9-10.6 4.3-20.65 1.2-4.1 2.5-7.05-.4Z',coat,.84);
      headArt = path('M17-26.3q3.8-2 7.9.2l3.4 4.3 3.5 2.8q1.2 1.7-.9 3.4-3.7 1.4-6-1.2l-3.25-1.8q-2.4 1.25-4.45-1.1',coat,.73) + path('M22.3-25.8q4.9.55 7.1-4.9.2 5.75-5.9 7.1Z M19.9-26q-5.4-.6-6.6-6.1-1.2 5.75 4.9 8.35Z',silk,.65) + path('M21.1-24.4q-3.3-1.3-6.2.4 2.8 2.7 5.6 1.2',coat,.56) + detail('M23.5-22.7q1-.6 1.9.15 M24.33-22.29l.37.1 M28-18l1.2-.18 M27-16.9l2.6.73 M18-18.5q0 3.4 2.1 3.4',.46);
      tail = path('M-18.7-26q-4.2.6-3.8 8.6l-.3 6.7q-2 2.3-1.7 4.5 2.6-1.25 3.4-4.45l.4-9.7q.4-3.3 2.8-3.95Z',coat,.62);
      acc = detail('M23.3-26.3l-1 7.7 4.3 1.9 2.45-2.9 M26.7-16.9q-4.4 4.8-9.2 4.25 M-13.3-26.1q-3.1 2.9-3.25 6.7 M9.8-25.9q-.5 5.1 2.25 8.4 M-7.5-16.5q5.4 1.7 9.8-.2',.53,timber);
    } else {
      legs = animalLeg(-8.8,-13.6,13.1,-16,hair,'#888677') + animalLeg(8.5,-13.5,12.9,12,hair,'#888677') + animalLeg(-11,-13.7,13.7,7,hair,coat) + animalLeg(10.7,-13.6,13.6,-13,hair,coat);
      torso = path('M-16.6-18.1q-.2-5.2 4.1-6.4 5.5-1.3 10.6.65 5.95 1.3 10.5-2.35l4.6-4.2 4.7 3.2-4.6 11.1q-2.45 5.4-6.2 3.25-8.4 3.3-15.1.6-3.4 2.5-6.3.4Z',coat,.76);
      headArt = path('M11.9-27.9q1.6-4.7 4.5-5.55l-2-6.2q-.15-2.45 1.32-.6l3.5 5.95 1.2-6.4q.75-2.1 1.4-.35l-.21 7.7q2.5 1.1 2.65 3.4l1.9 3.9q1 1.7-.3 2.75-2.25 1.5-4.35-.55l-2.7-2.6-2.3.3',coat,.68) + path('M9.6-25.2l-.8-1.6 2.9-2.05 1.1-2.1 2.6-1.8 1.5.8q-4 3.8-5 6.5Z',hair,.47) + path('M22.15-26.4q1.65.25 2.7-.7l1.24 2.09q.48 1.2-1.05 1.8-1.85.32-3.05-1.55Z',silk,.45) + detail('M19.8-30.2q.8-.6 1.69-.12 M20.55-29.78l.33.05 M24.1-25.3l.56.1 M14.95-38.5l1.71 4.2 M20.75-38.5l-.24 3.9',.4);
      tail = path('M-15.3-22.7q-3.7 2.2-3.2 8.6l-1.4 2.2.3 2.6q2.3-1 2.8-3.9-.6-4.6 2.5-7.7Z',hair,.54);
      acc = path('M-9-24.5q6.8 1.6 12.8.35l1.2 7.6q-6.2 2.1-13.4-.05Z',rust,.57) + path('M-6.3-24.95q4 .75 7.65.3l1.45 2.2q-5.7 1.25-10.55-.5Z',wood,.58) + detail('M-8.2-17.7q5.9 1.3 12-.2 M-3.8-22l.25 9.2 M19.1-32.7l-1.2 5.8 4.85 1.85 1.2-2.2 M22.6-24.8q-5.3 7.5-12.8 5.6',.49,timber);
    }
    return root(legs + action(tail,'tail') + torso + headArt + acc,'animal fg-'+kind,r,.7);
  }

  function wheel(x, y, radius) {
    let spokes = '';
    for (let i=0;i<12;i++) {
      const a = (i+.17)*Math.PI/6;
      spokes += `M.4 .2L${(Math.cos(a)*7.9).toFixed(2)} ${(Math.sin(a)*8.65).toFixed(2)} `;
    }
    return at(ellipse(0,0,8.85,9.75,wood,.76) + ellipse(0,0,7.75,8.65,'#cbbb96',.5) + detail(spokes,.91,timber) + detail('M-5.7-6.5l-1.09-1.08 M6.4-4.8l1.17-.68 M1.8 8.36l.23 1.08 M-7.6 2.35l-.84.38',.51) + ellipse(.27,.15,1.74,1.68,timber,.57) + ellipse(.52,.15,.72,.71,straw,.36), `translate(${x} ${y}) scale(${radius/9.75})`);
  }
  function cart(seed, kind = 'hand') {
    const r = random(seed), ox = kind === 'ox', k = ox ? 1.13 : .87;
    const load = basket(-11,-14.8,1.63,true) + basket(1,-15.1,1.75,true) + sack(-7,-22.1,.87,silk) + sack(3,-21.8,.76,'#b4ae8e');
    const frame = path('M-23-14.7 10.6-16.3 18.5-14.4-15.8-11.6Z',wood,.67) + path('M-22-14.3l6.1 3.5 31.5-2.2-.25 1.75-32.05 2.14-5.45-3.47Z',timber,.64) + detail('M-18.5-15.2l1.2 5.5 M8.9-16l1.75 3.25',.58) + path('M-18.7-11.6l1.27.12-1.14 8.9-1.1.12Z',wood,.5);
    const shafts = path(ox ? 'M1-13.5 37.9-21.6l.35 1.45-37.7 8.2Z M8.8-15.3l27.5-6.9.6.92-26.1 7.55Z' : 'M2-13.2q13.5-.7 27.8-5.15l.3 1.28Q14.3-12.1 2.6-11.7Z M8-15.4q11.5-1.7 20.5-5l.45 1.1q-11.4 4.22-19.7 5.25Z',wood,.63);
    const cartBody = wheel(-11.8,-12.05,8.1) + frame + load + detail('M-18.4-22.65l3.68 12.8 M2.65-27l5.7 15.55 M-20-18.6l.6 6.34 M12-19.5l.6 6.3',.65,timber) + shafts + wheel(-4.5,-9.85,9.5);
    const beast = ox ? at(animal(seed+'draft','ox'),'translate(31 0) scale(.88)') + path('M35.2-22.7q3.4-3.6 9.9-2.2l-.23 1.3q-5.7-.85-9.1 2.5Z',wood,.63) + detail('M39.4-23.95q-1.3 6.5 2.25 7.7l2.1-7.5 M37.7-21.6l-14 6.5L12-12.5',.59,timber) : '';
    return root(at(beast + cartBody, `scale(${k}) translate(${ox ? -16 : -4} 0)`), 'cart fg-'+(ox ? 'ox-cart':'hand-cart'),r,.67);
  }

  const motionCSS = `
.fg-step-a,.fg-step-b,.fg-arm-a,.fg-arm-b,.fg-yoke,.fg-poling,.fg-rock,.fg-tail{transform-box:fill-box;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate;animation-delay:var(--fg-delay,0s)}
.fg-step-a,.fg-step-b,.fg-arm-a,.fg-arm-b,.fg-yoke{animation-duration:calc(var(--fg-beat,1.85s)*.52);transform-origin:50% 0%}
.fg-step-a,.fg-arm-b{animation-name:fg-step-forward}.fg-step-b,.fg-arm-a{animation-name:fg-step-back}
.fg-yoke{transform-origin:50% 5%;animation-name:fg-shoulder}
.fg-poling{transform-origin:52% 46%;animation-name:fg-set-pole;animation-duration:calc(var(--fg-beat,1.85s)*1.62)}
.fg-rock{transform-origin:50% 97%;animation-name:fg-river-rock;animation-duration:var(--fg-sway,6s)}
.fg-tail{transform-origin:80% 5%;animation-name:fg-tail-flick;animation-duration:var(--fg-sway,6s)}
@keyframes fg-step-forward{from{transform:rotate(-7deg)}to{transform:rotate(5deg)}}
@keyframes fg-step-back{from{transform:rotate(6deg)}to{transform:rotate(-6deg)}}
@keyframes fg-shoulder{from{transform:rotate(-1.35deg)}to{transform:rotate(1.45deg)}}
@keyframes fg-set-pole{0%,9%{transform:rotate(-4deg)}88%,100%{transform:rotate(6deg)}}
@keyframes fg-river-rock{from{transform:rotate(-.48deg)}to{transform:rotate(.42deg)}}
@keyframes fg-tail-flick{0%,70%,100%{transform:rotate(0deg)}85%{transform:rotate(5deg)}}
body.paused .fg-person *,body.paused .fg-boat *,body.paused .fg-animal *{animation-play-state:paused!important}`;

  global.Fig = {person, boat, animal, cart, motionCSS};
})(window);
