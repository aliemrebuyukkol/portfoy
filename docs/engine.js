"use strict";
/* Büyükkol orman motoru — Main.dc.html içinden üretilir, elle düzenleme. */
window.BuyukkolEngine = class {
  /* ================= Ambiyans sesi (Web Audio, sentez) ================= */
  buildAudio() {
    let ac = null, master = null, timer = 0, B = null, noise = null, mix = [0, 0, 0, 0, 0, 0, 0, 0];
    let nPop = 0, nChime = 0, nBeat = 0, beatN = 0, nClink = 0, nBarn = 0, barnN = 0, nJar = 0, jarN = 0, nNeko = 0, nekoN = 0;
    const NEKO_NOTES = [523.25, 659.25, 783.99, 987.77, 1174.66];
    const JAR_NOTES = [392, 440, 523.25, 587.33, 659.25, 783.99];
    const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const BARN_NOTES = [587.33, 440, 659.25, 392, 783.99, 523.25];
    const BASS = [55, 55, 65.41, 49];
    const env = (g, t0, a, peak, d) => { g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); };
    const burst = (dest, t0, type, freq, peak, dur) => {
      const s = ac.createBufferSource(); s.buffer = noise;
      const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
      const g = ac.createGain(); env(g, t0, 0.003, peak, dur);
      s.connect(f); f.connect(g); g.connect(dest); s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + 0.05);
    };
    const tone = (dest, t0, type, f0, f1, peak, dur) => {
      const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0);
      if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.5);
      const g = ac.createGain(); env(g, t0, 0.005, peak, dur);
      o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05);
    };
    const bus = () => { const g = ac.createGain(); g.gain.value = 0; g.connect(master); return g; };
    const bed = (type, freq) => {
      const s = ac.createBufferSource(); s.buffer = noise; s.loop = true;
      const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
      const g = bus(); s.connect(f); f.connect(g); s.start(); return g;
    };
    const schedule = () => {
      if (!ac) return;
      const now = ac.currentTime, ahead = now + 0.2;
      if (nPop < now) nPop = now;
      while (nPop < ahead) { if (mix[0] > 0.02) burst(B.pop, nPop, 'highpass', 1600 + Math.random() * 1800, 0.15 + Math.random() * 0.45, 0.015 + Math.random() * 0.03); nPop += 0.04 + Math.random() * 0.28; }
      if (nChime < now) nChime = now + 0.1;
      while (nChime < ahead) { if (mix[1] > 0.02) tone(B.chime, nChime, 'sine', PENTA[Math.floor(Math.random() * PENTA.length)], 0, 0.22, 2.4); nChime += 0.6 + Math.random() * 1.6; }
      if (nClink < now) nClink = now + 0.1;
      while (nClink < ahead) {
        if (mix[4] > 0.02) { const f = 2300 + Math.random() * 900; tone(B.tea, nClink, 'triangle', f, 0, 0.12, 0.09); if (Math.random() < 0.5) tone(B.tea, nClink + 0.07, 'triangle', f * 1.12, 0, 0.08, 0.07); }
        nClink += 0.5 + Math.random() * 1.4;
      }
      if (nBeat < now) nBeat = now + 0.05;
      while (nBeat < ahead) {
        if (mix[3] > 0.02) {
          tone(B.beat, nBeat, 'sine', 150, 45, 0.9, 0.28);
          burst(B.beat, nBeat + 0.25, 'highpass', 7000, 0.16, 0.05);
          tone(B.beat, nBeat, 'triangle', BASS[beatN % 4], 0, 0.2, 0.42);
        }
        beatN++; nBeat += 0.5;
      }
      if (nBarn < now) nBarn = now + 0.08;
      while (nBarn < ahead) {
        if (mix[5] > 0.02) {
          const up = barnN % 2 === 0;
          const f = BARN_NOTES[barnN % BARN_NOTES.length];
          tone(B.barn, nBarn, 'triangle', up ? f : f * 0.72, up ? f * 1.18 : f * 0.58, 0.24, 0.16);
          if (up && barnN % 4 === 0) tone(B.barn, nBarn + 0.14, 'sine', f * 1.5, 0, 0.12, 0.22);
        }
        barnN++; nBarn += 0.45 + (barnN % 2 ? 0.45 : 0.15);
      }
      if (nJar < now) nJar = now + 0.1;
      while (nJar < ahead) {
        if (mix[6] > 0.02) {
          // Tombul Kavanoz: cama düşen dostun "tok" sesi, ara sıra birleşme (kucaklaşma) çınlaması
          const f = JAR_NOTES[Math.floor(Math.random() * JAR_NOTES.length)];
          tone(B.jar, nJar, 'sine', f * 0.5, f * 0.75, 0.3, 0.12);
          burst(B.jar, nJar, 'bandpass', 2400, 0.05, 0.03);
          if (jarN % 3 === 2) { tone(B.jar, nJar + 0.16, 'triangle', f, 0, 0.14, 0.2); tone(B.jar, nJar + 0.26, 'sine', f * 1.5, 0, 0.12, 0.34); }
        }
        jarN++; nJar += 0.7 + Math.random() * 1.1;
      }
      if (nNeko < now) nNeko = now + 0.12;
      while (nNeko < ahead) {
        if (mix[7] > 0.02) {
          // NekoStretch: kedi kaydırma marimbası ve ara sıra çıngırak çınlaması
          const f = NEKO_NOTES[nekoN % NEKO_NOTES.length];
          tone(B.neko, nNeko, 'triangle', f * 0.65, f * 0.9, 0.16, 0.13);
          if (nekoN % 4 === 3) {
            tone(B.neko, nNeko + 0.12, 'sine', f, 0, 0.11, 0.24);
            tone(B.neko, nNeko + 0.2, 'sine', f * 1.5, 0, 0.09, 0.28);
          }
        }
        nekoN++; nNeko += 0.62 + Math.random() * 0.75;
      }
    };
    const init = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      B = { wind: bed('lowpass', 380), fire: bed('bandpass', 700), water: bed('lowpass', 520), murmur: bed('bandpass', 320), pop: bus(), chime: bus(), beat: bus(), tea: bus(), barn: bus(), jar: bus(), neko: bus() };
      const dl = ac.createDelay(1); dl.delayTime.value = 0.33;
      const fb = ac.createGain(); fb.gain.value = 0.35;
      B.chime.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(master);
      timer = setInterval(schedule, 50);
      return true;
    };
    const apply = () => {
      if (!ac) return;
      const n = ac.currentTime, set = (g, v) => g.gain.setTargetAtTime(v, n, 0.4);
      set(B.wind, 0.035); set(B.fire, mix[0] * 0.05); set(B.pop, mix[0] * 0.35);
      set(B.chime, mix[1] * 0.3); set(B.water, mix[2] * 0.16); set(B.beat, mix[3] * 0.32); set(B.tea, mix[4] * 0.35); set(B.murmur, mix[4] * 0.05); set(B.barn, (mix[5] || 0) * 0.34); set(B.jar, (mix[6] || 0) * 0.32); set(B.neko, (mix[7] || 0) * 0.3);
    };
    let wantedOn = false;
    return {
      setOn: (on) => {
        wantedOn = !!on;
        if (on && !ac && !init()) { wantedOn = false; return false; }
        if (!ac) return false;
        if (on && ac.state === 'suspended') ac.resume().catch(() => {});
        master.gain.setTargetAtTime(on ? 0.9 : 0, ac.currentTime, 0.25);
        apply();
        return true;
      },
      setSuspend: (s) => {
        if (!ac || ac.state === 'closed') return;
        if (s && ac.state === 'running') ac.suspend().catch(() => {});
        else if (!s && wantedOn && ac.state === 'suspended') ac.resume().catch(() => {});
      },
      setMix: (m) => { mix = m; apply(); },
      playSfx: (z) => {
        if (!ac || !wantedOn) return;
        if (ac.state === 'suspended') ac.resume().catch(() => {});
        const now = ac.currentTime;
        if (z === 1) {
          for (let i = 0; i < 4; i++) burst(B.pop, now + i * 0.04, 'highpass', 1800 + i * 400, 0.35, 0.04);
          tone(master, now, 'triangle', 440, 660, 0.14, 0.22);
        } else if (z === 2) {
          tone(master, now, 'sine', 587.33, 0, 0.16, 0.18);
          tone(master, now + 0.08, 'sine', 880, 0, 0.16, 0.26);
        } else if (z === 4) {
          tone(master, now, 'sine', 330, 523.25, 0.2, 0.16);
          tone(master, now + 0.1, 'triangle', 659.25, 0, 0.14, 0.22);
        } else if (z === 5) {
          tone(master, now, 'triangle', 523.25, 783.99, 0.18, 0.16);
          tone(master, now + 0.09, 'sine', 1046.5, 0, 0.12, 0.24);
        } else if (z === 6) {
          tone(master, now, 'triangle', 440, 659.25, 0.2, 0.14);
        } else if (z === 7) {
          tone(master, now, 'sine', 160, 55, 0.35, 0.2);
          tone(master, now + 0.08, 'triangle', 659.25, 880, 0.15, 0.18);
        } else {
          tone(master, now, 'sine', 523.25, 659.25, 0.14, 0.2);
        }
      },
      stop: () => { wantedOn = false; clearInterval(timer); if (ac && ac.state !== 'closed') ac.close().catch(() => {}); ac = null; }
    };
  }

  /* ================= Orman motoru ================= */
  buildGame(cv, hooks, audio) {
    const ctx = cv.getContext('2d');
    const wrapOf = () => cv.parentElement || cv;
    const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const reduce = !!(mq && mq.matches);
    const TAU = Math.PI * 2, WH = 180, WW = 3560, HZ = 74;
    let S = 4, VW = 320, VH = 180, OY = 0;
    let t = 0, lastT = 0, raf = 0, alive = true, visible = true, tickAcc = 1, mixAcc = 0;
    let camX = 0, camShift = 0, sky = null, hills = null, bg = null, stars = [];
    let trees = [], tufts = [], parts = [], extraG = [];
    let zoneNow = -1;
    const windOn = !reduce;

    /* ---------- yardımcılar ---------- */
    const rng = (seed) => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const rand = rng(1114);
    const fx = Math.random;
    const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const hx = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
    const mix = (a, b, f) => { const A = rgb(a), Bc = rgb(b); return hx(A.map((v, i) => v + (Bc[i] - v) * f)); };
    const dim = (h, f) => hx(rgb(h).map((v) => v * f));
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
    const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
    const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const pathY = (x) => 152 + Math.round(3 * Math.sin(x * 0.011) + 2 * Math.sin(x * 0.027 + 1));
    const glow = (x, y, r, c, a) => {
      if (x + r < camX || x - r > camX + VW) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + c + ',' + a + ')'); g.addColorStop(1, 'rgba(' + c + ',0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    // Dünya sabit koordinatlarda çizilir; yürüyüş sırası ise parçaları yeniden dizer:
    // Kulübe+Cozy Camp | Canım Kendim | Hush. | Muchineko | Tombul Kavanoz+NekoStretch | Up or Oops | Suçüstü | Posta Kutusu.
    // Her parça dikeyde kaydırılır ki yol eklerde kesintisiz birleşsin.
    const RAW_SEGS = [
      [0, 420],
      [2660, 2960],
      [3260, 3560],
      [1300, 1600],
      [2060, 2660],
      [1760, 2060],
      [420, 710],
      [1600, 1760]
    ];
    const SEGS = [];
    let _vPos = 0, _prevEndY = pathY(0);
    for (let si = 0; si < RAW_SEGS.length; si++) {
      const w0 = RAW_SEGS[si][0], w1 = RAW_SEGS[si][1];
      const dy = si === 0 ? 0 : (_prevEndY - pathY(w0));
      SEGS.push({ v0: _vPos, v1: _vPos + (w1 - w0), d: w0 - _vPos, dy: dy });
      _prevEndY = pathY(w1) + dy;
      _vPos += (w1 - w0);
    }
    const VIS_W = _vPos;
    const segAt = (v) => SEGS.find((g) => v < g.v1) || SEGS[SEGS.length - 1];
    const toWorld = (v) => v + segAt(v).d;
    const toVis = (w) => { const g = SEGS.find((q) => w >= q.v0 + q.d && w < q.v1 + q.d) || SEGS[0]; return { x: w - g.d, dy: g.dy }; };
    const zoneAt = (cx, stop, sx, sy) => { const v = toVis(cx); return { cx: v.x, stop: toVis(stop).x, say: [toVis(sx).x, sy + v.dy] }; };
    const ZONES = [
      zoneAt(96, 112, 86, 100),
      zoneAt(246, 216, 226, 121),
      zoneAt(2810, 2776, 2810, 86),
      zoneAt(3410, 3376, 3410, 86),
      zoneAt(1450, 1420, 1416, 127),
      zoneAt(2210, 2180, 2210, 82),
      zoneAt(2510, 2472, 2510, 82),
      zoneAt(1910, 1882, 1910, 80),
      zoneAt(552, 522, 552, 97),
      zoneAt(1695, 1676, 1695, 119)
    ];
    let begun = false, stillT = 0, oddFrame = false;
    const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

    const P = {
      sky: ['#141A30', '#1F2846', '#36395F', '#5E4F78', '#9A6A84', '#D98F7E', '#F0B47E'],
      ground: ['#4C6A3B', '#425E34', '#37502C'], speckL: '#5E7F45', speckD: '#2E4426',
      dirt: ['#7A6248', '#665140', '#4E3D2F'],
      oak: { c: ['#1C3829', '#2B5034', '#426D3E', '#69964B'], outline: '#10221A' },
      bush: { c: ['#203F2B', '#305936', '#4A7840', '#73A055'], outline: '#12261A' },
      birch: { c: ['#3A6227', '#558234', '#7EA748', '#AFC965'], outline: '#20381A' },
      blossom: { c: ['#8E3F6A', '#BE6290', '#E591B8', '#FCD2E4'], outline: '#4E2140' },
      pine: { c: ['#112C28', '#1B443A', '#2B5E4D', '#467C61'], outline: '#0A1B18' },
      bark: ['#22160E', '#3B291C', '#5A3F2A'], birchBark: ['#BDB5A4', '#E8E2D2', '#24201C'],
      tuft: ['#3C6033', '#547A3F', '#6E954F'], haze: '#46506E'
    };

    /* ---------- rüzgâr ---------- */
    const GUSTS = [
      { s: 0, v: 55, k: 0.9, w: 70 }, { s: 4.5, v: 62, k: 0.5, w: 50 }, { s: 9.5, v: 50, k: 1.2, w: 110 },
      { s: 15, v: 58, k: 0.7, w: 60 }, { s: 20, v: 65, k: 1.0, w: 90 }, { s: 25, v: 52, k: 0.6, w: 55 }
    ];
    const breeze = (x) => windOn ? 0.3 + 0.1 * Math.sin(t * 0.6 + x * 0.013) : 0;
    const gustAt = (x) => {
      if (!windOn) return 0;
      let g = 0;
      for (const q of GUSTS) {
        const local = (((t - q.s) % 30) + 30) % 30;
        const d = (x - (local * q.v - 160)) / q.w;
        if (d > -2 && d < 2) g += q.k * Math.exp(-d * d * 2.2);
      }
      for (const q of extraG) {
        const d = (x - (q.x0 + (t - q.t0) * q.v)) / q.w;
        if (d > -2 && d < 2) g += q.k * Math.exp(-d * d * 2.2);
      }
      return g;
    };
    const dyn = (T, damp) => { const w = TAU / T; return { k: w * w, c: 2 * damp * w }; };

    /* ---------- sprite üretimi ---------- */
    const paintMask = (mask, w, h, colorAt, outline) => {
      const c = mk(w, h), g = c.getContext('2d');
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (mask[i]) { g.fillStyle = colorAt(i); g.fillRect(x, y, 1, 1); }
        else if (outline && ((x > 0 && mask[i - 1]) || (x < w - 1 && mask[i + 1]) || (y > 0 && mask[i - w]) || (y < h - 1 && mask[i + w]))) { g.fillStyle = outline; g.fillRect(x, y, 1, 1); }
      }
      return c;
    };
    const hazePal = (pal, f) => f ? { c: pal.c.map((h) => mix(h, P.haze, f)), outline: mix(pal.outline, P.haze, f) } : pal;
    const hazeArr = (a, f) => f ? a.map((h) => mix(h, P.haze, f)) : a;

    const clumpSprite = (r, pal) => {
      const s = 2 * Math.ceil(r) + 5, cc = (s - 1) / 2, n = s * s, mask = new Uint8Array(n), sh = new Float32Array(n);
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const dx = x - cc, dy = y - cc, dd = Math.sqrt(dx * dx + dy * dy * 1.15);
        if (dd <= r + (rand() - 0.65) * 0.9) { const i = y * s + x; mask[i] = 1; sh[i] = (-dx * 0.75 - dy * 1.15) / r + (rand() - 0.5) * 0.4; }
      }
      const pick = (v) => v > 0.8 ? pal.c[3] : v > 0.2 ? pal.c[2] : v > -0.5 ? pal.c[1] : pal.c[0];
      return { front: paintMask(mask, s, s, (i) => pick(sh[i]), pal.outline), inside: paintMask(mask, s, s, (i) => dim(pick(sh[i]), 0.55), null), half: cc };
    };
    const tierSprite = (hw, th, pal) => {
      const w = 2 * Math.ceil(hw) + 5, h = Math.ceil(th) + 4, cc = (w - 1) / 2, mask = new Uint8Array(w * h), sh = new Float32Array(w * h);
      for (let y = 1; y < h - 1; y++) {
        const r = y - 1, rf = r / th, half = hw * Math.pow(Math.max(0, rf), 0.85) + 0.5;
        for (let x = 0; x < w; x++) {
          const dx = x - cc, notch = (Math.abs(dx) % 3 === 1) ? 1.2 : 0;
          if (Math.abs(dx) <= half && r <= th - notch) { const i = y * w + x; mask[i] = 1; sh[i] = -dx / (hw + 1) + (0.5 - rf) * 0.8 + (rand() - 0.5) * 0.35; }
        }
      }
      const pick = (v) => v > 0.6 ? pal.c[3] : v > 0.05 ? pal.c[2] : v > -0.5 ? pal.c[1] : pal.c[0];
      return { front: paintMask(mask, w, h, (i) => pick(sh[i]), pal.outline), half: cc };
    };

    const makeLeafy = (x, baseY, sc, kind, haze) => {
      const isBush = kind === 'bush', isBirch = kind === 'birch', isBlossom = kind === 'blossom';
      const pal = hazePal(P[kind] || P.oak, haze), bark = hazeArr(isBirch ? P.birchBark : P.bark, haze);
      const trunkH = isBush ? 0 : Math.round((isBirch ? 30 : isBlossom ? 20 : 22) * sc);
      const tw = isBush ? 0 : Math.max(2, Math.round((isBirch ? 2.4 : 4.6) * sc));
      const R0 = (isBush ? 9 : isBirch ? 15 : isBlossom ? 24 : 21) * sc;
      const n = isBush ? 4 : isBirch ? 10 : isBlossom ? 16 : 14;
      const cx = Math.round(x), cy = Math.round(isBush ? baseY - R0 * 0.75 : baseY - trunkH - R0 * 0.55);
      const rC = R0 * (isBush ? 0.55 : 0.4), topY = cy - R0 * 0.78, totalH = baseY - topY;
      const clumps = [];
      let tries = 0;
      while (clumps.length < n && tries < 700) {
        tries++;
        const a = rand() * TAU, rr = clumps.length === 0 ? 0 : Math.sqrt(rand()) * (R0 - rC * 0.5);
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.78;
        if (clumps.some((c) => Math.hypot(c.dx - px, c.dy - py) < rC * (isBush ? 0.8 : 0.95))) continue;
        const dx = Math.round(px), dy = Math.round(py);
        clumps.push({ dx: dx, dy: dy, sp: clumpSprite(rC * (0.85 + rand() * 0.3), pal), w: 1 / 3 + (2 / 3) * Math.min(1, rr / R0), hf: (baseY - (cy + dy)) / totalH, ox: 0, oy: 0 });
      }
      clumps.sort((a, b) => a.dy - b.dy);
      const pad = Math.ceil(R0) + 7, left = cx - pad, top = cy - pad;
      const st = mk(pad * 2 + tw, baseY - top + 3), sg = st.getContext('2d');
      for (const c of clumps) sg.drawImage(c.sp.inside, cx + c.dx - c.sp.half - left, cy + c.dy - c.sp.half - top);
      if (!isBush) {
        const x0 = cx - (tw >> 1);
        for (let y = baseY; y >= cy; y--) {
          for (let k = 0; k < tw; k++) {
            sg.fillStyle = isBirch ? (k === 0 ? bark[1] : bark[0]) : (k === 0 ? bark[2] : k === tw - 1 ? bark[0] : bark[1]);
            sg.fillRect(x0 + k - left, y - top, 1, 1);
          }
          if (isBirch && rand() < 0.22) { sg.fillStyle = bark[2]; sg.fillRect(x0 + Math.floor(rand() * tw) - left, y - top, 1, 1); }
        }
        sg.fillStyle = bark[0]; sg.fillRect(x0 - 1 - left, baseY - top, 1, 1); sg.fillRect(x0 + tw - left, baseY - top, 1, 1);
        if (!isBirch) {
          sg.fillStyle = bark[1];
          const by = cy + Math.round(R0 * 0.3), len = Math.round(R0 * 0.45);
          for (let i = 1; i <= len; i++) { sg.fillRect(x0 - i - left, by - Math.round(i * 0.8) - top, 1, 1); sg.fillRect(x0 + tw - 1 + i - left, by - Math.round(i * 0.7) - 2 - top, 1, 1); }
        }
      }
      const pr = isBirch ? [2.0, 1.8, 0.3] : isBush ? [1.4, 1.0, 0.35] : [2.2, 2.2, 0.35];
      const dd = dyn(pr[1], pr[2]);
      return { type: 'leafy', cx: cx, cy: cy, baseY: baseY, R: R0, st: st, sx: left, sy: top, clumps: clumps, push: pr[0], k: dd.k, c: dd.c, lean: 0, vel: 0, shadowR: R0 * 0.95 };
    };
    const makePine = (x, baseY, sc, haze) => {
      const pal = hazePal(P.pine, haze), bark = hazeArr(P.bark, haze);
      const Ht = Math.round(80 * sc), tw = Math.max(1, Math.round(3 * sc)), cx = Math.round(x);
      const nT = Ht > 50 ? 8 : 6, start = Ht * 0.16, step = (Ht - start) / nT, th = step * 2.0, tiers = [];
      for (let i = 0; i < nT; i++) {
        const bottomY = baseY - start - i * step, topY = Math.round(bottomY - th);
        tiers.push({ sp: tierSprite(2 + Ht * 0.24 * (1 - i / nT), th, pal), top: topY, hf: Math.min(1, (baseY - (topY + th * 0.5)) / Ht), w: 1 / 3 + (2 / 3) * (i / (nT - 1)), ox: 0, oy: 0 });
      }
      const dd = dyn(2.8, 0.22);
      return { type: 'pine', cx: cx, baseY: baseY, Ht: Ht, tw: tw, bark: bark, tiers: tiers, trunkTop: Math.round(baseY - Ht * 0.85), push: 3.6, k: dd.k, c: dd.c, lean: 0, vel: 0, shadowR: Ht * 0.24 };
    };

    /* ---------- piksel karakter sprite'ları ---------- */
    const CAT_SIT = ['b.....b', 'bb...bb', 'bbbbbbd', 'bebbbed', 'bbbpbbd', '.bbbbd.', '.bwwbd.', 'bbwwbdd', '.w.b.w.'];
    const CAT_BLINK = CAT_SIT.map((r, i) => i === 3 ? 'bdbbbdd' : r);
    const CAT_HEAD = CAT_SIT.slice(0, 5);
    const CAT_SLEEP = ['.b.b.....', '.bbbbddd.', 'bdbdbbbdd', 'bbbbbbbbd', '.dddddddd'];
    const CAT_WALK_A = ['.......b.b.', '.......bbbb', 'd......bebp', '.dbbbbbbbb.', '..bbbbbbbb.', '..bwbbbbwb.', '..b.b..b.b.'];
    const CAT_WALK_B = CAT_WALK_A.slice(0, 6).concat(['...b.b..b.b']);
    const spriteCache = {};
    const sprite = (rows, pal, flip) => {
      const key = rows.join('|') + pal.id + (flip ? 'f' : '');
      if (spriteCache[key]) return spriteCache[key];
      const w = rows[0].length, h = rows.length, c = mk(w, h), g = c.getContext('2d');
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const ch = rows[y][flip ? w - 1 - x : x];
        if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); }
      }
      spriteCache[key] = c;
      return c;
    };
    const CATS = {
      orange: { id: 'o', b: '#E39A4A', d: '#A9622A', w: '#F6E7CF', e: '#2A2A1E', p: '#E58A9A' },
      white: { id: 'w', b: '#ECE6DC', d: '#BDB4A6', w: '#FFFFFF', e: '#3A6B8A', p: '#E58A9A' },
      black: { id: 'k', b: '#2E2B38', d: '#1A1820', w: '#4C4858', e: '#E2C84A', p: '#C0607A' },
      gray: { id: 'g', b: '#8E909C', d: '#62646F', w: '#C9CBD3', e: '#6A9A3A', p: '#E58A9A' },
      cream: { id: 'c', b: '#E8CDA0', d: '#B8945F', w: '#FBF1DE', e: '#3B5A2A', p: '#E58A9A' }
    };

    /* ---------- dünya kurulumu ---------- */
    let seamTrees = [];
    const placeTrees = () => {
      trees = [];
      for (let x = -10; x < WW + 10; x += 12 + rand() * 16) {
        const y = HZ + 2 + Math.round(rand() * 6), sc = 0.45 + rand() * 0.14;
        trees.push(rand() < 0.38 ? makePine(x, y, sc * 0.95, 0.5) : makeLeafy(x, y, sc, 'oak', 0.5));
      }
      for (let x = 20; x < WW; x += 40 + rand() * 34) {
        const y = 90 + Math.round(rand() * 8), sc = 0.62 + rand() * 0.14, r = rand();
        if (x > 462 && x < 642) continue;
        if (x > 1830 && x < 1990) continue;
        if (x > 2150 && x < 2280) continue;
        if (x > 2430 && x < 2590) continue;
        if (x > 2730 && x < 2890) continue;
        if (x > 3030 && x < 3190) continue;
        trees.push(r < 0.35 ? makePine(x, y, sc, 0.22) : makeLeafy(x, y, sc, r < 0.55 ? 'birch' : 'oak', 0.22));
      }
      trees.push(makePine(305, 118, 0.95, 0));
      trees.push(makeLeafy(1446, 128, 1.15, 'blossom', 0));
      trees.push(makeLeafy(1240, 116, 0.9, 'birch', 0));
      trees.push(makePine(404, 126, 1.0, 0));
      trees.push(makeLeafy(1290, 122, 1.0, 'oak', 0));
      trees.push(makeLeafy(992, 124, 0.95, 'oak', 0));
      trees.push(makeLeafy(978, 150, 1.0, 'bush', 0));
      trees.push(makePine(1006, 196, 1.3, 0));
      trees.push(makeLeafy(706, 124, 0.95, 'oak', 0));
      trees.push(makeLeafy(1582, 118, 1.0, 'oak', 0));
      trees.push(makePine(1730, 120, 1.0, 0));
      trees.push(makeLeafy(1816, 120, 0.95, 'birch', 0));
      trees.push(makePine(2004, 122, 0.95, 0));
      trees.push(makeLeafy(40, 120, 0.95, 'oak', 0));
      trees.push(makeLeafy(2112, 118, 1.0, 'blossom', 0));
      trees.push(makePine(2318, 120, 1.0, 0));
      trees.push(makeLeafy(2134, 150, 0.95, 'bush', 0));
      trees.push(makeLeafy(2296, 150, 1.0, 'bush', 0));
      trees.push(makeLeafy(2100, 198, 1.4, 'oak', 0));
      trees.push(makePine(2344, 196, 1.25, 0));
      trees.push(makeLeafy(2416, 118, 0.95, 'birch', 0));
      trees.push(makePine(2608, 120, 1.0, 0));
      trees.push(makeLeafy(2432, 150, 0.95, 'bush', 0));
      trees.push(makeLeafy(2588, 150, 0.95, 'bush', 0));
      trees.push(makeLeafy(2642, 198, 1.35, 'oak', 0));
      trees.push(makeLeafy(2718, 120, 1.0, 'blossom', 0));
      trees.push(makeLeafy(2902, 120, 0.95, 'birch', 0));
      trees.push(makeLeafy(2734, 150, 0.95, 'bush', 0));
      trees.push(makeLeafy(2888, 150, 0.95, 'bush', 0));
      [[150, 146, 1.0], [688, 150, 1.1], [1304, 150, 1.0], [1600, 150, 1.0], [372, 150, 0.9], [1746, 152, 1.0], [1822, 148, 0.95], [1998, 148, 0.95]].forEach((b) => trees.push(makeLeafy(b[0], b[1], b[2], 'bush', 0)));
      trees.push(makeLeafy(410, 198, 1.45, 'oak', 0));
      trees.push(makePine(700, 194, 1.3, 0));
      trees.push(makeLeafy(1306, 198, 1.5, 'oak', 0));
      trees.push(makePine(20, 194, 1.25, 0));
      trees.push(makeLeafy(1618, 198, 1.4, 'oak', 0));
      // Kesim noktasının üstüne düşen ağaç ikiye bölünmesin: dünyadan çıkar, ek yerini çerçeve ağaçları örter.
      const cuts = [420, 710, 1300, 1600, 1760, 2060, 2660];
      trees = trees.filter((it) => { const w = (it.R || it.Ht * 0.3) + 2; return cuts.every((c) => Math.abs(it.cx - c) > w); });
      seamTrees = SEGS.slice(1).flatMap((g) => [makeLeafy(g.v0 - 4, 150, 1.0, 'bush', 0), makeLeafy(g.v0 + 2, 198, 1.45, 'oak', 0)]);
      tufts = [];
      for (let i = 0; i < 360; i++) {
        const x = rand() * WW, y = HZ + 12 + rand() * (WH - HZ - 12);
        if (Math.abs(y - pathY(x)) < 7) continue;
        if (((x - 1146) / 80) ** 2 + ((y - 122) / 23) ** 2 < 1) continue;
        if (x > 470 && x < 638 && y > 106 && y < 146) continue;
        if (x > 1846 && x < 1974 && y > 106 && y < 146) continue;
        if (x > 2160 && x < 2264 && y > 104 && y < 148) continue;
        if (x > 2450 && x < 2570 && y > 96 && y < 148) continue;
        if (x > 2760 && x < 2860 && y > 100 && y < 148) continue;
        if (x > 3060 && x < 3160 && y > 100 && y < 148) continue;
        if (((x - 246) / 50) ** 2 + ((y - 136) / 15) ** 2 < 1) continue;
        if (x > 72 && x < 112 && y > 110 && y < 132) continue;
        if (x > 1652 && x < 1716 && y > 126 && y < 150) continue;
        if (x > 792 && x < 916 && y > 108 && y < 150) continue;
        const nb = 3 + Math.floor(rand() * 3), blades = [];
        for (let j = 0; j < nb; j++) blades.push({ x: j - (nb >> 1), h: 2 + Math.floor(rand() * 3), col: P.tuft[Math.floor(rand() * 3)], flex: 0.7 + rand() * 0.6 });
        tufts.push({ x: Math.round(x), baseY: Math.round(y), blades: blades, amp: 0 });
      }
    };

    const POND = { cx: 1146, cy: 122, rx: 72, ry: 18 };
    const FLOOR = { x0: 477, x1: 627, y0: 110, y1: 140, cols: 10, rows: 5 };
    const BARN = { cx: 1910, x0: 1854, x1: 1966, y0: 115, y1: 140 };
    const JAR = { cx: 2210, x0: 2188, x1: 2232, top: 94, base: 137, line: 103 };
    const STAND = { x0: 2174, x1: 2246, y0: 137, y1: 142 };
    const NEKO_BOARD = { cx: 2510, x0: 2480, y0: 95, cell: 8, cols: 5, rows: 5 };

    const buildBg = () => {
      const c = mk(WW, WH), g = c.getContext('2d'), img = g.createImageData(WW, WH), d = img.data;
      const put = (x, y, col) => { if (x < 0 || y < 0 || x >= WW || y >= WH) return; const i = (y * WW + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; };
      const nearHill = rgb('#2C3B3F');
      for (let x = 0; x < WW; x++) {
        const r = Math.round(HZ - 4 - 2 * Math.sin(x * 0.04) - Math.sin(x * 0.11 + 2));
        for (let y = r; y < HZ; y++) put(x, y, nearHill);
      }
      const gr = P.ground.map(rgb), sL = rgb(P.speckL), sD = rgb(P.speckD);
      for (let y = HZ; y < WH; y++) {
        const band = (y - HZ) / (WH - HZ) * 2, i0 = Math.min(Math.floor(band), 1), fr = band - i0;
        for (let x = 0; x < WW; x++) {
          let col = fr > bay(x, y) ? gr[i0 + 1] : gr[i0];
          const r = rand(); if (r < 0.035) col = sL; else if (r < 0.06) col = sD;
          put(x, y, col);
        }
      }
      const dt = P.dirt.map(rgb);
      for (let y = 120; y < 152; y++) for (let x = 190; x < 300; x++) {
        const e = ((x - 246) / 50) ** 2 + ((y - 136) / 15) ** 2;
        if (e < 1 && (e < 0.6 || bay(x, y) > e)) put(x, y, rand() < 0.15 ? dt[1] : dt[0]);
      }
      for (let x = 0; x < WW; x++) {
        const py = pathY(x);
        for (let dy = -4; dy <= 4; dy++) {
          const y = py + dy, a = Math.abs(dy);
          if (a === 4) { if (rand() < 0.5) put(x, y, sD); continue; }
          put(x, y, a === 3 ? (dy > 0 ? dt[2] : dt[1]) : (rand() < 0.14 ? dt[1] : dt[0]));
        }
      }
      const w0 = rgb('#1C4663'), w1 = rgb('#2A6584'), w2 = rgb('#3A7E9C'), st0 = rgb('#5D5A57'), st1 = rgb('#86817A');
      for (let y = POND.cy - POND.ry - 4; y <= POND.cy + POND.ry + 4; y++) for (let x = POND.cx - POND.rx - 6; x <= POND.cx + POND.rx + 6; x++) {
        const e = Math.sqrt(((x - POND.cx) / POND.rx) ** 2 + ((y - POND.cy) / POND.ry) ** 2);
        if (e <= 1) put(x, y, e < 0.55 ? w0 : e < 0.85 ? (bay(x, y) < (e - 0.55) / 0.3 ? w1 : w0) : (bay(x, y) < (e - 0.85) / 0.15 ? w2 : w1));
        else if (e <= 1.1) put(x, y, (x + y) % 3 === 0 ? st1 : st0);
      }
      const lily = rgb('#3F7A3A'), lilyD = rgb('#2C5A2A');
      [[1108, 114], [1126, 131], [1180, 112], [1170, 133]].forEach((l) => {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.abs(dx) + Math.abs(dy) * 2 <= 3 && !(dx === 1 && dy === -1)) put(l[0] + dx, l[1] + dy, dy === 1 ? lilyD : lily);
      });
      const fl = rgb('#1C1626'), flE = rgb('#0E0B14'), flL = rgb('#2C2340');
      for (let y = FLOOR.y0 - 1; y <= FLOOR.y1 + 2; y++) for (let x = FLOOR.x0 - 1; x <= FLOOR.x1 + 1; x++) {
        put(x, y, y > FLOOR.y1 ? (y === FLOOR.y1 + 1 ? flL : flE) : (x === FLOOR.x0 - 1 || x === FLOOR.x1 + 1 || y === FLOOR.y0 - 1) ? flE : fl);
      }
      // Up or Oops ahşap çiftlik sahnesi
      const wA = rgb('#8C633B'), wB = rgb('#7B5532'), wC = rgb('#644326'), wE = rgb('#3D2716'), wH = rgb('#A87B4C');
      for (let y = BARN.y0 - 1; y <= BARN.y1 + 2; y++) for (let x = BARN.x0 - 1; x <= BARN.x1 + 1; x++) {
        if (y === BARN.y0 - 1 || x === BARN.x0 - 1 || x === BARN.x1 + 1 || y === BARN.y1 + 2) put(x, y, wE);
        else if (y === BARN.y1 + 1) put(x, y, wC);
        else if (y === BARN.y0) put(x, y, wH);
        else if ((y - BARN.y0) % 5 === 0) put(x, y, wC);
        else put(x, y, ((Math.floor((y - BARN.y0) / 5) + Math.floor((x - BARN.x0) / 18)) % 2 === 0) ? wA : wB);
      }
      // Tombul Kavanoz: tahta sehpa ve çevresinde çayır çiçekleri
      const pA = rgb('#B5834F'), pB = rgb('#9C6C3D'), pE = rgb('#4A2E18'), pH = rgb('#D7A56A');
      for (let y = STAND.y0 - 1; y <= STAND.y1 + 1; y++) for (let x = STAND.x0 - 1; x <= STAND.x1 + 1; x++) {
        if (y === STAND.y0 - 1 || x === STAND.x0 - 1 || x === STAND.x1 + 1 || y === STAND.y1 + 1) put(x, y, pE);
        else if (y === STAND.y0) put(x, y, pH);
        else put(x, y, (Math.floor((x - STAND.x0) / 12) % 2 === 0) ? pA : pB);
      }
      for (const lx of [STAND.x0 + 4, STAND.x1 - 5]) for (let y = STAND.y1 + 2; y <= STAND.y1 + 5; y++) { put(lx, y, pE); put(lx + 1, y, pB); }
      const fls = ['#F7C8D9', '#FFE07A', '#F3ECDD', '#C9B7FF'].map(rgb), stem = rgb('#3F6B33');
      const frand = rng(2210);
      for (let i = 0; i < 26; i++) {
        const fx0 = Math.round(2150 + frand() * 120), fy0 = Math.round(112 + frand() * 34);
        if (fx0 > STAND.x0 - 3 && fx0 < STAND.x1 + 3 && fy0 > 100) continue;
        put(fx0, fy0 + 1, stem);
        put(fx0, fy0, fls[i % fls.length]);
        if (i % 3 === 0) { put(fx0 - 1, fy0, fls[i % fls.length]); put(fx0 + 1, fy0, fls[i % fls.length]); }
      }
      for (const it of trees) {
        const rx = Math.max(2, it.shadowR), ry = Math.max(1.5, rx * 0.28), ox = Math.round(it.cx - rx * 0.2);
        for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) > 1) continue;
          const x = ox + dx, y = it.baseY + dy;
          if (x < 0 || x >= WW || y < HZ || y >= WH) continue;
          const i = (y * WW + x) * 4; d[i] *= 0.72; d[i + 1] *= 0.72; d[i + 2] *= 0.72;
        }
      }
      g.putImageData(img, 0, 0);
      return c;
    };

    const buildSky = () => {
      const c = mk(VW, VH), g = c.getContext('2d'), img = g.createImageData(VW, VH), d = img.data;
      const put = (x, y, col) => { if (x < 0 || y < 0 || x >= VW || y >= VH) return; const i = (y * VW + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; };
      const sk = P.sky.map(rgb), hzS = OY + HZ, srand = rng(77);
      for (let y = 0; y < hzS; y++) {
        const f = Math.pow(y / Math.max(1, hzS - 1), 1.35) * (sk.length - 1), i0 = Math.min(Math.floor(f), sk.length - 2), fr = f - i0;
        for (let x = 0; x < VW; x++) put(x, y, fr > bay(x, y) ? sk[i0 + 1] : sk[i0]);
      }
      stars = [];
      const sc = rgb('#E9E6FF'), sc2 = rgb('#8D93C6');
      for (let i = 0; i < VW * hzS * 0.004; i++) {
        const x = Math.floor(srand() * VW), y = Math.floor(srand() * hzS * 0.62);
        put(x, y, srand() < 0.3 ? sc : sc2);
        if (srand() < 0.12) stars.push({ x: x, y: y, ph: srand() * TAU });
      }
      const mx = Math.round(VW * 0.78), my = OY + 20, moon = rgb('#F4EBD0'), moonD = rgb('#D8CBA6'), halo = rgb('#4A4C78');
      for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
        const dd = Math.hypot(dx, dy);
        if (dd <= 6.5) put(mx + dx, my + dy, (dx > 1 && dy > -2 && dd > 3.5) || (dx === -2 && dy === 1) ? moonD : moon);
        else if (dd <= 11 && bay(mx + dx, my + dy) < (11 - dd) / 6) put(mx + dx, my + dy, halo);
      }
      g.putImageData(img, 0, 0);
      return c;
    };

    const buildHills = () => {
      const w = Math.ceil((WW - VW) * 0.35) + VW + 4, h = 34, c = mk(w, h), g = c.getContext('2d');
      const h1 = '#2A2F4E', h2 = '#323B58';
      for (let x = 0; x < w; x++) {
        const r1 = Math.round(10 + 5 * Math.sin(x * 0.021) + 3 * Math.sin(x * 0.057 + 1.3));
        g.fillStyle = h1; g.fillRect(x, r1, 1, h - r1);
        const r2 = Math.round(20 + 3 * Math.sin(x * 0.035 + 2) + 2 * Math.sin(x * 0.09));
        g.fillStyle = h2; g.fillRect(x, r2, 1, h - r2);
      }
      return c;
    };

    /* ---------- oyuncu ---------- */
    const player = { x: 44, dir: 1, target: 44, hold: 0, walkT: 0, moving: false, v: 0, trip: 0, fk: 1 };
    const walkTo = (x) => { player.hold = 0; player.target = clamp(x, 16, VIS_W - 16); player.trip = Math.abs(player.target - player.x); };

    /* ---------- Kulübe (Hakkımda) ve posta kutusu (İletişim) ---------- */
    const home = { smokeT: 0 };
    const drawCabin = () => {
      const x0 = 78, y1 = 128;
      for (let r = 0; r < 12; r++) { const y = y1 - 1 - r; R(x0, y, 29, 1, r % 2 ? '#6B4A2E' : '#7E5A38'); R(x0 - 1, y, 1, 1, '#4A3220'); R(x0 + 29, y, 1, 1, '#4A3220'); }
      R(x0 + 21, y1 - 26, 3, 8, '#5E5A5E'); R(x0 + 21, y1 - 26, 3, 1, '#7A767A');
      for (let r = 0; r < 12; r++) {
        const half = 17 - Math.round(r * 1.35);
        if (half < 1) break;
        R(x0 + 14 - half, y1 - 13 - r, half * 2 + 1, 1, r === 0 ? '#5A2A26' : (r % 3 === 0 ? '#7A3A32' : '#8E4A3A'));
      }
      R(x0 + 4, y1 - 9, 6, 9, '#3B2616'); R(x0 + 8, y1 - 5, 1, 1, '#E7B35A');
      R(x0 + 16, y1 - 9, 8, 5, '#2A1A10'); R(x0 + 17, y1 - 8, 6, 3, '#FFC870'); R(x0 + 19, y1 - 8, 1, 3, '#7A4A20'); R(x0 + 17, y1 - 7, 6, 1, '#7A4A20');
      R(x0 + 3, y1, 8, 1, '#5A5458');
    };
    const drawMailbox = () => {
      R(1658, 134, 1, 14, '#5A3F2A'); R(1650, 134, 14, 4, '#B89A6A'); R(1664, 135, 1, 2, '#B89A6A'); R(1651, 135, 10, 1, '#8A6E46');
      R(1694, 136, 2, 10, '#5A3F2A');
      R(1690, 130, 10, 6, '#C9473F'); R(1691, 129, 8, 1, '#E05A4E'); R(1692, 132, 6, 1, '#5A1E1A'); R(1690, 135, 10, 1, '#8E2E28');
      if (Math.sin(t * 0.8) > 0.3) { R(1700, 125, 1, 6, '#3B2A1C'); R(1701, 125, 3, 2, '#FFE14F'); }
      else { R(1700, 131, 1, 1, '#3B2A1C'); R(1701, 131, 3, 1, '#FFE14F'); }
      R(1714, 124, 1, 24, '#2E2E3A'); R(1712, 122, 5, 2, '#2E2E3A'); R(1713, 124, 3, 2, '#FFE2A0');
    };

    /* ---------- CozyCamp ---------- */
    const camp = { fx: 246, fy: 136, flick: [3, 4, 5, 6, 5, 4, 3], flickT: 0, sparkT: 0, smokeT: 0, steamT: 0, flies: [] };
    for (let i = 0; i < 16; i++) camp.flies.push({ x0: 150 + rand() * 210, y0: 96 + rand() * 46, ph: rand() * TAU, sp: 0.4 + rand() * 0.5 });
    const tentSprite = (() => {
      const w = 33, h = 20, c = mk(w, h), g = c.getContext('2d');
      for (let r = 0; r < 18; r++) {
        const half = Math.round(r * 0.88), y = r + 1;
        for (let x = 16 - half; x <= 16 + half; x++) {
          let col = x < 16 ? '#B9A177' : '#8E7A58';
          if (x === 16 - half || x === 16 + half) col = '#5E4E38';
          if (r > 7 && Math.abs(x - 16) <= Math.round((r - 7) * 0.55)) col = r > 13 ? '#E09A4E' : '#3A2416';
          g.fillStyle = col; g.fillRect(x, y, 1, 1);
        }
      }
      g.fillStyle = '#5E4E38'; g.fillRect(16, 0, 1, 2); g.fillRect(0, 19, 1, 1); g.fillRect(32, 19, 1, 1);
      return c;
    })();
    const drawMonkSit = (x, y) => {
      const br = Math.sin(t * TAU / 5) > 0 ? 0 : 1;
      R(x - 6, y - 2, 13, 2, '#A5561C'); R(x - 5, y - 3, 11, 1, '#D9822B');
      R(x - 4, y - 8 + br, 8, 5 - br, '#D9822B'); R(x + 2, y - 8 + br, 2, 5 - br, '#A5561C');
      for (let i = 0; i < 5 - br; i++) R(x - 3 + i, y - 8 + br + i, 1, 1, '#8E3B1F');
      R(x - 1, y - 5, 2, 1, '#E2B08A');
      const top = y - 13 + br;
      R(x - 1, top, 3, 1, '#E2B08A'); R(x - 2, top + 1, 5, 3, '#E2B08A'); R(x + 2, top + 1, 1, 3, '#B98463'); R(x - 1, top + 4, 3, 1, '#B98463');
      R(x - 1, top + 2, 1, 1, '#5A3A2A'); R(x + 1, top + 2, 1, 1, '#5A3A2A');
    };
    const monk2 = { x: 292, y: 146, dir: -1 };

    /* ---------- Cozy Camp dostları: tilki, tavşan, baykuş + gökte süzülen ada ---------- */
    const FOX = { id: 'fx', b: '#D9752E', d: '#9C4A1C', w: '#F6E7CF', e: '#2A1A12', p: '#2A1A12' };
    const RAB = { id: 'rb', b: '#C9B8A6', d: '#9C8A78', w: '#FFFFFF', e: '#2A1A12', p: '#E58A9A' };
    const OWL = { id: 'ow', b: '#8A6A44', d: '#B89A6A', w: '#F3ECDD', e: '#2A1A12', p: '#E7B35A' };
    const RAB_A = ['.....bb', '....bb.', '...bbbb', '..bbbeb', 'wbbbbbp', 'bbbbbb.', '.b..bb.'];
    const RAB_B = RAB_A.slice(0, 6).concat(['bb...b.']);
    const OWL_O = ['b....b', 'bbbbbb', 'wwbbww', 'webbew', 'bbppbb', 'bddddb', '.dddd.', '.p..p.'];
    const OWL_C = OWL_O.map((r, i) => i === 3 ? 'wbbbbw' : r);
    const fox = { x: 266, y: 141, pal: FOX, ph: 0.7 };
    const rabbit = { x: 214, y: 150, dir: 1, tx: 214, ty: 150, hopT: 0, wait: 1.5, sx: 214, sy: 150 };
    const owl = { x: 322, y: 135, look: 0 };
    const drawFox = () => {
      ctx.drawImage(sprite(((t + fox.ph * 3) % 5) < 0.15 ? CAT_BLINK : CAT_SIT, FOX, false), fox.x - 3, fox.y - 9);
      const a = Math.sin(t * 1.3 + fox.ph) * 1.2;
      for (let k = 0; k < 6; k++) {
        const tx = fox.x + 4 + k, ty = fox.y - 1 - Math.round(k * k * 0.12 + k * a * 0.2);
        R(tx, ty, 1, 2, k >= 4 ? FOX.w : FOX.d);
      }
    };
    const drawRabbit = () => {
      const r = rabbit, hop = r.hopT > 0 ? Math.round(4 * Math.sin(Math.PI * (1 - r.hopT / 0.35))) : 0;
      const nib = r.hopT <= 0 && Math.sin(t * 9) > 0.6 ? 1 : 0;
      ctx.drawImage(sprite(r.hopT > 0 ? RAB_B : RAB_A, RAB, r.dir < 0), Math.round(r.x - 3), Math.round(r.y - 7 - hop + nib));
    };
    const drawOwl = () => {
      R(owl.x - 4, owl.y - 6, 9, 6, '#5A3F2A'); R(owl.x - 4, owl.y - 6, 9, 1, '#8A6A44'); R(owl.x - 2, owl.y - 6, 5, 1, '#B89A6A'); R(owl.x + 4, owl.y - 5, 1, 5, '#3B291C');
      ctx.drawImage(sprite((t % 4.2) < 0.18 ? OWL_C : OWL_O, OWL, owl.look > 0), owl.x - 3, owl.y - 14);
    };
    const drawIsland = () => {
      const cx = Math.round(islandX()), cy = Math.round(32 + Math.sin(t * 0.6) * 1.5);
      if (cx < camX - 40 || cx > camX + VW + 40) return;
      for (let r = 0; r < 9; r++) { const hw = Math.max(1, 16 - Math.round(r * 1.8)); R(cx - hw, cy + 2 + r, hw * 2 + 1, 1, r < 2 ? '#665140' : (r % 2 ? '#4E3D2F' : '#5A4636')); }
      R(cx - 17, cy, 35, 2, '#5E9142'); R(cx - 15, cy - 1, 31, 1, '#69964B'); R(cx - 12, cy + 2, 4, 1, '#426D3E');
      R(cx - 10, cy - 7, 1, 6, '#3B291C'); R(cx - 13, cy - 10, 7, 3, '#426D3E'); R(cx - 12, cy - 11, 5, 1, '#5E9142');
      for (let r = 0; r < 5; r++) R(cx + 4 - r, cy - 2 - r, r * 2 + 1, 1, r === 4 ? '#8E7A58' : '#B9A177');
      R(cx + 4, cy - 3, 1, 2, '#3A2416');
      R(cx - 3, cy - 2, 3, 1, '#6A4630');
      const f = Math.floor(t * 8) % 2;
      R(cx - 2, cy - 3 - f, 1, 1 + f, '#FFA53A'); R(cx - 2, cy - 4 - f, 1, 1, '#FFE38A');
      if (fx() < 0.04) parts.push({ k: 'spark', x: cx - 2, y: cy - 5, vx: fx() * 4 - 2, vy: -6, life: 0.8, max: 0.8 });
    };
    let celebT = 0;
    const islandX = () => 246 + (camX + VW * 0.5 - 246) * 0.3;
    const drawMonkStand = (m) => {
      const x = m.x, y = m.y, sw = Math.round(2.2 * Math.sin(t * 2.2));
      R(x - 3, y - 11, 6, 10, '#D9822B'); R(x + 1, y - 11, 2, 10, '#A5561C'); R(x - 3, y - 1, 6, 1, '#7A3A16');
      for (let i = 0; i < 6; i++) R(x - 2 + Math.floor(i * 0.8), y - 11 + i, 1, 1, '#8E3B1F');
      const top = y - 16;
      R(x - 1, top, 3, 1, '#E2B08A'); R(x - 2, top + 1, 5, 3, '#E2B08A'); R(x + 2, top + 1, 1, 3, '#B98463');
      R(x - 2 + (m.dir < 0 ? 0 : 3), top + 2, 1, 1, '#5A3A2A');
      const hx0 = x + 3 * m.dir, tipX = x + (6 + sw) * m.dir;
      for (let i = 0; i <= 7; i++) R(hx0 + (tipX - hx0) * i / 7, y - 8 + i, 1, 1, '#6B4A2E');
      R(tipX - 1, y - 1, 3, 1, '#C9A35A'); R(tipX - 1, y, 3, 1, '#9C7A3A');
      R(hx0, y - 8, 1, 1, '#E2B08A');
      if (Math.abs(sw) >= 2 && fx() < 0.08) parts.push({ k: 'dust', x: tipX, y: y - 1, vx: m.dir * (6 + fx() * 6), vy: -4, life: 0.6, max: 0.6 });
    };
    const drawFire = () => {
      const x = camp.fx, y = camp.fy;
      R(x - 6, y - 1, 12, 2, '#3E2818'); R(x - 5, y - 2, 4, 1, '#6A4630'); R(x + 2, y - 2, 4, 1, '#6A4630');
      [[-8, 0], [-7, -2], [7, 0], [6, -2], [-4, 1], [4, 1]].forEach((s) => R(x + s[0], y + s[1], 2, 1, '#6E6A70'));
      for (let i = -3; i <= 3; i++) {
        const h = camp.flick[i + 3];
        for (let j = 0; j < h; j++) R(x + i, y - 3 - j, 1, 1, j < h * 0.4 ? '#F0612B' : j < h * 0.75 ? '#FFA53A' : '#FFE38A');
      }
      R(x - 5, y - 14, 1, 12, '#3B2A1C'); R(x + 5, y - 14, 1, 12, '#3B2A1C'); R(x - 5, y - 14, 11, 1, '#3B2A1C');
      R(x - 1, y - 13, 1, 2, '#2A2A30'); R(x - 2, y - 11, 4, 3, '#3E3F4A'); R(x - 2, y - 11, 4, 1, '#5A5C68'); R(x + 2, y - 10, 1, 1, '#3E3F4A');
    };

    /* ---------- Muchineko ---------- */
    const neko = {
      sitters: [{ x: 1416, y: 142, pal: CATS.orange, ph: 0.3 }, { x: 1464, y: 144, pal: CATS.white, ph: 2.1 }, { x: 1498, y: 140, pal: CATS.black, ph: 4.0 }],
      sleeper: { x: 1524, y: 133, pal: CATS.gray },
      walker: { x: 1378, y: 147, dir: 1, pal: CATS.cream, pause: 0 },
      kitten: { x: 1384, y: 132, pal: CATS.orange, jumpT: 0, next: 2 },
      fly: { x: 1384, y: 120 },
      petalT: 0, zT: 0
    };
    const drawCatSit = (c) => {
      const blink = ((t + c.ph * 3) % 4) < 0.16;
      ctx.drawImage(sprite(blink ? CAT_BLINK : CAT_SIT, c.pal, false), Math.round(c.x - 3), Math.round(c.y - 9));
      const a = Math.sin(t * 1.7 + c.ph) * 1.4;
      for (let k = 0; k < 5; k++) R(c.x + 4 + Math.round(k * 0.6 + (k > 2 ? a * 0.5 : 0)), c.y - 1 - Math.round(k * k * 0.22 + k * a * 0.25), 1, 1, c.pal.d);
    };
    const drawSleeper = (c) => {
      R(c.x - 6, c.y - 1, 13, 3, '#9C3D64'); R(c.x - 6, c.y + 1, 13, 1, '#6E2848'); R(c.x - 7, c.y - 1, 1, 1, '#E7B35A'); R(c.x + 7, c.y - 1, 1, 1, '#E7B35A');
      const br = Math.sin(t * TAU / 3.2) > 0 ? 0 : 1;
      ctx.drawImage(sprite(CAT_SLEEP, c.pal, false), c.x - 4, c.y - 6 + br);
    };
    const drawWalker = (c) => {
      const frame = c.pause > 0 ? 0 : Math.floor(t * 6) % 2;
      ctx.drawImage(sprite(frame ? CAT_WALK_B : CAT_WALK_A, c.pal, c.dir < 0), Math.round(c.x - 5), Math.round(c.y - 7));
    };
    const drawKitten = (c) => {
      const jp = c.jumpT > 0 ? Math.round(6 * Math.sin(Math.PI * (1 - c.jumpT / 0.5))) : 0;
      ctx.drawImage(sprite(CAT_SIT, c.pal, false), Math.round(c.x - 3), Math.round(c.y - 9 - jp));
    };
    const drawFly = () => {
      const f = neko.fly, up = Math.floor(t * 8) % 2;
      R(f.x, f.y, 1, 2, '#2A2230');
      R(f.x - 1, f.y - (up ? 1 : 0), 1, 1, '#FFE07A'); R(f.x + 1, f.y - (up ? 1 : 0), 1, 1, '#F6A6D8');
    };
    const drawLantern = () => {
      const x = 1496, y = 128;
      R(x, y - 18, 1, 18, '#3B291C'); R(x, y - 18, 6, 1, '#3B291C'); R(x + 5, y - 17, 1, 2, '#2A2A30');
      R(x + 4, y - 15, 3, 4, '#E0694E'); R(x + 5, y - 14, 1, 2, '#FFD39A'); R(x + 4, y - 15, 3, 1, '#7A2E28'); R(x + 4, y - 12, 3, 1, '#7A2E28');
    };

    /* ---------- Up or Oops: çiftlik sahnesi, UP/OOPS tabelası ve 4 hayvan ---------- */
    const barn = {
      cmd: 'up', cmdT: 1.8, pulse: 0, fakeIdx: -1, fakeT: 0, sparkT: 0.4,
      animals: [
        { kind: 'sheep', x: 1876, y: 134, ph: 0.0, hop: 0, crouch: 0, bang: 0 },
        { kind: 'rooster', x: 1898, y: 127, ph: 0.14, hop: 0, crouch: 0, bang: 0 },
        { kind: 'lion', x: 1922, y: 135, ph: 0.08, hop: 0, crouch: 0, bang: 0 },
        { kind: 'elephant', x: 1945, y: 129, ph: 0.2, hop: 0, crouch: 0, bang: 0 }
      ]
    };
    const flipBarnCmd = (byTap) => {
      barn.cmd = barn.cmd === 'up' ? 'oops' : 'up';
      barn.cmdT = 2.0 + fx() * 0.7;
      barn.pulse = 0.5;
      barn.fakeIdx = !byTap && fx() < 0.4 ? (1 + Math.floor(fx() * 3)) : -1;
      barn.fakeT = barn.fakeIdx >= 0 ? 0.55 : 0;
      for (let i = 0; i < barn.animals.length; i++) {
        const a = barn.animals[i];
        const act = i === barn.fakeIdx ? (barn.cmd === 'up' ? 'oops' : 'up') : barn.cmd;
        if (act === 'up') { a.hop = 0.56; a.crouch = 0; }
        else { a.crouch = 0.78; a.hop = 0; }
        if (i === barn.fakeIdx) a.bang = 0.65;
      }
      const col = barn.cmd === 'up' ? '#F4B942' : '#2BB3B1';
      const cnt = byTap ? 18 : 6;
      for (let i = 0; i < cnt; i++) {
        parts.push({ k: 'dot', c: i % 2 ? col : '#FFE9B0', x: BARN.cx + (fx() - 0.5) * (byTap ? 76 : 22), y: byTap ? 124 : 96, vx: (fx() - 0.5) * 28, vy: -14 - fx() * 18, g: 38, life: 0.8 + fx() * 0.4, max: 1.2 });
      }
    };
    const drawBarnBackdrop = () => {
      const x0 = BARN.x0, x1 = BARN.x1, yB = BARN.y0;
      // Arka çit direkleri ve yatay çıtalar
      R(x0 + 2, yB - 6, x1 - x0 - 4, 1, '#7B5532');
      R(x0 + 2, yB - 3, x1 - x0 - 4, 1, '#644326');
      for (let px = x0 + 2; px <= x1 - 2; px += 14) {
        R(px, yB - 8, 2, 8, '#5A3B22');
        R(px, yB - 8, 1, 8, '#8C633B');
      }
      // İki yanda ahşap festival direkleri + sıcak fenerler
      for (const px of [x0, x1 - 2]) {
        R(px, 84, 3, yB - 83, '#4E331D');
        R(px, 84, 1, yB - 83, '#7E5A38');
        R(px - 1, 83, 5, 2, '#644326');
        R(px, 86, 3, 3, '#FFE08A');
        R(px + 1, 87, 1, 1, '#FFFFFF');
      }
      // Sarkan üçgen festival flamaları
      const flags = ['#F4B942', '#2BB3B1', '#F3ECDD', '#E86A5A'];
      const span = x1 - x0 - 4;
      for (let i = 0; i <= span; i++) {
        const u = i / span, fx0 = x0 + 2 + i, fy0 = 86 + Math.round(Math.sin(Math.PI * u) * 8);
        R(fx0, fy0, 1, 1, '#3A281A');
        if (i > 4 && i < span - 4 && i % 7 === 0) {
          const fc = flags[Math.floor(i / 7) % flags.length];
          const sw = Math.round(Math.sin(t * 2.4 + i * 0.2) * 0.6);
          R(fx0 - 1, fy0 + 1, 3, 1, fc);
          R(fx0 + sw, fy0 + 2, 2, 1, fc);
          R(fx0 + sw, fy0 + 3, 1, 1, fc);
        }
      }
      // Ortadaki UP / OOPS komut tabelası
      const sx = BARN.cx, sy = 96;
      const isUp = barn.cmd === 'up';
      const pop = barn.pulse > 0 ? Math.round(Math.sin(barn.pulse * Math.PI * 2)) : 0;
      const by = sy - 7 - pop;
      R(sx - 1, sy + 5, 3, yB - sy - 4, '#5A3B22');
      R(sx - 1, sy + 5, 1, yB - sy - 4, '#8C633B');
      R(sx - 13, by - 1, 27, 13, '#3D2716');
      R(sx - 12, by, 25, 11, '#F6EDD9');
      R(sx - 12, by, 25, 1, '#FFFFFF');
      const badge = isUp ? '#F4B942' : '#2BB3B1';
      const badgeD = isUp ? '#C68A1E' : '#1B8280';
      R(sx - 10, by + 2, 21, 7, badge);
      R(sx - 10, by + 8, 21, 1, badgeD);
      // Yukarı (UP ▲) veya Aşağı (OOPS ▼) piksel ok + kısa çubuklar
      if (isUp) {
        // ▲ ok ortada
        R(sx, by + 3, 1, 1, '#141A30');
        R(sx - 1, by + 4, 3, 1, '#141A30');
        R(sx - 2, by + 5, 5, 1, '#141A30');
        R(sx - 3, by + 6, 7, 1, '#141A30');
        // sol-sağ küçük UP vurgu noktaları
        R(sx - 8, by + 4, 2, 3, '#141A30');
        R(sx + 7, by + 4, 2, 3, '#141A30');
      } else {
        // ▼ ok ortada
        R(sx - 3, by + 3, 7, 1, '#141A30');
        R(sx - 2, by + 4, 5, 1, '#141A30');
        R(sx - 1, by + 5, 3, 1, '#141A30');
        R(sx, by + 6, 1, 1, '#141A30');
        // sol-sağ OOPS vurgu çizgileri
        R(sx - 8, by + 5, 3, 1, '#141A30');
        R(sx + 6, by + 5, 3, 1, '#141A30');
      }
    };
    const drawBarnAnimal = (a) => {
      const x = Math.round(a.x);
      const jumpH = a.hop > 0 ? Math.round(9 * Math.sin(Math.PI * (1 - a.hop / 0.56))) : 0;
      const cr = a.crouch > 0 ? Math.round(2 * Math.sin(Math.min(1, (0.78 - a.crouch) * 4) * Math.PI * 0.5)) : 0;
      const idle = (a.hop <= 0 && a.crouch <= 0 && Math.sin(t * 3.2 + a.ph * 12) > 0.65) ? 1 : 0;
      const y = Math.round(a.y) - jumpH;
      // Gölge
      const sw = jumpH > 3 ? 6 : 9;
      R(x - (sw >> 1), Math.round(a.y) + 1, sw, 1, 'rgba(20,14,10,0.38)');
      if (a.kind === 'sheep') {
        // Koyun + hasır şapka
        const legH = cr ? 1 : 3;
        R(x - 3, y - legH, 2, legH, '#2B2433'); R(x + 2, y - legH, 2, legH, '#2B2433');
        const by = y - legH - (cr ? 5 : 6) + idle;
        R(x - 5, by, 11, cr ? 5 : 6, '#F4EFE4');
        R(x - 4, by - 1, 9, 1, '#FFFFFF');
        R(x - 5, by + (cr ? 4 : 5), 11, 1, '#CFC7B8');
        // Koyu koyun yüzü ve pembe burun
        R(x - 3, by + 1, 6, 4, '#2A2334');
        R(x - 2, by + 2, 1, 1, '#FFFFFF'); R(x + 1, by + 2, 1, 1, '#FFFFFF');
        R(x - 1, by + 3, 2, 1, '#E88DA2');
        // Hasır şapka (zıplayınca hafif havalanır)
        const hy = by - 3 - (jumpH > 4 ? 1 : 0);
        R(x - 5, hy + 2, 11, 1, '#E8B84B');
        R(x - 3, hy, 7, 2, '#F4CB69');
        R(x - 3, hy + 1, 7, 1, '#C9473F');
      } else if (a.kind === 'rooster') {
        // Horoz: beyaz gövde, kırmızı ibik, sarı gaga, kanat çırpma
        const legH = cr ? 1 : 2;
        R(x - 2, y - legH, 1, legH, '#E89B35'); R(x + 1, y - legH, 1, legH, '#E89B35');
        const by = y - legH - (cr ? 4 : 5) + idle;
        R(x - 4, by, 8, cr ? 4 : 5, '#F5EFE2');
        R(x - 4, by + (cr ? 3 : 4), 8, 1, '#D1C4B2');
        // Kanatlar zıplarken yana açılır
        if (jumpH > 2) { R(x - 6, by + 1, 2, 2, '#E5D9C3'); R(x + 4, by + 1, 2, 2, '#E5D9C3'); }
        // Kuyruk
        R(x - 5, by - 1, 2, 2, '#4A6E5C');
        // Kafa & kırmızı ibik
        R(x, by - 3, 4, 3, '#F5EFE2');
        R(x + 1, by - 5, 3, 2, '#D9433E');
        R(x + 4, by - 2, 2, 1, '#F4B942');
        R(x + 2, by - 2, 1, 1, '#1A1418');
      } else if (a.kind === 'lion') {
        // Aslan: altın yele, sıcak gövde
        const legH = cr ? 1 : 3;
        R(x - 3, y - legH, 2, legH, '#C98A3A'); R(x + 2, y - legH, 2, legH, '#C98A3A');
        const by = y - legH - (cr ? 5 : 6) + idle;
        R(x - 4, by + 1, 9, cr ? 4 : 5, '#E8A948');
        // Yele
        R(x - 5, by - 2, 10, 6, '#9C4D1E');
        R(x - 4, by - 3, 8, 1, '#B35D28');
        // Yüz
        R(x - 3, by - 1, 6, 4, '#F4C16A');
        R(x - 2, by, 1, 1, '#241812'); R(x + 1, by, 1, 1, '#241812');
        R(x - 1, by + 1, 2, 1, '#6E3518');
        // Kulaklar
        R(x - 4, by - 3, 2, 1, '#E8A948'); R(x + 2, by - 3, 2, 1, '#E8A948');
      } else {
        // Fil: mavi-gri yuvarlak gövde, büyük kulaklar, sevimli hortum
        const legH = cr ? 1 : 3;
        R(x - 4, y - legH, 2, legH, '#6C84A2'); R(x + 2, y - legH, 2, legH, '#6C84A2');
        const by = y - legH - (cr ? 5 : 7) + idle;
        R(x - 5, by, 10, cr ? 5 : 7, '#8BA4C2');
        R(x - 4, by - 1, 8, 1, '#A6BED9');
        // Büyük kulaklar
        R(x - 7, by + 1, 2, 4, '#6C84A2'); R(x + 5, by + 1, 2, 4, '#6C84A2');
        R(x - 6, by + 2, 1, 2, '#D9A7B8'); R(x + 5, by + 2, 1, 2, '#D9A7B8');
        // Gözler & hortum (zıplarken kalkar)
        R(x - 2, by + 2, 1, 1, '#1A1C28'); R(x + 2, by + 2, 1, 1, '#1A1C28');
        if (jumpH > 2) { R(x, by + 2, 1, 3, '#A6BED9'); R(x + 1, by + 1, 1, 2, '#A6BED9'); }
        else { R(x, by + 3, 1, 4, '#7992B0'); R(x + 1, by + 6, 1, 1, '#7992B0'); }
      }
      if (a.bang > 0) {
        const ey = y - 15 - Math.round(Math.sin(a.bang * 14));
        R(x, ey, 1, 3, '#FFE14F'); R(x, ey + 4, 1, 1, '#FFE14F');
      }
    };


    /* ---------- Tombul Kavanoz: cam kavanozda düşüp kucaklaşan tombul dostlar ---------- */
    // Zincirin ilk altı dostu: Uğurcuk, Cik, Fındık, Diken, Vırak, Paytak (oyundaki renklerle).
    const TOMBUL = [
      { r: 3, c: '#E8423A', d: '#A82A26', k: 'lady' },
      { r: 4, c: '#FFD23F', d: '#C99A1C', k: 'chick' },
      { r: 5, c: '#B8B4C8', d: '#858199', k: 'mouse' },
      { r: 6, c: '#A86E45', d: '#6D4326', k: 'hedge' },
      { r: 7, c: '#5CC94A', d: '#3A8F2E', k: 'frog' },
      { r: 8, c: '#34477A', d: '#222F55', k: 'peng' }
    ];
    const OUTL = '#2A1A17';
    const friendSprite = (() => {
      const cache = {};
      return (tier, sleepy) => {
        const key = tier + (sleepy ? 's' : '');
        if (cache[key]) return cache[key];
        const T = TOMBUL[tier], r = T.r, pad = 3, n = 2 * (r + pad) + 1, c = mk(n, n), g = c.getContext('2d');
        const P0 = (x, y, col) => { g.fillStyle = col; g.fillRect(r + pad + x, r + pad + y, 1, 1); };
        const disc = (cx, cy, rr, col, ol) => {
          for (let y = -rr - 1; y <= rr + 1; y++) for (let x = -rr - 1; x <= rr + 1; x++) {
            const d = Math.hypot(x, y);
            if (d <= rr - 0.4) P0(cx + x, cy + y, col); else if (ol && d <= rr + 0.6) P0(cx + x, cy + y, ol);
          }
        };
        // kulaklar / dikenler gövdenin arkasında
        if (T.k === 'mouse') { disc(-r + 1, -r + 1, 2, '#9C98AE', OUTL); P0(-r + 1, -r + 1, '#F7A3B6'); disc(r - 1, -r + 1, 2, '#9C98AE', OUTL); P0(r - 1, -r + 1, '#F7A3B6'); }
        if (T.k === 'hedge') for (let a = -2.6; a <= -0.5; a += 0.42) { P0(Math.round(Math.cos(a) * (r + 1)), Math.round(Math.sin(a) * (r + 1)), '#6D4326'); P0(Math.round(Math.cos(a) * (r + 2)), Math.round(Math.sin(a) * (r + 2)), OUTL); }
        if (T.k === 'frog') { disc(-3, -r + 1, 2, T.c, OUTL); disc(3, -r + 1, 2, T.c, OUTL); }
        disc(0, 0, r, T.c, OUTL);
        // gölge ve parlaklık
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
          const d = Math.hypot(x, y);
          if (d > r - 0.4) continue;
          if (x + y > r * 0.9 && d > r - 1.6) P0(x, y, T.d);
        }
        P0(-Math.ceil(r * 0.45), -Math.ceil(r * 0.5), '#FFFFFF');
        if (r > 4) P0(-Math.ceil(r * 0.45) + 1, -Math.ceil(r * 0.5), 'rgba(255,255,255,0.55)');
        if (T.k === 'lady') { P0(0, -r + 1, OUTL); P0(-1, 1, OUTL); P0(1, -1, OUTL); }
        if (T.k === 'peng') for (let y = -1; y <= r - 1; y++) for (let x = -3; x <= 3; x++) if (Math.hypot(x, y - 1.5) < 3.6 && Math.hypot(x, y) <= r - 1) P0(x, y, '#FBF8F2');
        if (T.k === 'hedge') for (let y = -1; y <= r - 1; y++) for (let x = -3; x <= 3; x++) if (Math.hypot(x, y - 1) < 3.2) P0(x, y, '#F6DFB4');
        // yüz
        const ey = T.k === 'frog' ? -r + 1 : (r > 4 ? -1 : 0), ex = T.k === 'frog' ? 3 : Math.max(1, Math.round(r * 0.4));
        if (sleepy) { P0(-ex, ey, OUTL); P0(-ex + 1, ey, OUTL); P0(ex - 1, ey, OUTL); P0(ex, ey, OUTL); }
        else { P0(-ex, ey, OUTL); P0(ex, ey, OUTL); }
        if (r > 3) { P0(-ex - 1, ey + 2, '#FF7F93'); P0(ex + 1, ey + 2, '#FF7F93'); }
        if (T.k === 'chick' || T.k === 'peng') { P0(0, ey + 1, '#F58A1F'); if (r > 6) P0(0, ey + 2, '#F58A1F'); }
        else if (r > 4) P0(0, ey + 2, T.k === 'frog' ? '#2A6B22' : OUTL);
        if (T.k === 'peng') { for (let x = -r + 1; x <= r - 1; x++) P0(x, 2, x % 3 === 0 ? '#A82A26' : '#E04848'); }
        return (cache[key] = { cv: c, half: r + pad });
      };
    })();
    const jar = { balls: [], dropT: 1.4, aim: JAR.cx, next: 0, pulse: 0, warn: 0, clearT: 0, zT: 0, leafT: 0, seed: 7 };
    const nextTier = () => { const r = fx(); return r < 0.42 ? 0 : r < 0.75 ? 1 : 2; };
    const addFriend = (x, y, tier, vy) => jar.balls.push({ x: x, y: y, vx: 0, vy: vy || 0, tier: tier, age: 0, sq: 0 });
    [[2194, 3], [2204, 1], [2214, 4], [2226, 0], [2199, 2], [2222, 1], [2210, 0]].forEach((b, i) => addFriend(b[0], JAR.base - 8 - i * 3, b[1], 0));
    jar.next = nextTier();
    const sleepyFrog = { x: 2262, y: 147, tier: 4 };
    const chick = { x: 2160, y: 148, hopT: 0, next: 1.5, dir: 1 };
    const stepJar = (dt) => {
      const sub = 3, h = dt / sub, B = jar.balls;
      for (let s = 0; s < sub; s++) {
        for (const b of B) { b.vy += 150 * h; b.x += b.vx * h; b.y += b.vy * h; }
        for (let it = 0; it < 2; it++) {
          for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
            const a = B[i], b = B[j], ra = TOMBUL[a.tier].r, rb = TOMBUL[b.tier].r;
            let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
            const min = ra + rb + 0.3;
            if (d < min) {
              const push = (min - d) / 2; dx /= d; dy /= d;
              a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push;
              const rv = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy;
              if (rv < 0) { const imp = rv * 0.6; a.vx += dx * imp; a.vy += dy * imp; b.vx -= dx * imp; b.vy -= dy * imp; }
            }
          }
          for (const b of B) {
            const r = TOMBUL[b.tier].r;
            if (b.x < JAR.x0 + r) { b.x = JAR.x0 + r; b.vx = Math.abs(b.vx) * 0.3; }
            if (b.x > JAR.x1 - r) { b.x = JAR.x1 - r; b.vx = -Math.abs(b.vx) * 0.3; }
            if (b.y > JAR.base - r) { if (b.vy > 40) b.sq = 0.18; b.y = JAR.base - r; b.vy = -b.vy * 0.15; b.vx *= 0.86; }
          }
        }
      }
      for (const b of B) { b.vx *= 0.995; b.age += dt; if (b.sq > 0) b.sq -= dt; }
      // Aynı iki dost değince kucaklaşır, zincirdeki sonraki dost doğar.
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const a = B[i], b = B[j];
        if (a.tier !== b.tier || a.age < 0.25 || b.age < 0.25) continue;
        if (Math.hypot(b.x - a.x, b.y - a.y) > TOMBUL[a.tier].r * 2 + 1) continue;
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, T = TOMBUL[a.tier];
        jar.balls = B.filter((q) => q !== a && q !== b);
        for (let k = 0; k < 10; k++) parts.push({ k: 'dot', c: k % 2 ? T.c : '#FFF3C4', x: mx, y: my, vx: (fx() - 0.5) * 34, vy: -10 - fx() * 18, g: 40, life: 0.7, max: 0.7 });
        parts.push({ k: 'ripple', x: mx, y: my, r: T.r, life: 0.5, max: 0.5 });
        if (a.tier < TOMBUL.length - 1) { addFriend(mx, my, a.tier + 1, -22); jar.balls[jar.balls.length - 1].age = 0.1; }
        else parts.push({ k: 'heart', x: mx, y: my - 8, vx: 0, vy: -8, life: 1.6, max: 1.6 });
        jar.pulse = 0.5;
        return;
      }
    };
    const updateJar = (dt) => {
      jar.aim = JAR.cx + Math.sin(t * 0.7) * 15 + Math.sin(t * 1.9) * 3;
      if (jar.pulse > 0) jar.pulse = Math.max(0, jar.pulse - dt);
      if (jar.clearT > 0) {
        jar.clearT -= dt;
        if (jar.clearT <= 0) {
          for (const b of jar.balls) for (let k = 0; k < 3; k++) parts.push({ k: 'dot', c: TOMBUL[b.tier].c, x: b.x, y: b.y, vx: (fx() - 0.5) * 40, vy: -20 - fx() * 20, g: 50, life: 0.8, max: 0.8 });
          jar.balls = jar.balls.filter((b) => b.tier >= 3).slice(0, 2);
          jar.warn = 0;
        }
      } else if (!reduce) {
        jar.dropT -= dt;
        if (jar.dropT <= 0) { addFriend(jar.aim, JAR.top + 4, jar.next, 10); jar.next = nextTier(); jar.dropT = 1.5 + fx() * 1.2; }
        const settled = jar.balls.filter((b) => b.age > 1.2);
        const high = settled.some((b) => b.y - TOMBUL[b.tier].r < JAR.line);
        jar.warn = high ? jar.warn + dt : 0;
        if (jar.warn > 1.6 || jar.balls.length > 13) jar.clearT = 0.6;
      }
      stepJar(dt);
      jar.zT -= dt;
      if (jar.zT < 0) { jar.zT = 1.7; parts.push({ k: 'z', x: sleepyFrog.x - 2, y: sleepyFrog.y - 12, vx: 1.5, vy: -4, life: 2.2, max: 2.2 }); }
      chick.next -= dt; if (chick.hopT > 0) chick.hopT -= dt;
      if (chick.next < 0 && !reduce) { chick.hopT = 0.4; chick.next = 1.8 + fx() * 2.2; chick.dir = chick.x > 2166 ? -1 : chick.x < 2154 ? 1 : chick.dir; chick.x += chick.dir * 3; }
      jar.leafT -= dt;
      if (jar.leafT < 0 && !reduce) { jar.leafT = 0.9 + fx() * 0.8; parts.push({ k: 'petal', x: 2150 + fx() * 20, y: 84 + fx() * 12, vx: 14 + fx() * 6, vy: 3 + fx() * 3, gy: 146 + fx() * 6, ph: fx() * TAU, c: fx() < 0.5 ? '#7FBF5A' : '#A9D36E', big: fx() < 0.3, life: 7, max: 7 }); }
    };
    const drawFriend = (b) => {
      const sp = friendSprite(b.tier, false), sq = b.sq > 0 ? 1 : 0;
      if (sq) ctx.drawImage(sp.cv, Math.round(b.x - sp.half - 1), Math.round(b.y - sp.half + 1), sp.cv.width + 2, sp.cv.height - 1);
      else ctx.drawImage(sp.cv, Math.round(b.x - sp.half), Math.round(b.y - sp.half));
    };
    const drawJar = () => {
      const x0 = JAR.x0 - 2, x1 = JAR.x1 + 2, top = JAR.top, base = JAR.base;
      // Cam: arkadaki hafif mavi ton
      ctx.fillStyle = 'rgba(170,220,245,0.16)'; ctx.fillRect(x0, top, x1 - x0 + 1, base - top + 1);
      // Tehlike çizgisi (taşma uyarısında kırmızı yanıp söner)
      const hot = jar.warn > 0 && Math.floor(t * 8) % 2 === 0;
      for (let x = x0 + 2; x < x1 - 1; x += 4) R(x, JAR.line, 2, 1, hot ? '#FF5A4E' : 'rgba(232,66,58,0.55)');
      for (const b of jar.balls) drawFriend(b);
      // Bırakıcı: dal üstündeki sıradaki dost
      if (jar.clearT <= 0) {
        const sp = friendSprite(jar.next, false), ax = Math.round(jar.aim);
        for (let y = top + 2; y < JAR.line - 1; y += 3) R(ax, y, 1, 1, 'rgba(243,236,221,0.45)');
        ctx.drawImage(sp.cv, ax - sp.half, top - 12 - sp.half);
      }
      // Cam kenarları, ağız halkası ve parlaklık
      R(x0 - 1, top, 1, base - top + 1, '#E6F4FB'); R(x1 + 1, top, 1, base - top + 1, '#E6F4FB');
      R(x0, top, 1, base - top + 1, 'rgba(120,170,200,0.65)'); R(x1, top, 1, base - top + 1, 'rgba(120,170,200,0.65)');
      R(x0 - 1, base + 1, x1 - x0 + 3, 1, '#9FC6DA');
      R(x0 - 3, top - 2, x1 - x0 + 7, 2, '#F3ECDD'); R(x0 - 3, top, x1 - x0 + 7, 1, '#B9C9D2');
      R(x0 + 3, top + 5, 1, base - top - 14, 'rgba(255,255,255,0.45)'); R(x0 + 5, top + 8, 1, 10, 'rgba(255,255,255,0.3)');
    };
    const drawChick = () => {
      const jp = chick.hopT > 0 ? Math.round(4 * Math.sin(Math.PI * (1 - chick.hopT / 0.4))) : 0;
      R(chick.x - 2, chick.y + 1, 5, 1, 'rgba(20,14,10,0.3)');
      const sp = friendSprite(1, false);
      ctx.drawImage(sp.cv, Math.round(chick.x - sp.half), Math.round(chick.y - 4 - jp - sp.half));
    };
    const drawSleepyFrog = () => {
      const sp = friendSprite(4, true), br = Math.sin(t * TAU / 3.4) > 0 ? 0 : 1;
      R(sleepyFrog.x - 8, sleepyFrog.y, 17, 2, '#9C3D64'); R(sleepyFrog.x - 8, sleepyFrog.y + 1, 17, 1, '#6E2848');
      ctx.drawImage(sp.cv, sleepyFrog.x - sp.half, sleepyFrog.y - 6 - sp.half + br);
    };

    /* ---------- NekoStretch (oyulmuş şeftali avluda uzayan sarı kedi) ---------- */
    // Bölüm 1'in gerçek 19 karelik 6-hamlelik çözüm rotası:
    // ..... / .##.. / .##.. / ..... / ##S..
    const NEKO_PATH = [
      [2, 4], [3, 4], [4, 4],
      [4, 3], [4, 2], [4, 1], [4, 0],
      [3, 0], [2, 0], [1, 0], [0, 0],
      [0, 1], [0, 2], [0, 3],
      [1, 3], [2, 3], [3, 3],
      [3, 2], [3, 1]
    ];
    const NEKO_STOPS = [1, 3, 7, 11, 14, 17, 19];
    const nekoBoard = { step: 1, shown: 1, wait: 0.9, pulse: 0, wonT: 0 };
    const advanceNekoBoard = (burstConfetti) => {
      if (nekoBoard.wonT > 0) {
        nekoBoard.step = 1; nekoBoard.shown = 1; nekoBoard.wonT = 0; nekoBoard.wait = 0.7;
        return;
      }
      nekoBoard.step = Math.min(NEKO_STOPS.length - 1, nekoBoard.step + 1);
      nekoBoard.wait = 0.85;
      nekoBoard.pulse = 0.35;
      if (burstConfetti) {
        const targetLen = NEKO_STOPS[nekoBoard.step];
        const pt = NEKO_PATH[Math.min(targetLen - 1, NEKO_PATH.length - 1)];
        const px = NEKO_BOARD.x0 + pt[0] * NEKO_BOARD.cell + 4;
        const py = NEKO_BOARD.y0 + pt[1] * NEKO_BOARD.cell + 4;
        for (let i = 0; i < 6; i++) parts.push({ k: 'dot', c: i % 2 ? '#FFFFFF' : '#1D74E8', x: px, y: py, vx: fx() * 24 - 12, vy: -14 - fx() * 14, g: 40, life: 0.7, max: 0.7 });
      }
    };
    const updateNekoStretch = (dt) => {
      if (nekoBoard.pulse > 0) nekoBoard.pulse = Math.max(0, nekoBoard.pulse - dt);
      const target = NEKO_STOPS[nekoBoard.step];
      if (nekoBoard.shown < target) {
        nekoBoard.shown = Math.min(target, nekoBoard.shown + dt * 14);
        if (nekoBoard.shown >= NEKO_PATH.length && nekoBoard.wonT <= 0) {
          nekoBoard.wonT = 2.4;
          nekoBoard.pulse = 0.7;
          const cols = ['#FFFFFF', '#1D74E8', '#FFE226', '#E2E7EE'];
          for (let i = 0; i < 18; i++) parts.push({ k: 'dot', c: cols[i % 4], x: NEKO_BOARD.cx + fx() * 44 - 22, y: NEKO_BOARD.y0 - 4 + fx() * 16, vx: fx() * 34 - 17, vy: -18 - fx() * 20, g: 36, life: 1.3, max: 1.3 });
        }
      } else if (nekoBoard.wonT > 0) {
        nekoBoard.wonT -= dt;
        if (nekoBoard.wonT <= 0) { nekoBoard.step = 1; nekoBoard.shown = 1; nekoBoard.wait = 0.85; }
      } else {
        nekoBoard.wait -= dt;
        if (nekoBoard.wait <= 0) advanceNekoBoard(false);
      }
    };
    const drawNekoStretch = () => {
      const x0 = NEKO_BOARD.x0, y0 = NEKO_BOARD.y0, cs = NEKO_BOARD.cell;
      const bw = cs * 5, bh = cs * 5;
      // Ahşap/taş altlık ve şeftali plato
      R(x0 - 8, y0 - 6, bw + 16, bh + 12, '#A94529');
      R(x0 - 7, y0 - 7, bw + 14, bh + 12, '#FFC59B');
      // Keskin beyaz basamaklı dış çerçeve
      R(x0 - 3, y0 - 3, bw + 6, cs * 4 + 6, '#FFFFFF');
      R(x0 + cs * 2 - 3, y0 + cs * 4 - 3, cs * 3 + 6, cs + 6, '#FFFFFF');
      // İnce şeftali pah boşluğu
      R(x0 - 1, y0 - 1, bw + 2, cs * 4 + 2, '#FFC59B');
      R(x0 + cs * 2 - 1, y0 + cs * 4 - 1, cs * 3 + 2, cs + 2, '#FFC59B');
      // Oyulmuş sıcak pişmiş toprak zemin
      R(x0, y0, bw, cs * 4, '#EB8C67');
      R(x0 + cs * 2, y0 + cs * 4, cs * 3, cs, '#EB8C67');
      // Üst & sağ kenar 45° gölgeler
      R(x0, y0, bw, 3, '#C75E3E');
      R(x0 + bw - 3, y0, 3, bh, '#C75E3E');
      // Ortadaki yükseltilmiş 2x2 şeftali ada bloğu + aşağı-sola gölgesi
      R(x0 + cs - 3, y0 + cs + 3, cs * 2, cs * 2, '#C75E3E');
      R(x0 + cs, y0 + cs, cs * 2, cs * 2, '#FFC59B');
      // Uzayan sarı kedi gövdesi
      const count = Math.max(1, Math.floor(nekoBoard.shown));
      for (let i = 0; i < count; i++) {
        const pt = NEKO_PATH[i], px = x0 + pt[0] * cs, py = y0 + pt[1] * cs;
        R(px, py, cs, cs, '#FFE226');
        if (i < count - 1) {
          R(px, py, cs, 1, '#FFF692');
          R(px, py + cs - 1, 2, 1, '#F5A41C');
          R(px + 4, py + cs - 1, 2, 1, '#F5A41C');
        }
      }
      // Başlangıç karesinde minik kuyruk ucu
      if (count >= 2) {
        const t0 = NEKO_PATH[0];
        R(x0 + t0[0] * cs + 3, y0 + t0[1] * cs + 2, 2, 3, '#F5A41C');
      }
      // İkonik piksel sarı kedi kafası (en uç karede)
      const head = NEKO_PATH[Math.min(count - 1, NEKO_PATH.length - 1)];
      const hx = x0 + head[0] * cs, hy = y0 + head[1] * cs - (nekoBoard.wonT > 0 && Math.floor(t * 8) % 2 === 0 ? 1 : 0);
      R(hx, hy, cs, 4, '#FFE226');
      R(hx, hy + 4, cs, 4, '#FFFFFF');
      R(hx + 3, hy + 4, 2, 1, '#FFE226');
      R(hx + 1, hy + 1, 2, 2, '#F5A41C');
      R(hx + 5, hy + 1, 2, 2, '#F5A41C');
      R(hx + 1, hy + 5, 1, 2, '#1E2330');
      R(hx + 6, hy + 5, 1, 2, '#1E2330');
      R(hx + 3, hy + 5, 2, 1, '#FF9BC2');
    };

    /* ---------- Pati Kulaç ---------- */
    const swim = [
      { ph: 0, sp: 0.28, rx: 50, ry: 10, pal: CATS.orange, rip: 0 },
      { ph: 2.2, sp: 0.36, rx: 38, ry: 7, pal: CATS.white, rip: 0 },
      { ph: 4.1, sp: 0.24, rx: 58, ry: 12, pal: CATS.gray, rip: 0 }
    ];
    const guard = { x: 1084, y: 104, pal: CATS.black, bang: 0, next: 5 };
    const dockCat = { x: 1212, y: 121, pal: CATS.cream, ph: 1.2 };
    const reeds = [];
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (0.55 + rand() * 0.9) + (i % 2 ? Math.PI * 0.85 : 0);
      reeds.push({ x: Math.round(POND.cx + Math.cos(a) * (POND.rx + 3)), y: Math.round(POND.cy + Math.abs(Math.sin(a)) * (POND.ry + 2) * (i % 2 ? 1 : 0.6)), h: 4 + Math.floor(rand() * 4) });
    }
    const swimPos = (s) => { const a = s.ph + t * s.sp; return { x: POND.cx + Math.cos(a) * s.rx, y: POND.cy + Math.sin(a) * s.ry, dir: -Math.sin(a) >= 0 ? 1 : -1 }; };
    const drawSwimmer = (s) => {
      const p = swimPos(s), x = Math.round(p.x), y = Math.round(p.y);
      R(x - 4, y, 9, 1, '#7FC3DD');
      ctx.drawImage(sprite(CAT_HEAD, s.pal, false), x - 3, y - 5);
      const st = Math.sin(t * TAU / 0.7 + s.ph);
      R(x - 5, y - 1 - Math.round(Math.max(0, st) * 2), 1, 1, s.pal.w);
      R(x + 5, y - 1 - Math.round(Math.max(0, -st) * 2), 1, 1, s.pal.w);
    };
    const drawDock = () => {
      R(1192, 117, 40, 4, '#8A6A44');
      for (let x = 1196; x < 1232; x += 4) R(x, 117, 1, 4, '#6E5234');
      R(1192, 121, 40, 1, '#4E3A24');
      [1194, 1206, 1218, 1229].forEach((x) => R(x, 122, 1, 3, '#3E2E1E'));
      R(1224, 114, 5, 1, '#E8E2D6'); R(1223, 115, 1, 2, '#D94848'); R(1229, 115, 1, 2, '#D94848'); R(1224, 117, 5, 1, '#E8E2D6'); R(1225, 115, 3, 2, '#2A6584');
    };
    const drawGuard = () => {
      const x = guard.x, y = guard.y;
      R(x - 5, y - 14, 1, 14, '#E8E2D6'); R(x + 5, y - 14, 1, 14, '#E8E2D6'); R(x - 5, y - 7, 11, 1, '#C9C2B4');
      R(x - 5, y - 15, 11, 2, '#D94848'); R(x - 5, y - 21, 1, 6, '#E8E2D6');
      ctx.drawImage(sprite(CAT_SIT, guard.pal, false), x - 3, y - 24);
      R(x - 3, y - 24, 7, 1, '#D94848'); R(x + 3, y - 23, 2, 1, '#D94848');
      R(x + 1, y - 19, 2, 1, '#FFD34A');
    };
    const drawReed = (r) => {
      const amp = 1.5 * (breeze(r.x) + gustAt(r.x));
      for (let j = 0; j < r.h; j++) R(r.x + Math.round(amp * Math.pow(j / r.h, 1.5)), r.y - j, 1, 1, '#4E7A3A');
      R(r.x + Math.round(amp), r.y - r.h - 1, 1, 2, '#6B4A2E');
    };

    /* ---------- Hoşgeldiniz Efendim: çay ocağı, semaver, çaycı, eski televizyon ---------- */
    const kahve = { steamT: 0, clinkT: 0, chan: 0, chanT: 0, burst: 0, frame: [] };
    const cayci = { x: 826, y: 146, hx: 826, dir: 1, mode: 'go', target: 878, waitT: 0, skin: '#E7B48A', hair: '#2A1E18', shirt: '#F3EEE6', pants: '#2C3E66', style: 0, ph: 0, throwT: 0, bang: 0 };
    const sitters = [
      { x: 856, y: 141, dir: -1, skin: '#E2B08A', cap: '#5A5A66', coat: '#6E5A44', pants: '#3A3A44', cane: true, sipT: 1.2 },
      { x: 892, y: 133, dir: 1, skin: '#C98E62', cap: '#2A1E18', coat: '#3D4C78', pants: '#2E2B38', cane: false, sipT: 2.6 }
    ];
    const TV_PAL = ['#E86FA0', '#7FD39A', '#7FC3DD', '#FFE14F', '#C99BFF', '#F6B26B', '#F3ECDD'];
    const newFrame = () => { kahve.frame = []; for (let i = 0; i < 12; i++) kahve.frame.push(TV_PAL[Math.floor(fx() * TV_PAL.length)]); };
    newFrame();
    const drawKiosk = () => {
      const x0 = 798, y1 = 132;
      R(x0, y1 - 14, 26, 14, '#7E5A38'); R(x0, y1 - 14, 26, 1, '#9C7448'); R(x0 + 25, y1 - 14, 1, 14, '#5A3F2A');
      for (let r = 0; r < 14; r += 3) R(x0, y1 - 13 + r, 26, 1, '#6B4A2E');
      R(x0 - 1, y1 - 7, 28, 2, '#B89A6A'); R(x0 - 1, y1 - 5, 28, 1, '#8A6E46');
      for (let i = 0; i < 30; i++) R(x0 - 2 + i, y1 - 19 + (i % 2), 1, 4, Math.floor(i / 3) % 2 ? '#F3EEE6' : '#C9473F');
      R(x0 - 2, y1 - 15, 30, 1, '#7A2E28');
      R(x0 - 2, y1 - 19, 1, 19, '#4A3220'); R(x0 + 27, y1 - 19, 1, 19, '#4A3220');
      const sx = x0 + 7, sy = y1 - 8;
      R(sx, sy - 9, 5, 7, '#C9A24A'); R(sx + 4, sy - 9, 1, 7, '#9C7A32'); R(sx + 1, sy - 11, 3, 2, '#DDB85A'); R(sx + 2, sy - 13, 1, 2, '#7A6A5A');
      R(sx + 5, sy - 5, 2, 1, '#9C7A32'); R(sx - 1, sy - 2, 7, 1, '#7A5A2A'); R(sx + 1, sy - 6, 3, 1, '#FFE38A');
      R(x0 + 16, y1 - 9, 1, 2, '#C0392B'); R(x0 + 18, y1 - 9, 1, 2, '#C0392B'); R(x0 + 20, y1 - 9, 1, 2, '#C0392B'); R(x0 + 16, y1 - 10, 5, 1, '#F3EEE6');
    };
    const drawTable = (x, y) => {
      R(x - 5, y - 6, 11, 2, '#8A6A44'); R(x - 5, y - 4, 11, 1, '#5E472C'); R(x - 4, y - 3, 1, 3, '#4E3A24'); R(x + 4, y - 3, 1, 3, '#4E3A24');
      R(x - 2, y - 8, 1, 2, '#C0392B'); R(x - 2, y - 8, 1, 1, '#E86A5A'); R(x + 2, y - 8, 1, 2, '#C0392B'); R(x + 2, y - 8, 1, 1, '#E86A5A');
      R(x - 1, y - 7, 1, 1, '#F3EEE6'); R(x + 3, y - 7, 1, 1, '#F3EEE6');
    };
    const drawSitter = (p) => {
      const x = Math.round(p.x), y = Math.round(p.y), d = p.dir, sip = p.sipT < 0.6;
      R(x - 2, y - 2, 4, 2, '#5E472C');
      R(x - 2, y - 4, 5, 2, p.pants); R(x + (d > 0 ? 2 : -3), y - 3, 1, 3, p.pants);
      R(x - 2, y - 8, 4, 4, p.coat);
      R(x - 1, y - 11, 3, 3, p.skin); R(x - 2, y - 12, 5, 1, p.cap); R(x - 1, y - 13, 3, 1, p.cap);
      R(x + (d > 0 ? 1 : -1), y - 10, 1, 1, '#1A1418');
      if (sip) { R(x + 2 * d, y - 9, 1, 2, p.coat); R(x + 2 * d, y - 10, 1, 1, '#C0392B'); }
      else { R(x + 2 * d, y - 7, 1, 2, p.coat); R(x + 2 * d, y - 5, 1, 1, p.skin); }
      if (p.cane) { R(x - 3 * d, y - 9, 1, 9, '#6B4A2E'); R(x - 3 * d - d, y - 9, 1, 1, '#6B4A2E'); }
    };
    const drawCayci = () => {
      drawPerson(cayci);
      const x = Math.round(cayci.x), y = Math.round(cayci.y);
      R(x - 2, y - 6, 4, 3, '#FFFFFF');
      const tx = x + 3 * cayci.dir;
      R(tx - 2, y - 9, 5, 1, '#C9CED8'); R(tx - 1, y - 11, 1, 2, '#C0392B'); R(tx + 1, y - 11, 1, 2, '#C0392B'); R(tx, y - 12, 1, 1, '#C9CED8');
      R(tx, y - 8, 1, 1, cayci.skin);
    };
    const drawTV = () => {
      const x0 = 900, y1 = 124;
      R(x0 - 1, y1 - 4, 14, 4, '#6B4A2E'); R(x0 - 1, y1 - 4, 14, 1, '#8A6A44');
      R(x0, y1 - 15, 12, 11, '#3A3A44'); R(x0, y1 - 15, 12, 1, '#4E4E5A'); R(x0 + 11, y1 - 15, 1, 11, '#26262E');
      for (let i = 0; i < 12; i++) R(x0 + 1 + (i % 4) * 2, y1 - 14 + Math.floor(i / 4) * 2, 2, 2, kahve.burst > 0 && fx() < 0.5 ? (fx() < 0.5 ? '#FFFFFF' : '#8A8494') : kahve.frame[i]);
      R(x0 + 10, y1 - 13, 1, 1, '#C9473F'); R(x0 + 10, y1 - 10, 1, 1, '#8A8494');
      R(x0 + 3, y1 - 18, 1, 3, '#8A8494'); R(x0 + 7, y1 - 19, 1, 4, '#8A8494');
    };
    const drawLights = () => {
      const ax = 797, ay = 112, bx = 910, by = 104;
      R(bx, by, 1, 44, '#3B291C');
      for (let i = 0; i <= 56; i++) {
        const u = i / 56, x = ax + (bx - ax) * u, y = ay + (by - ay) * u + Math.sin(Math.PI * u) * 7;
        R(x, y, 1, 1, '#2A2230');
        if (i % 5 === 2) R(x, y + 1, 1, 1, ['#FFD66B', '#FFB45A', '#FFE9B0'][Math.floor(i / 5) % 3]);
      }
    };

    /* ---------- Suçüstü ---------- */
    const TILE = ['#FF4FA3', '#4FD1FF', '#FFE14F', '#8A5BFF', '#4FFF9A'];
    const SKIN = ['#F1C8A0', '#C98E62', '#8A5A3C', '#E7B48A', '#5E3A26'];
    const HAIR = ['#2A1E18', '#E8C35A', '#B4422E', '#1A1A24', '#7A4A2A', '#C9C3D9'];
    const SHIRT = ['#FF6FB0', '#55D6FF', '#FFE05A', '#9C6BFF', '#5AF0A0', '#FF8A4A', '#F3ECDD'];
    const PANTS = ['#2C3E66', '#3A2A4A', '#1E2430', '#4A3A2A'];
    const homes = [[496, 122], [520, 134], [540, 118], [562, 130], [586, 121], [608, 134], [512, 116], [598, 115]];
    const dancers = homes.map((h, i) => ({
      hx: h[0], hy: h[1], x: h[0], y: h[1], style: i % 3, ph: rand(), skin: SKIN[i % 5], hair: HAIR[(i * 3) % 6], shirt: SHIRT[i % 7], pants: PANTS[i % 4],
      mode: 'dance', target: null, sweepT: 0, throwT: 0, bang: 0, dir: i % 2 ? 1 : -1
    }));
    const disco = { throwNext: 2.5, litter: [], flying: [], noteT: 0 };
    const LKINDS = ['can', 'cup', 'paper', 'bottle', 'peel'];
    const drawLitter = (l) => {
      const x = Math.round(l.x), y = Math.round(l.y);
      if (l.kind === 'can') { R(x, y - 2, 2, 3, '#C9CED8'); R(x, y - 2, 2, 1, '#D94848'); }
      else if (l.kind === 'cup') { R(x, y - 3, 2, 3, '#F3EEE6'); R(x, y - 3, 2, 1, '#3FA7D6'); }
      else if (l.kind === 'paper') { R(x - 1, y - 1, 3, 2, '#E9E4D8'); R(x, y - 1, 1, 1, '#B8B2A4'); }
      else if (l.kind === 'bottle') { R(x, y - 1, 4, 1, '#5FA86A'); R(x + 4, y - 1, 1, 1, '#2E6B3A'); }
      else { R(x, y - 1, 3, 1, '#F2D04B'); R(x + 2, y - 2, 1, 1, '#F2D04B'); }
    };
    const drawPerson = (p) => {
      const beat = t * 2, bf = beat % 1, bi = Math.floor(beat);
      const bob = p.mode === 'dance' || p.mode === 'sweep' ? (bf < 0.5 ? 0 : -1) : 0;
      const x = Math.round(p.x), y = Math.round(p.y) + bob;
      const walking = p.mode === 'go' || p.mode === 'back';
      const legF = walking ? Math.floor(t * 8) % 2 : (p.style === 2 ? bi % 2 : (bf < 0.5 ? 0 : 1 + (bi % 2)));
      if (legF === 1) { R(x - 2, y - 3, 1, 2, p.pants); R(x, y - 3, 1, 3, p.pants); }
      else if (legF === 2) { R(x - 1, y - 3, 1, 3, p.pants); R(x + 1, y - 3, 1, 2, p.pants); }
      else { R(x - 1, y - 3, 1, 3, p.pants); R(x, y - 3, 1, 3, p.pants); }
      R(x - 2, y - 7, 4, 4, p.shirt);
      let aL = 'down', aR = 'down';
      if (p.throwT > 0) aR = 'up';
      else if (p.mode === 'dance') {
        if (p.style === 0) { aL = bi % 2 ? 'up' : 'down'; aR = bi % 2 ? 'down' : 'up'; }
        else if (p.style === 1) { aL = aR = (bi % 4 < 2) ? 'up' : 'out'; }
        else { aL = aR = 'out'; }
      }
      const arm = (side, pose) => {
        const ax = side < 0 ? x - 3 : x + 2;
        if (pose === 'up') { R(ax, y - 10, 1, 3, p.shirt); R(ax, y - 11, 1, 1, p.skin); }
        else if (pose === 'out') { R(side < 0 ? ax - 1 : ax, y - 7, 2, 1, p.shirt); R(side < 0 ? ax - 2 : ax + 2, y - 7 - (bf < 0.5 ? 0 : 1), 1, 1, p.skin); }
        else { R(ax, y - 7, 1, 2, p.shirt); R(ax, y - 5, 1, 1, p.skin); }
      };
      arm(-1, aL); if (p.mode !== 'sweep') arm(1, aR);
      R(x - 1, y - 10, 3, 3, p.skin); R(x - 1, y - 11, 3, 1, p.hair); R(p.dir > 0 ? x - 1 : x + 1, y - 10, 1, 1, p.hair);
      R(p.dir > 0 ? x + 1 : x - 1, y - 9, 1, 1, '#1A1418');
      if (p.mode === 'sweep') {
        const sw = Math.round(2 * Math.sin(t * 9));
        R(x + 2, y - 6, 1, 1, p.skin);
        for (let i = 0; i < 5; i++) R(x + 3 + Math.round(i * (1 + sw * 0.3) * 0.5), y - 5 + i, 1, 1, '#8A6A44');
        R(x + 4 + sw, y, 3, 1, '#D9B35A');
      }
      if (p.bang > 0) {
        const by = y - 17 - Math.round(Math.sin(p.bang * 12));
        R(x, by, 1, 3, '#FFE14F'); R(x, by + 4, 1, 1, '#FFE14F');
      }
    };
    const drawTruss = () => {
      for (const px of [473, 631]) { R(px, 70, 2, 41, '#4A4A5A'); for (let y = 74; y < 110; y += 5) R(px - 1, y, 1, 1, '#2E2E3A'); }
      R(473, 70, 160, 2, '#4A4A5A');
      for (let x = 476; x < 630; x += 6) R(x, 72, 1, 1, '#2E2E3A');
      R(552, 72, 1, 5, '#8A8A9A');
      const rot = Math.floor(t * 5);
      for (let dy = 0; dy < 6; dy++) for (let dx = 0; dx < 6; dx++) {
        if ((dx === 0 || dx === 5) && (dy === 0 || dy === 5)) continue;
        R(549 + dx, 77 + dy, 1, 1, (dx + dy + rot) % 3 === 0 ? '#F3F1FA' : (dx + dy + rot) % 3 === 1 ? '#A9A8BC' : '#6E6D84');
      }
    };
    const drawSpeaker = (x) => {
      const y = 141, pulse = (t * 2) % 1 < 0.15 ? 1 : 0;
      R(x - 4, y - 13, 9, 13, '#1A1820'); R(x - 4, y - 13, 9, 1, '#2E2A38'); R(x - 4, y - 13, 1, 13, '#2E2A38');
      R(x - 1 - pulse, y - 11 - pulse, 3 + pulse * 2, 3 + pulse * 2, pulse ? '#6A6480' : '#4A4458');
      R(x - 2 - pulse, y - 7 - pulse, 5 + pulse * 2, 5 + pulse * 2, pulse ? '#6A6480' : '#4A4458'); R(x, y - 5, 1, 1, '#1A1820');
    };
    const drawFloor = () => {
      const beat = t * 2, bi = Math.floor(beat), bf = beat % 1, tw = 15, th = 6;
      for (let j = 0; j < FLOOR.rows; j++) for (let i = 0; i < FLOOR.cols; i++) {
        const on = ((i + j + bi) % 3 === 0) || ((i * 7 + j * 3 + bi * 5) % 11 === 0);
        const col = TILE[(i + bi + j * 2) % 5];
        R(FLOOR.x0 + i * tw + 1, FLOOR.y0 + j * th + 1, tw - 1, th - 1, on ? mix(col, '#1C1626', bf * 0.45) : mix(col, '#1C1626', 0.84));
      }
    };
    const pickTarget = (p) => ({ x: clamp(p.x + (fx() < 0.5 ? -1 : 1) * (10 + fx() * 24), 468, 638), y: clamp(p.y + (fx() - 0.5) * 22, 112, 160) });

    /* ---------- Canım Kendim: pastel retro kendini övme penceresi ---------- */
    const PRAISE = { cx: 2810, x0: 2786, x1: 2834, y0: 96, y1: 138 };
    const PRAISE_PAL = [
      { bg: '#FFF4E8', bar: '#FF9EB5', acc: '#F6B26B' },
      { bg: '#F2FAFF', bar: '#7FD0EE', acc: '#FFB7CE' },
      { bg: '#FFFBEB', bar: '#F4B942', acc: '#8BD86A' },
      { bg: '#F3FFF2', bar: '#8BD86A', acc: '#FF9EB5' }
    ];
    const praise = { idx: 0, pulse: 0, timer: 4.5 };
    const flipPraise = (user) => {
      praise.idx = (praise.idx + 1) % PRAISE_PAL.length;
      praise.pulse = 1;
      praise.timer = 5.5;
      const n = user ? 10 : 3;
      for (let i = 0; i < n; i++) {
        parts.push({ k: i % 2 ? 'heart' : 'spark', x: PRAISE.cx + (fx() - 0.5) * 34, y: 108 + (fx() - 0.5) * 14, vx: (fx() - 0.5) * 16, vy: -12 - fx() * 14, life: 1.3, max: 1.3 });
      }
    };
    const drawPraise = () => {
      const cx = PRAISE.cx, pal = PRAISE_PAL[praise.idx];
      const lift = Math.round(Math.sin(praise.pulse * Math.PI) * 5 + Math.sin(t * 2.2) * 1);
      // Ahşap ayaklar ve gölge
      ctx.fillStyle = 'rgba(10,14,26,0.34)'; ctx.fillRect(cx - 24, 138, 48, 4);
      R(cx - 16, 128, 3, 12, '#6A4730'); R(cx + 13, 128, 3, 12, '#6A4730');
      R(cx - 18, 132, 36, 2, '#4E3220');
      // Retro pencere kartı
      const wy = 98 - lift;
      R(cx - 22, wy, 44, 30, '#2C2233');
      R(cx - 21, wy + 1, 42, 28, pal.bg);
      R(cx - 21, wy + 1, 42, 6, pal.bar);
      R(cx - 18, wy + 3, 2, 2, '#FFFFFF'); R(cx - 14, wy + 3, 2, 2, '#FFFFFF');
      R(cx + 14, wy + 3, 4, 2, '#2C2233');
      // Kart içi el çizimi satırlar ve kalp
      R(cx - 14, wy + 12, 28, 2, '#3B2B3F');
      R(cx - 10, wy + 16, 20, 2, pal.bar);
      R(cx - 12, wy + 20, 24, 2, '#6E5B74');
      R(cx - 2, wy + 24, 4, 2, pal.acc);
      // Yanındaki küçük saat/widget taşı
      R(cx + 26, 124, 12, 14, '#242A3D');
      R(cx + 28, 126, 8, 10, pal.bar);
      R(cx + 30, 129, 4, 2, '#FFF');
    };

    /* ---------- Hush.: zümrüt kadife masa, mum ve altın varaklı iki kart ---------- */
    const HUSH = { cx: 3410, x0: 3382, x1: 3438, y0: 96, y1: 140 };
    const hush = { pulse: 0, card: 0, timer: 5.2 };
    const flipHush = (user) => {
      hush.card = (hush.card + 1) % 3;
      hush.pulse = 1;
      hush.timer = 6.0;
      const n = user ? 12 : 4;
      for (let i = 0; i < n; i++) {
        parts.push({ k: i % 3 === 0 ? 'heart' : 'spark', x: HUSH.cx + (fx() - 0.5) * 32, y: 108 + (fx() - 0.5) * 12, vx: (fx() - 0.5) * 14, vy: -10 - fx() * 14, life: 1.4, max: 1.4 });
      }
    };
    const drawHush = () => {
      const cx = HUSH.cx;
      const lift = Math.round(Math.sin(hush.pulse * Math.PI) * 5 + Math.sin(t * 2.0) * 1);
      ctx.fillStyle = 'rgba(8,12,10,0.4)'; ctx.fillRect(cx - 26, 139, 52, 4);
      // Koyu ahşap ayaklar ve zümrüt kadife masa
      R(cx - 20, 128, 4, 12, '#3B281B'); R(cx + 16, 128, 4, 12, '#3B281B');
      R(cx - 24, 121, 48, 8, '#172820');
      R(cx - 23, 121, 46, 2, '#284536');
      R(cx - 24, 128, 48, 1, '#D8B77A');
      // Sol ve sağ kapalı/açık altın çerçeveli kartlar
      const cy = 102 - lift;
      R(cx - 19, cy + 2, 16, 21, '#D8B77A');
      R(cx - 18, cy + 3, 14, 19, '#121815');
      R(cx - 13, cy + 10, 4, 5, '#D8B77A');
      R(cx + 1, cy - 1, 16, 21, '#D8B77A');
      R(cx + 2, cy, 14, 19, hush.card === 1 ? '#26382F' : '#18241E');
      R(cx + 6, cy + 7, 6, 2, '#E9E0CB');
      R(cx + 7, cy + 11, 4, 2, '#D8B77A');
      // Sağda titreyen mum
      const flk = Math.sin(t * 9) > 0 ? 1 : 0;
      R(cx + 21, 113, 4, 8, '#E9E0CB');
      R(cx + 22, 110 - flk, 2, 3 + flk, '#F4B942');
      R(cx + 22, 111, 2, 2, '#FFF7D6');
    };

    /* ---------- Fablefield: antik taş masa ve d20 kader zarı ---------- */
    const FABLE = { cx: 3110, x0: 3082, x1: 3138, y0: 96, y1: 140 };
    const fable = { val: 20, spin: 0, pulse: 0, rolls: 0 };
    const rollFableDie = (user) => {
      fable.rolls++;
      fable.spin = 1;
      fable.pulse = 1;
      fable.val = (fable.rolls % 3 === 0) ? 20 : (1 + Math.floor(fx() * 20));
      const n = user ? 16 : 5;
      for (let i = 0; i < n; i++) {
        parts.push({ k: 'spark', x: FABLE.cx + (fx() - 0.5) * 20, y: 108 + (fx() - 0.5) * 10, vx: (fx() - 0.5) * 24, vy: -14 - fx() * 18, g: 24, life: 1.1, max: 1.1 });
      }
      return fable.val;
    };
    const drawFable = () => {
      const cx = FABLE.cx;
      ctx.fillStyle = 'rgba(8,14,18,0.38)'; ctx.fillRect(cx - 28, 139, 56, 4);
      // Yosunlu taş masa
      R(cx - 22, 126, 6, 14, '#44534B'); R(cx + 16, 126, 6, 14, '#44534B');
      R(cx - 26, 120, 52, 8, '#586A5E'); R(cx - 25, 120, 50, 2, '#7E9481');
      // Açık parşömen harita
      R(cx - 18, 118, 22, 5, '#E9D9B8'); R(cx - 15, 119, 14, 1, '#7D6445'); R(cx - 12, 121, 9, 1, '#9E5346');
      // Fener mumu
      R(cx + 14, 113, 4, 7, '#F3ECDD');
      const fl = Math.round(Math.sin(t * 11) * 1);
      R(cx + 15, 109 + fl, 2, 4 - fl, '#FFE38A');
      // Havada süzülen altın d20 zarı
      const bob = Math.round(Math.sin(t * 2.8) * 2 + Math.sin(fable.pulse * Math.PI) * 8);
      const dy = 104 - bob;
      const col = fable.val === 20 ? '#FFE694' : '#EAC78B';
      R(cx - 4, dy - 7, 8, 2, col);
      R(cx - 7, dy - 5, 14, 4, col);
      R(cx - 8, dy - 1, 16, 4, '#D1A661');
      R(cx - 6, dy + 3, 12, 3, '#B58946');
      R(cx - 3, dy + 6, 6, 2, '#8F6A32');
      // İç parıltı çizgisi
      R(cx - 3, dy - 3, 6, 2, '#FFF6D6');
      R(cx - 1, dy - 1, 2, 3, '#211C13');
    };

    /* ---------- parçacıklar ---------- */
    const drawParts = () => {
      for (const q of parts) {
        const a = clamp(q.life / q.max, 0, 1);
        const x = Math.round(q.x), y = Math.round(q.y);
        if (q.k === 'spark') { ctx.globalAlpha = a; R(x, y, 1, 1, a > 0.5 ? '#FFE38A' : '#F0612B'); }
        else if (q.k === 'smoke') { ctx.globalAlpha = a * 0.45; R(x, y, a < 0.5 ? 2 : 1, a < 0.5 ? 2 : 1, '#8A8494'); }
        else if (q.k === 'steam') { ctx.globalAlpha = a * 0.6; R(x, y, 1, 1, '#D9D6E6'); }
        else if (q.k === 'petal') { ctx.globalAlpha = Math.min(1, a * 2); R(x, y, q.big ? 2 : 1, 1, q.c); }
        else if (q.k === 'z') { ctx.globalAlpha = a; R(x, y, 3, 1, '#C9CBE6'); R(x + 1, y + 1, 1, 1, '#C9CBE6'); R(x, y + 2, 3, 1, '#C9CBE6'); }
        else if (q.k === 'heart') { ctx.globalAlpha = a; R(x - 1, y, 1, 1, '#FF7AA8'); R(x + 1, y, 1, 1, '#FF7AA8'); R(x - 1, y + 1, 3, 1, '#FF7AA8'); R(x, y + 2, 1, 1, '#FF7AA8'); }
        else if (q.k === 'note') { ctx.globalAlpha = a; R(x + 1, y, 1, 4, q.c); R(x, y + 3, 2, 1, q.c); R(x + 2, y, 1, 1, q.c); }
        else if (q.k === 'ripple') {
          ctx.globalAlpha = a * 0.8;
          const r = q.r;
          for (let k = 0; k < 14; k++) { const an = k / 14 * TAU; R(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r * 0.35, 1, 1, '#8FD0E8'); }
        }
        else if (q.k === 'shoot') { for (let k = 0; k < 9; k++) { ctx.globalAlpha = Math.min(1, a * 1.4) * (1 - k / 9); R(x + k * 2, y - Math.round(k * 0.7), 2, 1, k === 0 ? '#FFFFFF' : '#FFE9B0'); } }
        else if (q.k === 'letter') { ctx.globalAlpha = a; R(x - 1, y, 4, 3, '#F3ECDD'); R(x, y + 1, 2, 1, '#C9473F'); }
        else if (q.k === 'bang') { ctx.globalAlpha = a; R(x, y, 1, 3, '#FFE14F'); R(x, y + 4, 1, 1, '#FFE14F'); }
        else { ctx.globalAlpha = a; R(x, y, 1, 1, q.c || '#B9A88A'); }
      }
      ctx.globalAlpha = 1;
    };
    const stepParts = (dt) => {
      for (const q of parts) {
        q.life -= dt;
        if (q.k === 'petal') {
          if (q.y < q.gy) { q.x += (q.vx + Math.sin(t * 3 + q.ph) * 4 + gustAt(q.x) * 14) * dt; q.y += q.vy * dt; }
          else q.y = q.gy;
        } else if (q.k === 'ripple') { q.r += 7 * dt; }
        else {
          q.x += (q.vx + (q.k === 'smoke' ? gustAt(q.x) * 10 : 0)) * dt; q.y += q.vy * dt;
          if (q.g) q.vy += q.g * dt;
        }
      }
      parts = parts.filter((q) => q.life > 0);
      if (parts.length > 600) parts.splice(0, parts.length - 600);
    };

    /* ---------- güncelleme ---------- */
    const updatePoses = () => {
      for (const it of trees) {
        if (it.type === 'leafy') {
          for (const c of it.clumps) {
            const wx = it.cx + c.dx, amp = it.push * c.w * (breeze(wx) + gustAt(wx)), ph = (((t / 1.54 - wx / 69) % 1) + 1) % 1;
            c.ox = clamp(Math.round(amp * (0.5 - 0.5 * Math.cos(TAU * ph)) + it.lean * c.hf), -4, 5);
            c.oy = Math.round(-amp * 0.5 * Math.max(0, Math.sin(TAU * ph)));
          }
        } else {
          for (const tr of it.tiers) {
            const amp = it.push * 0.35 * tr.w * (breeze(it.cx) + gustAt(it.cx)), ph = (((t / 1.54 - it.cx / 69 - tr.hf * 0.15) % 1) + 1) % 1;
            tr.ox = Math.round(amp * (0.5 - 0.5 * Math.cos(TAU * ph)) + it.lean * Math.pow(tr.hf, 1.6));
            tr.oy = Math.round(-amp * 0.3 * Math.max(0, Math.sin(TAU * ph)));
          }
        }
      }
      for (const g of tufts) {
        const ph = (((t / 1.54 - g.x / 69) % 1) + 1) % 1;
        g.amp = 1.6 * (breeze(g.x) + gustAt(g.x)) * (0.5 - 0.5 * Math.cos(TAU * ph));
      }
      for (let i = 0; i < 7; i++) {
        const base = (4 - Math.abs(i - 3)) * 1.6 + 1;
        camp.flick[i] = Math.max(1, Math.round(base + fx() * 2.5 - 0.8));
      }
    };

    const update = (dt) => {
      for (const it of trees) {
        const target = it.push * gustAt(it.cx) * 1.2;
        it.vel += (it.k * (target - it.lean) - it.c * it.vel) * dt; it.lean += it.vel * dt;
      }
      // oyuncu
      // Yürüyüş: ivmelenerek hızlanır, hedefe yaklaşınca yumuşakça yavaşlar. Işınlanma yok.
      if (player.hold) { player.target = clamp(player.x + player.hold * 40, 16, VIS_W - 16); player.trip = 0; }
      const dx = player.target - player.x, dist = Math.abs(dx);
      if (dist > 0.5) {
        const dirNow = dx > 0 ? 1 : -1;
        if (dirNow !== player.dir && player.v > 0) player.v = 0;
        const vmax = player.hold ? 50 : (player.trip > 260 ? 100 : 52);
        const want = Math.min(vmax, Math.sqrt(2 * 80 * dist) + 6);
        player.v = player.v < want ? Math.min(want, player.v + 120 * dt) : Math.max(want, player.v - 180 * dt);
        player.x += dirNow * Math.min(dist, player.v * dt);
        player.dir = dirNow; player.moving = true; player.walkT += dt * Math.max(0.8, player.v / 52);
      } else { player.v = 0; player.moving = false; }
      let best = 0, bd = 1e9;
      ZONES.forEach((z, i) => { const d = Math.abs(z.cx - player.x); if (d < bd) { bd = d; best = i; } });
      if (best !== zoneNow) { zoneNow = best; hooks.onZone(best); }
      // Kamera: yürürken gezgini izler, durunca yavaşça gruba döner.
      player.fk += ((player.moving || player.hold ? 0 : 1) - player.fk) * Math.min(1, dt * 1.2);
      let focus = player.x + player.dir * Math.min(24, player.v * 0.25);
      if (zoneNow >= 0) { const d = ZONES[zoneNow].cx - player.x; if (Math.abs(d) < 110) focus += d * clamp(0.75 - VW / 1200, 0.3, 0.7) * player.fk; }
      const cardEl = hooks.card && hooks.card(), cwr = wrapOf().clientWidth || VW * S, chr = wrapOf().clientHeight || VH * S;
      // Kart solda-altta duruyorsa sahneyi kartın sağındaki boşluğa ortala.
      const side = cardEl && cardEl.offsetWidth && cardEl.offsetTop > chr * 0.3 && cardEl.offsetWidth < cwr * 0.55;
      const shT = side ? (cardEl.offsetLeft + cardEl.offsetWidth) / (2 * S) : 0;
      camShift += (shT - camShift) * Math.min(1, dt * 3);
      const camT = clamp(focus - VW * 0.5 - camShift, -camShift, Math.max(0, VIS_W - VW));
      camX += (camT - camX) * Math.min(1, dt * 2.6);

      // kulübe bacası
      home.smokeT -= dt;
      if (home.smokeT < 0) { home.smokeT = 0.45; parts.push({ k: 'smoke', x: 100 + fx() * 2, y: 101, vx: 1 + fx() * 2, vy: -5 - fx() * 2, life: 3.4, max: 3.4 }); }

      // kamp
      if (rabbit.hopT > 0) {
        rabbit.hopT -= dt;
        const u = 1 - Math.max(0, rabbit.hopT) / 0.35;
        rabbit.x = rabbit.sx + (rabbit.tx - rabbit.sx) * u; rabbit.y = rabbit.sy + (rabbit.ty - rabbit.sy) * u;
      } else {
        rabbit.wait -= dt;
        if (rabbit.wait < 0) {
          rabbit.sx = rabbit.x; rabbit.sy = rabbit.y;
          rabbit.tx = clamp(rabbit.x + (fx() < 0.5 ? -1 : 1) * (5 + fx() * 7), 196, 304);
          rabbit.ty = clamp(rabbit.y + (fx() - 0.5) * 5, 144, 151);
          rabbit.dir = rabbit.tx > rabbit.x ? 1 : -1; rabbit.hopT = 0.35;
          rabbit.wait = fx() < 0.3 ? 0.15 : 1 + fx() * 2.5;
        }
      }
      owl.look = Math.sin(t * 0.35) > 0 ? 1 : 0;
      if (celebT > 0) {
        celebT -= dt;
        if (fx() < dt * 8) parts.push({ k: 'shoot', x: toWorld(clamp(camX + VW * (0.35 + fx() * 0.75), 0, VIS_W - 1)), y: 2 + fx() * 30, vx: -60 - fx() * 40, vy: 22 + fx() * 12, life: 1.1, max: 1.1 });
      }
      if (cayci.mode === 'go') {
        const ddx = cayci.target - cayci.x;
        if (Math.abs(ddx) < 1) { cayci.mode = 'wait'; cayci.waitT = 1.6 + fx() * 1.4; }
        else { cayci.x += Math.sign(ddx) * Math.min(Math.abs(ddx), 16 * dt); cayci.dir = ddx > 0 ? 1 : -1; }
      } else {
        cayci.waitT -= dt;
        if (cayci.waitT < 0) { cayci.mode = 'go'; cayci.target = cayci.target > 850 ? 826 : (fx() < 0.5 ? 868 : 884); }
      }
      for (const p of sitters) { p.sipT -= dt; if (p.sipT < 0) p.sipT = 3 + fx() * 3; }
      kahve.steamT -= dt;
      if (kahve.steamT < 0) { kahve.steamT = 0.3; parts.push({ k: 'steam', x: 807 + fx() * 2, y: 110, vx: fx() * 2 - 1 + gustAt(807) * 4, vy: -6, life: 1.6, max: 1.6 }); }
      kahve.chanT -= dt; if (kahve.burst > 0) kahve.burst -= dt;
      if (kahve.chanT < 0) { kahve.chanT = 0.45; if (fx() < 0.35) newFrame(); else kahve.frame[Math.floor(fx() * 12)] = TV_PAL[Math.floor(fx() * TV_PAL.length)]; }
      camp.sparkT -= dt; camp.smokeT -= dt; camp.steamT -= dt;
      if (camp.sparkT < 0) { camp.sparkT = 0.12 + fx() * 0.15; parts.push({ k: 'spark', x: camp.fx + fx() * 4 - 2, y: camp.fy - 7, vx: fx() * 6 - 3, vy: -14 - fx() * 12, life: 1 + fx() * 0.6, max: 1.4 }); }
      if (camp.smokeT < 0) { camp.smokeT = 0.35; parts.push({ k: 'smoke', x: camp.fx + fx() * 2 - 1, y: camp.fy - 10, vx: 1 + fx() * 2, vy: -6 - fx() * 2, life: 3.2, max: 3.2 }); }
      if (camp.steamT < 0) { camp.steamT = 0.5; parts.push({ k: 'steam', x: camp.fx - 1, y: camp.fy - 14, vx: fx() * 2 - 1, vy: -5, life: 1.2, max: 1.2 }); }

      // muchineko
      const w = neko.walker;
      if (w.pause > 0) w.pause -= dt;
      else { w.x += w.dir * 9 * dt; if (w.x > 1538 || w.x < 1368) { w.dir *= -1; w.pause = 1.5 + fx() * 2; } else if (fx() < dt * 0.15) w.pause = 1 + fx() * 2; }
      neko.fly.x = 1390 + Math.sin(t * 0.9) * 14 + Math.sin(t * 2.3) * 3;
      neko.fly.y = 120 + Math.cos(t * 1.3) * 6;
      const kt = neko.kitten;
      kt.next -= dt; if (kt.jumpT > 0) kt.jumpT -= dt;
      if (kt.next < 0) { kt.jumpT = 0.5; kt.next = 2.5 + fx() * 2.5; kt.x = clamp(kt.x + (neko.fly.x > kt.x ? 4 : -4), 1374, 1404); }
      neko.petalT -= dt;
      if (neko.petalT < 0 && !reduce) {
        neko.petalT = 0.1;
        parts.push({ k: 'petal', x: 1446 + (fx() - 0.5) * 50, y: 92 + fx() * 20, vx: 3, vy: 7 + fx() * 5, gy: 132 + fx() * 24, ph: fx() * TAU, c: fx() < 0.5 ? '#F7B8D2' : '#FCD2E4', big: fx() < 0.3, life: 9, max: 9 });
      }
      neko.zT -= dt;
      if (neko.zT < 0) { neko.zT = 1.6; parts.push({ k: 'z', x: neko.sleeper.x - 3, y: neko.sleeper.y - 9, vx: 1.5, vy: -4, life: 2.2, max: 2.2 }); }

      // up or oops
      barn.cmdT -= dt;
      if (barn.pulse > 0) barn.pulse = Math.max(0, barn.pulse - dt);
      if (barn.cmdT <= 0 && !reduce) flipBarnCmd(false);
      if (barn.fakeT > 0) {
        barn.fakeT -= dt;
        if (barn.fakeT <= 0 && barn.fakeIdx >= 0) {
          const fa = barn.animals[barn.fakeIdx];
          if (barn.cmd === 'up') { fa.hop = 0.52; fa.crouch = 0; }
          else { fa.crouch = 0.6; fa.hop = 0; }
          barn.fakeIdx = -1;
        }
      }
      for (const a of barn.animals) {
        if (a.hop > 0) a.hop = Math.max(0, a.hop - dt);
        if (a.crouch > 0) a.crouch = Math.max(0, a.crouch - dt);
        if (a.bang > 0) a.bang = Math.max(0, a.bang - dt);
      }

      // tombul kavanoz
      updateJar(dt);
      // nekostretch
      updateNekoStretch(dt);

      // pati kulaç
      for (const s of swim) {
        s.rip -= dt;
        if (s.rip < 0) { s.rip = 0.35; const p = swimPos(s); parts.push({ k: 'ripple', x: p.x - p.dir * 3, y: p.y, r: 1, life: 1.2, max: 1.2 }); }
      }
      guard.next -= dt;
      if (guard.next < 0) { guard.next = 5 + fx() * 4; parts.push({ k: 'bang', x: guard.x + 1, y: guard.y - 32, vx: 0, vy: -3, life: 1, max: 1 }); }

      // suçüstü
      disco.noteT -= dt;
      if (disco.noteT < 0) { disco.noteT = 0.5; const sx = fx() < 0.5 ? 464 : 640; parts.push({ k: 'note', x: sx, y: 124, vx: (sx < 552 ? -1 : 1) * (2 + fx() * 3), vy: -9, life: 1.8, max: 1.8, c: TILE[Math.floor(fx() * 5)] }); }
      for (const p of dancers) { if (p.throwT > 0) p.throwT -= dt; if (p.bang > 0) p.bang -= dt; }
      disco.throwNext -= dt;
      if (disco.throwNext < 0 && disco.litter.length + disco.flying.length < 7) {
        disco.throwNext = 2.4 + fx() * 2;
        const pool = dancers.filter((p) => p.mode === 'dance');
        if (pool.length) {
          const p = pool[Math.floor(fx() * pool.length)], tg = pickTarget(p);
          p.throwT = 0.4;
          disco.flying.push({ sx: p.x + 2, sy: p.y - 10, tx: tg.x, ty: tg.y, u: 0, kind: LKINDS[Math.floor(fx() * LKINDS.length)] });
          let wit = null, wd = 1e9;
          for (const o of dancers) { if (o === p) continue; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < wd) { wd = d; wit = o; } }
          if (wit) wit.bang = 1.1;
        }
      }
      for (const f of disco.flying) f.u += dt / 0.6;
      disco.flying = disco.flying.filter((f) => {
        if (f.u >= 1) { disco.litter.push({ x: f.tx, y: f.ty, kind: f.kind, age: 0, claimed: false }); return false; }
        return true;
      });
      for (const l of disco.litter) l.age += dt;
      const busy = dancers.filter((p) => p.mode !== 'dance').length;
      if (busy < 3) {
        const l = disco.litter.find((q) => !q.claimed && q.age > 0.6);
        if (l) {
          let best2 = null, bd2 = 1e9;
          for (const p of dancers) { if (p.mode !== 'dance' || p.throwT > 0) continue; const d = Math.hypot(p.x - l.x, p.y - l.y); if (d < bd2) { bd2 = d; best2 = p; } }
          if (best2) { l.claimed = true; best2.mode = 'go'; best2.target = l; }
        }
      }
      for (const p of dancers) {
        if (p.mode === 'go' || p.mode === 'back') {
          const tx = p.mode === 'go' ? p.target.x - 3 : p.hx, ty = p.mode === 'go' ? p.target.y : p.hy;
          const ddx = tx - p.x, ddy = ty - p.y, d = Math.hypot(ddx, ddy);
          if (d < 1) { if (p.mode === 'go') { p.mode = 'sweep'; p.sweepT = 1.3; p.dir = 1; } else { p.mode = 'dance'; } }
          else { const v = Math.min(d, 26 * dt); p.x += ddx / d * v; p.y += ddy / d * v; p.dir = ddx >= 0 ? 1 : -1; }
        } else if (p.mode === 'sweep') {
          p.sweepT -= dt;
          if (fx() < dt * 10) parts.push({ k: 'dust', x: p.x + 5, y: p.y, vx: 6 + fx() * 6, vy: -3 - fx() * 3, life: 0.5, max: 0.5 });
          if (p.sweepT <= 0) {
            disco.litter = disco.litter.filter((q) => q !== p.target);
            for (let i = 0; i < 4; i++) parts.push({ k: 'spark', x: p.x + 5, y: p.y - 1, vx: fx() * 8 - 4, vy: -8 - fx() * 6, life: 0.5, max: 0.5 });
            p.target = null; p.mode = 'back';
          }
        } else if (p.mode === 'dance' && p.style === 2) {
          p.x = p.hx + (Math.floor(t * 2) % 2 ? 1 : -1);
        }
      }
      extraG = extraG.filter((q) => q.x0 + (t - q.t0) * q.v < WW + 200);
      if (praise.pulse > 0) praise.pulse = Math.max(0, praise.pulse - dt * 1.4);
      praise.timer -= dt;
      if (praise.timer <= 0) flipPraise(false);
      if (hush.pulse > 0) hush.pulse = Math.max(0, hush.pulse - dt * 1.4);
      hush.timer -= dt;
      if (hush.timer <= 0) flipHush(false);
      if (fable.pulse > 0) fable.pulse = Math.max(0, fable.pulse - dt * 1.3);
      if (fable.spin > 0) fable.spin = Math.max(0, fable.spin - dt * 1.8);
      stepParts(dt);
    };

    /* ---------- çizim ---------- */
    const visX = (x, m) => x > camX - m && x < camX + VW + m;
    const drawTree = (it) => {
      if (it.type === 'leafy') {
        ctx.drawImage(it.st, it.sx, it.sy);
        for (const c of it.clumps) ctx.drawImage(c.sp.front, it.cx + c.dx - c.sp.half + c.ox, it.cy + c.dy - c.sp.half + c.oy);
      } else {
        const x0 = it.cx - (it.tw >> 1);
        for (let y = it.baseY; y >= it.trunkTop; y--) {
          const off = Math.round(it.lean * Math.pow((it.baseY - y) / it.Ht, 1.6));
          for (let k = 0; k < it.tw; k++) { ctx.fillStyle = it.bark[k === 0 ? 2 : k === it.tw - 1 ? 0 : 1]; ctx.fillRect(x0 + k + off, y, 1, 1); }
        }
        for (const tr of it.tiers) ctx.drawImage(tr.sp.front, it.cx + tr.ox - tr.sp.half, tr.top - 1 + tr.oy);
      }
    };
    const drawTuft = (g) => {
      for (const b of g.blades) { ctx.fillStyle = b.col; for (let j = 0; j < b.h; j++) ctx.fillRect(g.x + b.x + Math.round(g.amp * b.flex * Math.pow(j / b.h, 1.5)), g.baseY - j, 1, 1); }
    };
    const drawPlayer = (px) => {
      const x = Math.round(px), y = pathY(px) + 1, f = player.moving ? Math.floor(player.walkT * 8) % 2 : 0, d = player.dir;
      R(x - 2, y, 5, 1, 'rgba(0,0,0,0.25)');
      if (f) { R(x - 1, y - 2, 1, 2, '#2A2230'); R(x + 1, y - 3, 1, 2, '#2A2230'); } else { R(x - 1, y - 2, 1, 2, '#2A2230'); R(x + 1, y - 2, 1, 2, '#2A2230'); }
      R(x - 2, y - 9, 5, 7, '#3D4C78'); R(d > 0 ? x - 2 : x + 2, y - 9, 1, 7, '#2B3658');
      R(x - 2, y - 12, 5, 3, '#3D4C78'); R(x - 1, y - 13, 3, 1, '#3D4C78');
      R(d > 0 ? x : x - 1, y - 11, 2, 2, '#E9C3A0'); R(d > 0 ? x + 1 : x - 1, y - 11, 1, 1, '#2A1E18');
      const lx = x + 3 * d, ly = y - 6 + (player.moving ? (f ? 1 : 0) : 0);
      R(lx, ly - 2, 1, 1, '#3B3026'); R(lx - (d > 0 ? 0 : 1), ly - 1, 2, 2, '#FFD66B'); R(lx - (d > 0 ? 0 : 1), ly + 1, 2, 1, '#5A4A3A');
    };

    const draw = () => {
      const vcx = Math.round(camX), vcam = camX;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(sky, 0, 0);
      for (const s of stars) if (Math.sin(t * 2 + s.ph * 5) > 0.75) R(s.x, s.y, 1, 1, '#FFFFFF');
      ctx.drawImage(hills, -Math.round(Math.max(0, vcx) * 0.35), OY + HZ - 34);
      const pseg = segAt(player.x);
      for (const g of SEGS) {
        if (g.v1 <= vcx || g.v0 >= vcx + VW) continue;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, -vcx, OY);
        ctx.beginPath(); ctx.rect(g.v0, -OY, g.v1 - g.v0, VH + 8); ctx.clip();
        if (g.dy < 0) { ctx.fillStyle = P.ground[2]; ctx.fillRect(g.v0, WH + g.dy - 1, g.v1 - g.v0, 1 - g.dy); }
        camX = vcam + g.d;
        drawWorld(vcx + g.d, g.dy, g === pseg ? player.x + g.d : null);
        camX = vcam;
        ctx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, -vcx, OY);
      for (const it of seamTrees) if (visX(it.cx, (it.R || it.Ht * 0.3) + 10)) drawTree(it);
      ctx.globalCompositeOperation = 'source-over';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };
    const drawWorld = (cx, dy, pw) => {
      ctx.setTransform(1, 0, 0, 1, -cx, OY + dy);
      ctx.drawImage(bg, Math.max(0, cx), 0, VW, WH, Math.max(0, cx), 0, VW, WH);
      if (cx < 0) { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(bg, 0, 0, -cx, WH, 0, 0, -cx, WH); ctx.restore(); }

      if (visX(1146, 90)) {
        for (let i = 0; i < 18; i++) {
          const sx = POND.cx - POND.rx + ((i * 37 + t * (5 + (i % 3) * 2)) % (POND.rx * 2));
          const sy = POND.cy - POND.ry + 3 + ((i * 7) % (POND.ry * 2 - 6));
          if (((sx - POND.cx) / (POND.rx - 4)) ** 2 + ((sy - POND.cy) / (POND.ry - 2)) ** 2 < 1) R(sx, sy, 2 + (i % 3), 1, i % 2 ? '#4E92B0' : '#6FB4D0');
        }
      }
      drawIsland();
      if (visX(552, 100)) drawFloor();

      const ents = [];
      const add = (y, x, m, f) => { if (visX(x, m)) ents.push({ y: y, f: f }); };
      for (const it of trees) add(it.baseY, it.cx, (it.R || it.Ht * 0.3) + 10, () => drawTree(it));
      for (const g of tufts) add(g.baseY, g.x, 6, () => drawTuft(g));
      add(128, 92, 24, drawCabin);
      add(146, 1695, 50, drawMailbox);
      add(126, 192, 20, () => ctx.drawImage(tentSprite, 176, 106));
      add(camp.fy, camp.fx, 20, drawFire);
      add(139, 226, 10, () => drawMonkSit(226, 139));
      add(monk2.y, monk2.x, 12, () => drawMonkStand(monk2));
      add(fox.y, fox.x, 12, drawFox);
      add(rabbit.y, rabbit.x, 10, drawRabbit);
      add(owl.y, owl.x, 10, drawOwl);
      neko.sitters.forEach((c) => add(c.y, c.x, 10, () => drawCatSit(c)));
      add(neko.sleeper.y + 1, neko.sleeper.x, 10, () => drawSleeper(neko.sleeper));
      add(neko.walker.y, neko.walker.x, 10, () => drawWalker(neko.walker));
      add(neko.kitten.y, neko.kitten.x, 10, () => drawKitten(neko.kitten));
      add(neko.fly.y + 14, neko.fly.x, 4, drawFly);
      add(128, 1498, 10, drawLantern);
      add(115, BARN.cx, 70, drawBarnBackdrop);
      barn.animals.forEach((a) => add(a.y, a.x, 14, () => drawBarnAnimal(a)));
      add(JAR.base, JAR.cx, 50, drawJar);
      add(NEKO_BOARD.y0 + NEKO_BOARD.cell * 5, NEKO_BOARD.cx, 54, drawNekoStretch);
      add(PRAISE.y1, PRAISE.cx, 56, drawPraise);
      add(HUSH.y1, HUSH.cx, 56, drawHush);
      add(FABLE.y1, FABLE.cx, 60, drawFable);
      add(chick.y, chick.x, 10, drawChick);
      add(sleepyFrog.y + 1, sleepyFrog.x, 12, drawSleepyFrog);
      swim.forEach((s) => { const p = swimPos(s); add(p.y, p.x, 10, () => drawSwimmer(s)); });
      add(guard.y, guard.x, 10, drawGuard);
      add(122, 1212, 30, drawDock);
      add(104, 850, 70, drawLights);
      add(132, 812, 20, drawKiosk);
      add(124, 906, 12, drawTV);
      add(141, 862, 8, () => drawTable(862, 141));
      add(133, 898, 8, () => drawTable(898, 133));
      sitters.forEach((p) => add(p.y + 0.5, p.x, 8, () => drawSitter(p)));
      add(cayci.y, cayci.x, 10, drawCayci);
      add(dockCat.y, dockCat.x, 10, () => drawCatSit(dockCat));
      reeds.forEach((r) => add(r.y, r.x, 4, () => drawReed(r)));
      add(110, 552, 100, drawTruss);
      add(141, 464, 8, () => drawSpeaker(464));
      add(141, 640, 8, () => drawSpeaker(640));
      disco.litter.forEach((l) => add(l.y - 0.5, l.x, 6, () => drawLitter(l)));
      dancers.forEach((p) => add(p.y, p.x, 10, () => drawPerson(p)));
      if (pw !== null) add(pathY(pw) + 1, pw, 10, () => drawPlayer(pw));
      ents.sort((a, b) => a.y - b.y);
      for (const e of ents) e.f();

      for (const f of disco.flying) {
        const x = f.sx + (f.tx - f.sx) * f.u, y = f.sy + (f.ty - f.sy) * f.u - Math.sin(Math.PI * f.u) * 12;
        drawLitter({ x: x, y: y, kind: f.kind });
      }
      if (visX(246, 160)) for (const q of camp.flies) {
        if (Math.sin(t * 2 + q.ph * 3) > 0.2) R(q.x0 + Math.sin(t * q.sp + q.ph) * 10, q.y0 + Math.cos(t * q.sp * 1.3 + q.ph) * 5, 1, 1, '#F6F59A');
      }
      drawParts();

      ctx.globalCompositeOperation = 'lighter';
      glow(99, 120, 18, '255,190,100', 0.26);
      glow(1714, 125, 30, '255,220,150', 0.28);
      const fl = camp.flick[3];
      glow(camp.fx, camp.fy - 4, 52 + fl, '255,140,60', 0.3);
      glow(camp.fx, camp.fy - 4, 14, '255,210,120', 0.35);
      glow(192, 122, 12, '255,170,90', 0.18);
      glow(Math.round(islandX() - 2), 28, 16, '255,170,90', 0.22);
      if (visX(246, 160)) for (const q of camp.flies) if (Math.sin(t * 2 + q.ph * 3) > 0.2) glow(q.x0 + Math.sin(t * q.sp + q.ph) * 10, q.y0 + Math.cos(t * q.sp * 1.3 + q.ph) * 5, 4, '240,240,140', 0.35);
      glow(1501, 115, 28, '255,130,170', 0.24);
      glow(1446, 112, 70, '255,150,200', 0.07);
      if (visX(BARN.cx, 120)) {
        glow(BARN.x0 + 1, 88, 22, '255,214,120', 0.28);
        glow(BARN.x1 - 1, 88, 22, '255,214,120', 0.28);
        glow(BARN.cx, 96, 36 + (barn.pulse > 0 ? 8 : 0), barn.cmd === 'up' ? '244,185,66' : '43,179,177', 0.26);
        glow(BARN.cx, 128, 72, '244,185,66', 0.11);
      }
      if (visX(JAR.cx, 120)) {
        glow(JAR.cx, 118, 46 + (jar.pulse > 0 ? 8 : 0), '255,226,150', 0.16 + (jar.pulse > 0 ? 0.08 : 0));
        glow(Math.round(jar.aim), JAR.top - 12, 10, '255,240,190', 0.2);
        if (jar.warn > 0) glow(JAR.cx, JAR.line, 30, '255,90,78', 0.16);
      }
      if (visX(NEKO_BOARD.cx, 120)) {
        glow(NEKO_BOARD.cx, 116, 48 + (nekoBoard.pulse > 0 ? 10 : 0), '255,226,110', 0.18 + (nekoBoard.pulse > 0 ? 0.1 : 0));
      }
      if (visX(PRAISE.cx, 120)) {
        glow(PRAISE.cx, 114, 52 + (praise.pulse > 0 ? 12 : 0), '255,158,181', 0.22 + (praise.pulse > 0 ? 0.12 : 0));
      }
      if (visX(HUSH.cx, 120)) {
        glow(HUSH.cx + 22, 110, 20, '244,185,66', 0.34);
        glow(HUSH.cx, 114, 50 + (hush.pulse > 0 ? 12 : 0), '216,183,122', 0.2 + (hush.pulse > 0 ? 0.12 : 0));
      }
      if (visX(FABLE.cx, 120)) {
        glow(FABLE.cx + 16, 112, 24, '255,220,130', 0.3);
        glow(FABLE.cx, 106, 48 + (fable.pulse > 0 ? 14 : 0), '234,199,139', 0.2 + (fable.pulse > 0 ? 0.14 : 0));
      }
      glow(1146, 122, 84, '80,170,230', 0.1);
      if (visX(850, 120)) {
        glow(852, 118, 64, '255,180,100', 0.17);
        const tvc = rgb(kahve.frame[5] || '#F3ECDD');
        glow(906, 116, 26 + (kahve.burst > 0 ? 6 : 0), tvc.join(','), 0.22);
        glow(810, 120, 16, '255,200,120', 0.22);
      }
      const bf = (t * 2) % 1, pulse = 0.1 + (1 - bf) * 0.08;
      glow(552, 125, 100, '190,110,255', pulse);
      if (visX(552, 130)) {
        for (let k = 0; k < 4; k++) {
          const ex = 552 + Math.sin(t * 0.9 + k * 1.57) * 62, col = rgb(TILE[k]);
          ctx.fillStyle = 'rgba(' + col.join(',') + ',0.12)';
          ctx.beginPath(); ctx.moveTo(552, 80); ctx.lineTo(ex - 6, 136); ctx.lineTo(ex + 6, 136); ctx.closePath(); ctx.fill();
          glow(ex, 134, 12, col.join(','), 0.3);
        }
      }
      if (pw !== null) glow(pw + 3 * player.dir, pathY(pw) - 5, 24 + Math.sin(t * 9) * 1.5, '255,200,110', 0.26);
      ctx.globalCompositeOperation = 'source-over';
    };

    const frame = (now) => {
      raf = 0;
      if (!alive || !visible) return;
      const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
      lastT = now; t += dt;
      update(dt);
      tickAcc += dt;
      if (tickAcc >= 0.1) { tickAcc %= 0.1; updatePoses(); }
      mixAcc += dt;
      if (mixAcc > 0.25) {
        mixAcc = 0;
        const near = (z) => { const m = clamp(1 - Math.abs(player.x - z.cx) / 210, 0, 1); return m * m * (3 - 2 * m); };
        audio.setMix([
          near(ZONES[1]),
          Math.max(near(ZONES[4]), near(ZONES[2]) * 0.6, near(ZONES[3]) * 0.5),
          0,
          near(ZONES[8]),
          0,
          near(ZONES[7]),
          near(ZONES[5]),
          near(ZONES[6])
        ]);
      }
      oddFrame = !oddFrame;
      if (!coarse || oddFrame) draw();
      const el = hooks.bubble && hooks.bubble();
      if (el && zoneNow >= 0) {
        const z = ZONES[zoneNow];
        stillT = begun && !player.moving && Math.abs(player.x - z.cx) < 80 ? stillT + dt : 0;
        const top = (wrapOf().clientHeight || VH * S) - VH * S;
        const bw = el.offsetWidth || 160, cw0 = wrapOf().clientWidth || VW * S;
        let sx = Math.round(clamp((z.say[0] - camX) * S, bw / 2 + 8, Math.max(bw / 2 + 8, cw0 - bw / 2 - 8)));
        let sy = Math.round((z.say[1] + OY) * S + top);
        const card = hooks.card && hooks.card();
        if (card && card.offsetHeight) {
          const minY = card.offsetTop + card.offsetHeight + 12 + (el.offsetHeight || 40);
          const overlapX = sx + bw / 2 > card.offsetLeft && sx - bw / 2 < card.offsetLeft + card.offsetWidth;
          const cardTop = card.offsetTop < (wrapOf().clientHeight || VH * S) * 0.3;
          const overlapY = sy > card.offsetTop && sy - (el.offsetHeight || 40) < card.offsetTop + card.offsetHeight;
          if (cardTop) { if (overlapX && sy < minY) sy = minY; }
          else if (overlapX && overlapY) sx = Math.round(Math.min(card.offsetLeft + card.offsetWidth + bw / 2 + 12, cw0 - bw / 2 - 8));
        }
        el.style.transform = 'translate(' + sx + 'px,' + sy + 'px) translate(-50%,-100%)';
        el.style.opacity = stillT > 0.35 ? '1' : '0';
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && alive && visible) { lastT = 0; raf = requestAnimationFrame(frame); } };

    const layout = () => {
      const cw = wrapOf().clientWidth, ch = wrapOf().clientHeight;
      if (!cw || !ch) { if (!sky) { S = 4; VW = 320; VH = 200; OY = 20; cv.width = VW; cv.height = VH; sky = buildSky(); hills = buildHills(); } return; }
      const portrait = ch > cw;
      const s = portrait
        ? Math.max(2, Math.min(Math.floor(ch / 180), Math.floor(cw / 120)))
        : Math.max(2, Math.min(Math.floor(ch / 190), Math.floor(cw / 300)));
      const vw = Math.ceil(cw / s), vh = Math.max(WH, Math.ceil(ch / s));
      if (vw === VW && vh === VH && s === S && sky) return;
      S = s; VW = vw; VH = vh; OY = VH - WH;
      cv.width = VW; cv.height = VH;
      cv.style.width = (VW * S) + 'px'; cv.style.height = (VH * S) + 'px';
      ctx.imageSmoothingEnabled = false;
      sky = buildSky(); hills = buildHills();
      camX = clamp(player.x - VW * 0.5, 0, Math.max(0, VIS_W - VW));
      if (!raf) { updatePoses(); draw(); }
      start();
    };

    placeTrees();
    bg = buildBg();
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = setTimeout(layout, 120); };
    window.addEventListener('resize', onResize);
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(onResize); ro.observe(wrapOf()); }
    const onVis = () => {
      visible = !document.hidden;
      if (audio && audio.setSuspend) audio.setSuspend(document.hidden);
      if (visible) start();
    };
    document.addEventListener('visibilitychange', onVis);
    layout();

    const triggerZoneInteract = (zi) => {
      const z = clamp(typeof zi === 'number' ? zi : zoneNow, 0, ZONES.length - 1);
      begun = true;
      let detail = null;
      if (z === 0) {
        for (let i = 0; i < 4; i++) parts.push({ k: 'heart', x: 92 + (fx() - 0.5) * 14, y: 98, vx: (fx() - 0.5) * 8, vy: -8 - fx() * 6, life: 1.4, max: 1.4 });
      } else if (z === 1) {
        for (let i = 0; i < 24; i++) parts.push({ k: 'spark', x: camp.fx, y: camp.fy - 6, vx: fx() * 30 - 15, vy: -20 - fx() * 25, g: 30, life: 1.2, max: 1.2 });
      } else if (z === 2) {
        flipPraise(true);
      } else if (z === 3) {
        flipHush(true);
      } else if (z === 4) {
        neko.sitters.concat([neko.sleeper, neko.walker, neko.kitten]).forEach((c) => parts.push({ k: 'heart', x: c.x, y: c.y - 14, vx: (fx() - 0.5) * 6, vy: -7, life: 1.4, max: 1.4 }));
      } else if (z === 5) {
        if (jar.clearT <= 0 && jar.balls.length < 13) { addFriend(JAR.cx + (fx() - 0.5) * 16, JAR.top + 4, jar.next, 20); jar.next = nextTier(); jar.dropT = Math.max(jar.dropT, 1.2); }
        for (let i = 0; i < 8; i++) parts.push({ k: 'spark', x: JAR.cx + (fx() - 0.5) * 20, y: JAR.top + 10, vx: (fx() - 0.5) * 18, vy: -12 - fx() * 10, life: 1.0, max: 1.0 });
      } else if (z === 6) {
        advanceNekoBoard(true);
      } else if (z === 7) {
        flipBarnCmd(true);
        detail = barn.cmd === 'up' ? 'UP' : 'OOPS';
      } else if (z === 8) {
        for (let i = 0; i < 30; i++) parts.push({ k: 'dot', c: TILE[i % 5], x: 552 + (fx() - 0.5) * 40, y: 120, vx: fx() * 40 - 20, vy: -20 - fx() * 30, g: 45, life: 1.4, max: 1.4 });
      } else if (z === 9) {
        for (let i = 0; i < 4; i++) parts.push({ k: 'letter', x: 1694 + i * 3, y: 126, vx: fx() * 10 - 5, vy: -12 - fx() * 8, life: 1.6, max: 1.6 });
      }
      if (audio && audio.playSfx) audio.playSfx(z);
      if (windOn) extraG.push({ t0: t, x0: toWorld(ZONES[z].cx) - 40, v: 75, k: 0.9, w: 45 });
      if (hooks.onInteract) hooks.onInteract(z, detail);
      start();
      return detail;
    };

    return {
      begin: () => { begun = true; walkTo(ZONES[0].stop); start(); },
      jump: (i) => {
        const z = ZONES[clamp(i, 0, ZONES.length - 1)];
        begun = true; player.x = z.stop; player.target = z.stop; player.v = 0; player.fk = 1; player.dir = 1;
        camX = clamp(z.stop + (z.cx - z.stop) * clamp(0.75 - VW / 1200, 0.3, 0.7) - VW * 0.5, 0, Math.max(0, VIS_W - VW));
        start();
      },
      go: (i) => { begun = true; walkTo(ZONES[clamp(i, 0, ZONES.length - 1)].stop); start(); },
      interact: (i) => triggerZoneInteract(i),
      hold: (d) => { if (d) begun = true; player.hold = d; if (!d) player.target = player.x; },
      tap: (cx0, cy0, rect, stay) => {
        const vx = camX + (cx0 - rect.left) / S, tg = segAt(vx);
        const wx = vx + tg.d, wy = (cy0 - rect.top) / S - OY - tg.dy;
        begun = true; if (!stay) walkTo(vx);
        let hitZone = -1, hitDetail = null;
        if (wx > 1686 && wx < 1704 && wy > 124 && wy < 146) { hitZone = 9; for (let i = 0; i < 3; i++) parts.push({ k: 'letter', x: 1694 + i * 3, y: 126, vx: fx() * 10 - 5, vy: -12 - fx() * 8, life: 1.6, max: 1.6 }); }
        if (wx > 80 && wx < 106 && wy > 104 && wy < 128) { hitZone = 0; parts.push({ k: 'heart', x: 92, y: 98, vx: 0, vy: -6, life: 1.4, max: 1.4 }); }
        if (Math.hypot(wx - camp.fx, wy - camp.fy) < 14) { hitZone = 1; for (let i = 0; i < 24; i++) parts.push({ k: 'spark', x: camp.fx, y: camp.fy - 6, vx: fx() * 30 - 15, vy: -20 - fx() * 25, g: 30, life: 1.2, max: 1.2 }); }
        if (wx > PRAISE.x0 - 6 && wx < PRAISE.x1 + 16 && wy > PRAISE.y0 - 8 && wy < PRAISE.y1 + 6) { hitZone = 2; flipPraise(true); }
        if (wx > HUSH.x0 - 6 && wx < HUSH.x1 + 8 && wy > HUSH.y0 - 8 && wy < HUSH.y1 + 6) { hitZone = 3; flipHush(true); }
        const cats = neko.sitters.concat([neko.sleeper, neko.walker, neko.kitten, fox, rabbit, { x: owl.x, y: owl.y - 4 }]);
        for (const c of cats) if (Math.hypot(wx - c.x, wy - (c.y - 5)) < 9) { if (hitZone < 0) hitZone = 4; parts.push({ k: 'heart', x: c.x, y: c.y - 14, vx: 0, vy: -6, life: 1.4, max: 1.4 }); }
        if (wx > FLOOR.x0 && wx < FLOOR.x1 && wy > FLOOR.y0 - 20 && wy < FLOOR.y1) { hitZone = 8; for (let i = 0; i < 30; i++) parts.push({ k: 'dot', c: TILE[i % 5], x: wx, y: wy - 10, vx: fx() * 40 - 20, vy: -20 - fx() * 30, g: 45, life: 1.4, max: 1.4 }); }
        if (wx > BARN.x0 - 4 && wx < BARN.x1 + 4 && wy > 80 && wy < BARN.y1 + 6) { hitZone = 7; flipBarnCmd(true); hitDetail = barn.cmd === 'up' ? 'UP' : 'OOPS'; }
        if (wx > JAR.x0 - 4 && wx < JAR.x1 + 4 && wy > JAR.top - 20 && wy < JAR.base + 2 && jar.clearT <= 0 && jar.balls.length < 13) { hitZone = 5; addFriend(clamp(wx, JAR.x0 + 4, JAR.x1 - 4), JAR.top + 4, jar.next, 20); jar.next = nextTier(); jar.dropT = Math.max(jar.dropT, 1.2); }
        if (wx > NEKO_BOARD.x0 - 8 && wx < NEKO_BOARD.x0 + NEKO_BOARD.cell * 5 + 8 && wy > NEKO_BOARD.y0 - 8 && wy < NEKO_BOARD.y0 + NEKO_BOARD.cell * 5 + 8) { hitZone = 6; advanceNekoBoard(true); }
        for (const f of [chick, sleepyFrog]) if (Math.hypot(wx - f.x, wy - (f.y - 6)) < 9) parts.push({ k: 'heart', x: f.x, y: f.y - 16, vx: 0, vy: -6, life: 1.4, max: 1.4 });
        for (const a of barn.animals) if (Math.hypot(wx - a.x, wy - (a.y - 6)) < 9) parts.push({ k: 'heart', x: a.x, y: a.y - 16, vx: 0, vy: -6, life: 1.4, max: 1.4 });
        if (hitZone >= 0) {
          if (audio && audio.playSfx) audio.playSfx(hitZone);
          if (hooks.onInteract) hooks.onInteract(hitZone, hitDetail);
        }
        if (windOn) extraG.push({ t0: t, x0: wx - 40, v: 75, k: 0.9, w: 45 });
        start();
      },
      setSound: (on) => audio.setOn(on),
      celebrate: () => { celebT = 4.5; start(); },
      setVisible: (v) => { visible = !!v && !document.hidden; if (audio && audio.setSuspend) audio.setSuspend(document.hidden); if (visible) start(); },
      stop: () => {
        alive = false; if (raf) cancelAnimationFrame(raf);
        window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis);
        clearTimeout(rt); if (ro) ro.disconnect(); audio.stop();
      }
    };
  }

};
