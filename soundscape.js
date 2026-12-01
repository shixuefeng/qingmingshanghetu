(() => {
  'use strict';

  // 风、水、远处人群的相对响度；人群只用宽频噪声，不含语音采样。
  const mixes = [
    [0.80, 0.00, 0.00],
    [0.16, 0.44, 0.025],
    [0.09, 0.37, 0.070],
    [0.95, 0.00, 0.00],
    [0.15, 0.22, 0.12]
  ];
  const gaps = [[6, 15], [3.8, 9], [4.5, 12], [4, 11], [5, 14]];
  const between = (a, b) => a + Math.random() * (b - a);
  let index = 0;
  let current = null;
  let fading = null;
  let level = .25;
  let active = true;

  function volume(value) {
    if (!Number.isFinite(value)) return;
    const n = Math.max(0, Math.min(1, value));
    level = .69 * n * n;
    if (current?.ready) applyLevel(current, .07);
  }

  function applyLevel(s, speed) {
    s.master.gain.setTargetAtTime(active ? level : 0, s.c.currentTime, speed);
  }

  function setActive(on) {
    if (active === Boolean(on)) return;
    active = Boolean(on);
    if (current?.ready) {
      applyLevel(current, .055);
      if (active) schedule(current, true);
      else { clearTimeout(current.eventTimer); releaseVoices(current); }
    }
  }

  function gain(c, out, level) {
    const node = c.createGain();
    node.gain.value = level;
    node.connect(out);
    return node;
  }

  function filter(c, out, type, hz, q) {
    const node = c.createBiquadFilter();
    node.type = type;
    node.frequency.value = hz;
    node.Q.value = q;
    node.connect(out);
    return node;
  }

  function makeNoise(c) {
    const rate = 22050;
    const overlap = 2048;
    const buffer = c.createBuffer(1, rate * 6, rate);
    const data = buffer.getChannelData(0);
    let low = 0, mid = 0, high = 0;
    for (let i = 0; i < data.length + overlap; i++) {
      const white = between(-1, 1);
      low = 0.99765 * low + 0.099 * white;
      mid = 0.963 * mid + 0.297 * white;
      high = 0.57 * high + 1.053 * white;
      const sample = (low + mid + high + 0.185 * white) * 0.18;
      if (i < data.length) data[i] = sample;
      else {
        // 把尾部的自然延续混入开头，循环接点不产生咔哒声。
        const j = i - data.length;
        const t = j / overlap;
        data[j] = sample * (1 - t) + data[j] * t;
      }
    }
    return buffer;
  }

  function noise(s, out, speed) {
    const src = s.c.createBufferSource();
    src.buffer = s.buffer;
    src.loop = true;
    src.playbackRate.value = speed;
    src.connect(out);
    return src;
  }

  function build(s) {
    const c = s.c;
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 11;
    limiter.ratio.value = 6;
    limiter.attack.value = .005;
    limiter.release.value = .19;
    limiter.connect(c.destination);
    s.master = gain(c, limiter, 0);
    const out = filter(c, s.master, 'highpass', 148, 0.68);
    s.beds = mixes[0].map(() => gain(c, out, 0));
    s.spots = mixes.map(() => gain(c, out, 0));
    s.narrative = gain(c, out, .44);
    s.voices = gain(c, out, .57);
    s.voiceSources = new Set();
    s.clips = new Map();
    s.buffer = makeNoise(c);
    s.drift = [];
    function bed(bus, type, hz, q, amp, speed) {
      const flow = gain(c, s.beds[bus], amp);
      const f = filter(c, flow, type, hz, q);
      noise(s, f, speed).start(0, between(0, s.buffer.duration));
      if (bus === 1) {
        // A slow, uneven swell keeps the river from sounding like steady hiss.
        const wave = c.createOscillator();
        wave.frequency.value = .42 + .24 * speed;
        wave.connect(gain(c, flow.gain, amp * .26));
        wave.start();
      }
      s.drift.push([f.frequency, hz]);
    }
    bed(0, 'lowpass', 405, .63, .34, .73);
    bed(1, 'bandpass', 820, .88, .77, .89);
    bed(1, 'bandpass', 1740, 1.10, .67, 1.14);
    bed(2, 'bandpass', 590, 1.18, .61, .84);
    bed(2, 'bandpass', 1140, 1.32, .31, 1.04);
  }

  // 每个近景声都有独立的软起音与衰减；尾音仍经过原场景的淡出通道。
  function sound(s, at, duration, attack, level, a, b, texture, q = 0.85, out = s.spots[index], pan = 0) {
    const c = s.c;
    const env = gain(c, out, 0);
    let stereo;
    if (pan && c.createStereoPanner) {
      env.disconnect();
      stereo = c.createStereoPanner();
      stereo.pan.value = pan;
      env.connect(stereo); stereo.connect(out);
    }
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + attack);
    env.gain.exponentialRampToValueAtTime(0.00001, at + duration);
    let src, f, pitch;
    if (texture === 'noise') {
      f = filter(c, env, 'bandpass', a, q);
      src = noise(s, f, between(0.85, 1.16));
      pitch = f.frequency;
    } else {
      src = c.createOscillator();
      src.type = 'sine';
      src.connect(env);
      pitch = src.frequency;
    }
    pitch.setValueAtTime(a, at);
    pitch.exponentialRampToValueAtTime(b, at + duration * 0.82);
    src.onended = () => {
      src.disconnect();
      if (f) f.disconnect();
      if (stereo) stereo.disconnect();
      env.disconnect();
    };
    if (f) src.start(at, between(0, s.buffer.duration));
    else src.start(at);
    src.stop(at + duration + 0.015);
  }

  function detail(s) {
    const t = s.c.currentTime + 0.025;
    const n = (delay, dur, attack, level, a, b, q) =>
      sound(s, t + delay, dur, attack, level, a, b, 'noise', q);
    const tone = (delay, dur, attack, level, a, b) =>
      sound(s, t + delay, dur, attack, level, a, b, 'sine');
    const v = between(0.65, 1);
    switch (index) {
      case 0: { // 远鸟：短滑音，不固定音高、数量或间隔。
        const hz = between(2350, 3250);
        tone(0, between(0.13, 0.23), 0.038, 0.026 * v, hz, hz * between(1.12, 1.36));
        if (Math.random() < 0.48) tone(between(0.21, 0.41), 0.18, 0.025, 0.018 * v, hz * 1.19, hz * 0.86);
        break;
      }
      case 1: // 入水的一划，随后拖出较亮的细水声。
        n(0, between(0.65, 0.95), 0.13, 0.55 * v, 540, 320, 0.85);
        n(between(0.17, 0.32), 0.72, 0.14, 0.31 * v, 1450, 850, 0.9);
        break;
      case 2: { // 桥板的闷响与短促木腔共鸣。
        const hz = between(180, 310);
        n(0, 0.19, 0.017, 0.40 * v, 1080, 540, 0.95);
        tone(0.012, 0.115, 0.01, 0.045 * v, hz, hz * 0.82);
        break;
      }
      case 3: { // 一阵蹄声经过，不做持续节拍。
        let delay = 0;
        const count = Math.random() < 0.55 ? 3 : 5;
        for (let i = 0; i < count; i++) {
          const weight = v * between(0.53, 1);
          n(delay, 0.11, 0.009, 0.50 * weight, between(650, 1050), 350, 0.85);
          tone(delay, 0.095, 0.009, 0.054 * weight, between(115, 170), 86);
          delay += i % 2 === 0 ? between(0.115, 0.20) : between(0.27, 0.41);
        }
        break;
      }
      case 4: { // 极轻的瓷沿相碰：不成和弦的短泛音，夹一点接触噪声。
        const hz = between(1280, 1830);
        n(0, 0.065, 0.007, 0.23 * v, 2300, 1580, 1);
        tone(0, between(0.22, 0.38), 0.008, 0.026 * v, hz, hz * 0.998);
        tone(0.002, 0.105, 0.006, 0.012 * v, hz * 2.62, hz * 2.60);
        break;
      }
    }
  }

  function releaseVoices(s) {
    if (!s.voiceSources) return;
    for (const source of s.voiceSources) try { source.stop(); } catch {}
    s.voiceSources.clear();
  }

  function call(s, name) {
    const clip = window.ScrollCalls?.[name];
    if (!clip) return;
    const c = s.c;
    let buffer = s.clips.get(name);
    if (!buffer) {
      const raw = atob(clip.data);
      buffer = c.createBuffer(1, raw.length / 2, clip.rate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const n = raw.charCodeAt(i * 2) | raw.charCodeAt(i * 2 + 1) << 8;
        samples[i] = (n & 32768 ? n - 65536 : n) / 32768;
      }
      s.clips.set(name, buffer);
    }
    const source = c.createBufferSource();
    const chain = c.createGain();
    chain.gain.value = clip.level;
    const hi = filter(c, s.voices, 'lowpass', clip.distance ? 2280 : 4200, .61);
    let panner = null;
    if (c.createStereoPanner) {
      panner = c.createStereoPanner(); panner.pan.value = clip.pan;
      chain.connect(panner); panner.connect(hi);
    } else chain.connect(hi);
    source.buffer = buffer;
    source.connect(chain);
    s.voiceSources.add(source);
    source.onended = () => {
      s.voiceSources.delete(source); source.disconnect(); chain.disconnect(); panner?.disconnect(); hi.disconnect();
    };
    source.start();
  }

  function cue(name) {
    const s = current;
    if (!s?.ready || !active || level === 0 || s.c.state !== 'running') return;
    const t = s.c.currentTime + .018;
    const n = (d, len, attack, vol, a, b, q, pan) =>
      sound(s, t + d, len, attack, vol, a, b, 'noise', q, s.narrative, pan);
    const tone = (d, len, attack, vol, a, b, pan = 0) =>
      sound(s, t + d, len, attack, vol, a, b, 'sine', .85, s.narrative, pan);
    if (name.startsWith('vendor-')) {
      call(s, name);
    } else if (name === 'water') {
      n(0, .72, .098, .25, 850, 550, .83, -.32);
      n(.078, .56, .049, .30, 2250, 1260, .91, .21);
      n(.22, .59, .052, .24, 2720, 1120, .90, .34);
      n(.38, .82, .13, .18, 1810, 950, .86, .14);
    } else if (name === 'yard') {
      n(0, .19, .045, .16, 2400, 950, 1.07, -.4);
      n(.25, .21, .05, .14, 1820, 790, 1.08, -.42);
      tone(.38, .38, .01, .047, 1510, 1485, -.28);
      tone(.39, .19, .009, .029, 2511, 2472, -.27);
      n(.73, .63, .12, .19, 1880, 1030, .93, -.32);
      n(.82, .61, .12, .16, 2600, 1530, .91, -.32);
    } else if (name === 'rope') {
      for (let i = 0; i < 3; i++) {
        n(i * .17, .23 + i * .056, .039, .44, 1110 - i * 92, 520, 3, -.24);
        tone(i * .17, .16, .04, .016, 235 - 9 * i, 165, -.25);
      }
    } else if (name === 'wood') {
      n(0, .35, .015, .59, 913, 426, 1.35, .23);
      tone(.008, .25, .013, .081, 224, 128, .2);
      tone(.022, .19, .022, .028, 455, 304, .22);
    } else if (name === 'market') {
      n(0, 1.4, .16, .39, 940, 640, 1.12, -.32);
      tone(.24, .37, .013, .038, 1540, 1523, .4);
      tone(.35, .26, .01, .025, 1878, 1844, .32);
    } else if (name === 'bird') {
      tone(0, .24, .029, .035, 2120, 3070, .47);
      tone(.31, .22, .021, .034, 2910, 2041, .35);
    }
  }

  function schedule(s, first) {
    clearTimeout(s.eventTimer);
    if (!active) return;
    const delay = first ? between(1.05, 2.4) : between(...gaps[index]);
    s.eventTimer = setTimeout(() => {
      if (s !== current) return;
      if (document.hidden || s.c.state !== 'running') { stop(); return; }
      try {
        for (const [param, hz] of s.drift) {
          param.setTargetAtTime(hz * between(0.78, 1.25), s.c.currentTime, between(1.2, 2.6));
        }
        detail(s);
        schedule(s, false);
      } catch { stop(); }
    }, delay * 1000);
  }

  function mix(s) {
    const t = s.c.currentTime;
    s.beds.forEach((node, i) => node.gain.setTargetAtTime(mixes[index][i], t, 0.55));
    s.spots.forEach((node, i) => node.gain.setTargetAtTime(i === index ? 1 : 0, t, 0.27));
    schedule(s, true);
  }

  function scene(next) {
    if (!Number.isInteger(next) || next < 0 || next >= mixes.length || next === index) return;
    index = next;
    if (current && current.ready) mix(current);
  }

  function release(s) {
    if (s === fading) fading = null;
    clearTimeout(s.releaseTimer);
    const c = s.c;
    if (!c || c.state === 'closed') return;
    c.onstatechange = null;
    // 隐藏时不依赖后台定时器；挂起并释放声卡，下次只能由显式开关重建。
    const close = () => { try { c.close().catch(() => {}); } catch {} };
    try {
      if (c.state === 'running') c.suspend().then(close, close);
      else close();
    } catch { close(); }
  }

  function stop() {
    if (fading && document.hidden) release(fading);
    const s = current;
    if (!s) return;
    current = null;
    clearTimeout(s.eventTimer);
    if (s.cancelStart) s.cancelStart();
    if (s.c) s.c.onstatechange = null;
    if (s.ready && !document.hidden && s.c.state === 'running') {
      s.master.gain.setTargetAtTime(0, s.c.currentTime, 0.014);
      fading = s;
      s.releaseTimer = setTimeout(() => release(s), 100);
    } else release(s);
  }

  // 部分受限 iframe 的 resume() 不会拒绝，而会保持 pending。
  function resume(s) {
    if (s.c.state === 'running') return Promise.resolve(true);
    return new Promise(resolve => {
      const finish = ok => {
        clearTimeout(timer);
        s.cancelStart = null;
        resolve(ok);
      };
      const timer = setTimeout(() => finish(false), 1800);
      s.cancelStart = () => finish(false);
      try { s.c.resume().then(() => finish(true), () => finish(false)); }
      catch { finish(false); }
    });
  }

  function start() {
    if (current) return current.promise;
    if (document.hidden) return Promise.resolve(false);
    if (fading) release(fading);
    const s = { ready: false };
    current = s;
    s.promise = wake(s);
    return s.promise;
  }

  async function toggle() {
    if (current) { stop(); return false; }
    return start();
  }

  async function wake(s) {
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      s.c = new Context();
      const ok = await resume(s);
      if (s !== current) return false;
      if (!ok || document.hidden || s.c.state !== 'running') { stop(); return false; }
      build(s);
      mix(s);
      s.ready = true;
      applyLevel(s, .115);
      s.c.onstatechange = () => {
        if (s === current && s.c.state !== 'running') stop();
      };
      return true;
    } catch {
      if (current === s) stop();
      return false;
    }
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.ScrollSound = {
    toggle, start, scene, stop, volume, setActive, cue,
    clearVoices() { if (current) releaseVoices(current); },
    get enabled() { return Boolean(current && current.ready && current.c.state === 'running'); }
  };
})();
