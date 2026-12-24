/*
  Penalty shootout. Plain canvas, no libraries, everything drawn in code at
  240x270 and scaled up by CSS.

  The script of the match lives in these two lists:
*/
const SAVED = [1, 4];                                  // your shots the keeper always saves
const UTD = [                                          // United's kick before each of yours
  // to: where the ball goes. dive: which way the Bayern keeper goes (column, row).
  { goal: true,  word: "GOAL",  to: [176, 90],  dive: [-1, 0], number: "10", hair: "#17141a", skin: "#c98a5a" },
  { goal: false, word: "BAR!",  to: [146, 75],  dive: [1, 1],  number: "14", hair: "#e8c15a", skin: "#f0c39a" },
  { goal: true,  word: "GOAL",  to: [64, 124],  dive: [1, 0],  number: "18", hair: "#7a3b1c", skin: "#f0c39a" },
  { goal: false, word: "WIDE!", to: [216, 112], dive: [1, 0],  number: "22", hair: "#17141a", skin: "#8a5a3a" },
  { goal: false, word: "OVER!", to: [112, 56],  dive: [-1, 1], number: "19", hair: "#6b4426", skin: "#f0c39a" }
];
const SHOTS = 5;

{
const W = 240, H = 270;
const canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
const keysEl = document.getElementById("keys"), live = document.getElementById("live");
const pad = document.getElementById("pad"), startBtn = document.getElementById("start");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Small helpers ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = t => Math.max(0, Math.min(1, t));
const easeOut = t => 1 - (1 - t) ** 3;
const pick = list => list[Math.floor(Math.random() * list.length)];
const layer = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c.getContext("2d"); };
const box = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
function line(c, col, x0, y0, x1, y1, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) box(c, col, lerp(x0, x1, i / n) - w / 2, lerp(y0, y1, i / n) - w / 2, w, w);
}
function disc(c, col, x, y, r) {
  for (let dy = -Math.ceil(r); dy <= r; dy++) {
    const half = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
    if (half) box(c, col, x - half, y + dy, half * 2, 1);
  }
}

/* ---------- 5x7 pixel font, one number per column ---------- */
const FONT = {
  "!": "00005F0000", "'": "0000070000", "-": "0808080808", ".": "0060600000", ",": "0050300000",
  0: "3E5149453E", 1: "00427F4000", 2: "4261514946", 3: "2141454B31", 4: "1814127F10",
  5: "2745454539", 6: "3C4A494930", 7: "0171090503", 8: "3649494936", 9: "064949291E",
  A: "7E1111117E", B: "7F49494936", C: "3E41414122", D: "7F4141221C", E: "7F49494941", F: "7F09090901",
  G: "3E4149497A", H: "7F0808087F", I: "00417F4100", J: "2040413F01", K: "7F08142241", L: "7F40404040",
  M: "7F020C027F", N: "7F0408107F", O: "3E4141413E", P: "7F09090906", Q: "3E4151215E", R: "7F09192946",
  S: "4649494931", T: "01017F0101", U: "3F4040403F", V: "1F2040201F", W: "3F4038403F", X: "6314081463",
  Y: "0708700807", Z: "6151494543"
};
const textWidth = (s, k) => s.length * 6 * k - k;
function glyphs(c, col, s, x, y, k) {
  c.fillStyle = col;
  [...s].forEach((ch, i) => {
    const g = FONT[ch];
    if (g) for (let a = 0; a < 5; a++) {
      const bits = parseInt(g.substr(a * 2, 2), 16);
      for (let b = 0; b < 7; b++) if (bits >> b & 1) c.fillRect(x + (i * 6 + a) * k, y + b * k, k, k);
    }
  });
}
function text(c, s, x, y, k = 1, col = "#fff", align = "center", outline = "#17141a") {
  x = Math.round(align === "center" ? x - textWidth(s, k) / 2 : align === "right" ? x - textWidth(s, k) : x);
  y = Math.round(y);
  if (outline) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 2; dy++) glyphs(c, outline, s, x + dx * (k > 1 ? 2 : 1), y + dy * (k > 1 ? 2 : 1), k);
  glyphs(c, col, s, x, y, k);
}

/* ---------- Pitch, stands and goal ---------- */
const GOAL = { l: 40, r: 200, top: 76, base: 134 };
const SPOT = { x: 124, y: 212 };
const spotFor = (col, row) => ({ x: 120 + col * 58, y: GOAL.base - (row ? (col ? 46 : 50) : 8) });

function makeStadium(frame) {
  const c = layer();
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  box(c, "#1b1436", 0, 0, W, H);
  // crowd
  const shirts = ["#dc052d", "#dc052d", "#dc052d", "#f4f1ea", "#a80322", "#3f6fd8", "#ffc53d"];
  const skins = ["#f0c39a", "#c98a5a", "#8a5a3a", "#f0c39a"];
  for (let row = 0; row < 9; row++) {
    const y = 27 + row * 8;
    box(c, row % 2 ? "#231a45" : "#1e173c", 0, y, W, 8);
    for (let x = (row % 2) * 3 - 2; x < W; x += 6) {
      const a = rnd(), s = shirts[Math.floor(rnd() * shirts.length)], k = skins[Math.floor(rnd() * 4)];
      if (a < .08) continue;
      const up = (Math.floor(a * 100) + frame) % 2;
      box(c, s, x, y + 4 - up, 5, 5);
      box(c, k, x + 1, y + 1 - up, 3, 3);
      if (up && a > .6) { box(c, k, x - 1, y, 1, 4); box(c, k, x + 5, y, 1, 4); }
    }
  }
  // the stand gets darker towards the back
  c.fillStyle = "#1b143699"; c.fillRect(0, 27, W, 14);
  c.fillStyle = "#1b143655"; c.fillRect(0, 41, W, 14);
  // ad boards
  box(c, "#0f0c1c", 0, 99, W, 17);
  box(c, "#dc052d", 0, 100, W, 14);
  text(c, "SERVUS", 1, 104, 1, "#fff", "left", null);
  text(c, "MUNICH", W, 104, 1, "#fff", "right", null);
  // pitch: mown stripes that widen towards you
  let y = 116;
  for (let i = 0; y < H; i++) { const h = 7 + i * 4; box(c, i % 2 ? "#23773a" : "#2a8a44", 0, y, W, h); y += h; }
  // markings
  const chalk = "#d9f2dc";
  box(c, chalk, 0, GOAL.base, W, 2);
  line(c, chalk, 22, GOAL.base, 6, 160, 2); box(c, chalk, 6, 160, 228, 2); line(c, chalk, 218, GOAL.base, 234, 160, 2);
  box(c, chalk, SPOT.x - 5, SPOT.y + 5, 10, 3);
  return c.canvas;
}
const stadium = [makeStadium(0), makeStadium(1)];

function drawNet(hit) {
  const col = "#e9ecff70", pull = (x, y) => {
    if (!hit) return [x, y];
    const dx = x - hit.x, dy = y - hit.y, f = Math.exp(-(dx * dx + dy * dy) / 260) * hit.power;
    return [x - dx * f * .35, y - dy * f * .35 - f * 5];
  };
  ctx.fillStyle = "#0b081855"; ctx.fillRect(GOAL.l, GOAL.top, GOAL.r - GOAL.l, GOAL.base - GOAL.top);
  const L = GOAL.l + 2, T = GOAL.top + 2, step = 8;
  for (let x = L; x <= GOAL.r; x += step) for (let y = T; y <= GOAL.base; y += step) {
    const p = pull(x, y);
    if (x + step <= GOAL.r) line(ctx, col, ...p, ...pull(x + step, y));
    if (y + step <= GOAL.base) line(ctx, col, ...p, ...pull(x, y + step));
  }
}
function drawFrame() {
  for (const x of [GOAL.l - 4, GOAL.r]) { box(ctx, "#fff", x, GOAL.top - 4, 4, 62); box(ctx, "#b9bed6", x + 3, GOAL.top, 1, 58); }
  box(ctx, "#fff", GOAL.l - 4, GOAL.top - 4, 168, 4); box(ctx, "#b9bed6", GOAL.l, GOAL.top - 1, 160, 1);
}

/* ---------- Players: a few joints, blended between poses, then outlined ---------- */
const art = layer(), shade = layer();
function outlined(draw) {
  art.clearRect(0, 0, W, H); draw(art);
  shade.globalCompositeOperation = "copy"; shade.drawImage(art.canvas, 0, 0);
  shade.globalCompositeOperation = "source-in"; shade.fillStyle = "#17141a"; shade.fillRect(0, 0, W, H);
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.drawImage(shade.canvas, x, y);
  ctx.drawImage(art.canvas, 0, 0);
}
const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k => [k, [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)]]));
const mirror = p => { const m = ([x, y]) => [-x, y]; return { head: m(p.head), neck: m(p.neck), hip: m(p.hip), hl: m(p.hr), hr: m(p.hl), fl: m(p.fr), fr: m(p.fl) }; };

const KEEPER = {
  ready:  { head: [0, -38], neck: [0, -30], hip: [0, -17], hl: [-15, -23], hr: [15, -23], fl: [-8, 0], fr: [8, 0] },
  high:   { head: [40, -37], neck: [33, -32], hip: [20, -24], hl: [54, -47], hr: [56, -42], fl: [2, -20], fr: [5, -12] },
  low:    { head: [40, -14], neck: [33, -9], hip: [19, -7], hl: [55, -12], hr: [55, -5], fl: [1, -9], fr: [3, -3] },
  jump:   { head: [0, -42], neck: [0, -34], hip: [0, -21], hl: [-5, -52], hr: [5, -52], fl: [-5, -5], fr: [6, -7] },
  crouch: { head: [0, -27], neck: [0, -20], hip: [0, -9], hl: [-5, -8], hr: [5, -8], fl: [-11, 0], fr: [11, 0] },
  sad:    { head: [0, -30], neck: [0, -24], hip: [0, -11], hl: [-7, -31], hr: [7, -31], fl: [-7, 0], fr: [7, 0] }
};
const UTD_KEEPER = { light: "#27cf6d", main: "#12a150", deep: "#0d7d3d", hair: "#e8c15a", badge: "#dc052d" };
const FCB_KEEPER = { light: "#6fa8ff", main: "#3f6fd8", deep: "#2a4ea3", hair: "#6b4426", badge: "#fff" };
function drawKeeper(p, ox, oy, kit = UTD_KEEPER) {
  const at = ([x, y]) => [ox + x, oy + y];
  const head = at(p.head), neck = at(p.neck), hip = at(p.hip);
  outlined(c => {
    for (const [f, s] of [[p.fl, -3], [p.fr, 3]]) {
      const foot = at(f), hx = hip[0] + s, knee = [(hx + foot[0]) / 2 + s * .6, (hip[1] + foot[1]) / 2 - 1];
      line(c, "#17141a", hx, hip[1], ...knee, 6);
      line(c, "#f0c39a", ...knee, ...foot, 4);
      line(c, "#1b1f2a", (knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2, ...foot, 4);
      box(c, "#fff", foot[0] - 3, foot[1] - 2, 6, 3);
    }
    line(c, kit.main, ...neck, ...hip, 13);
    line(c, kit.light, neck[0] - 2, neck[1] - 1, hip[0] - 2, hip[1] - 3, 6);
    box(c, "#17141a", hip[0] - 6, hip[1] - 1, 13, 4);
    box(c, kit.badge, neck[0] + 2, neck[1] + 1, 3, 3); box(c, "#ffd23d", neck[0] + 3, neck[1] + 2, 1, 1);
    for (const [h, s] of [[p.hl, -6], [p.hr, 6]]) {
      const hand = at(h), sh = [neck[0] + s, neck[1]], el = [(sh[0] + hand[0]) / 2 + s * .4, (sh[1] + hand[1]) / 2 + 2];
      line(c, kit.main, ...sh, ...el, 5); line(c, kit.deep, ...el, ...hand, 4);
      box(c, "#fff", hand[0] - 3, hand[1] - 3, 6, 6); box(c, "#ff7a1a", hand[0] - 3, hand[1] + 1, 6, 1);
    }
    disc(c, "#f0c39a", ...head, 6);
    disc(c, kit.hair, head[0], head[1] - 3, 5); box(c, "#f0c39a", head[0] - 4, head[1] - 2, 8, 4);
    box(c, "#17141a", head[0] - 3, head[1] - 1, 1, 2); box(c, "#17141a", head[0] + 2, head[1] - 1, 1, 2);
    box(c, "#a4583c", head[0] - 1, head[1] + 3, 3, 1);
  });
}

const stand = { hl: [-21, -36], hr: [21, -36], fl: [-8, 0], fr: [8, 0], hip: [0, -34] };
const KICKER = {
  stand,
  runA: { hl: [-22, -48], hr: [19, -32], fl: [-6, -13], fr: [7, 0], hip: [0, -35] },
  runB: { hl: [-19, -32], hr: [22, -48], fl: [-7, 0], fr: [6, -13], hip: [0, -35] },
  back: { hl: [-29, -58], hr: [22, -36], fl: [-6, 0], fr: [15, -14], hip: [-1, -34] },
  kick: { hl: [-29, -50], hr: [25, -46], fl: [-6, 0], fr: [15, -10], hip: [1, -35] },
  cheer: { hl: [-22, -92], hr: [22, -92], fl: [-9, 0], fr: [9, 0], hip: [0, -34] },
  sad: { hl: [-9, -80], hr: [9, -80], fl: [-8, 0], fr: [8, 0], hip: [0, -33] }
};
const TM25 = { name: "TM", number: "25", ink: "#fff", shirt: "#dc052d", shirt2: "#a80322", trim: "#fff", shorts: "#dc052d", shorts2: "#a80322", socks: "#dc052d", skin: "#f0c39a", hair: "#6b4426", hair2: "#8a5a33" };
// United travel in white, so nobody mistakes them for you
const utdKit = k => ({ name: "UTD", number: k.number, ink: "#c8102e", shirt: "#f4f1ea", shirt2: "#cfcbd6", trim: "#17141a", shorts: "#2a2733", shorts2: "#17141a", socks: "#f4f1ea", skin: k.skin, hair: k.hair, hair2: k.hair });
function drawKicker(p, ox, oy, kit = TM25) {
  ox = Math.round(ox); oy = Math.round(oy);
  const RED = kit.shirt, DEEP = kit.shirt2, SKIN = kit.skin, hx = ox + Math.round(p.hip[0]), hy = oy + Math.round(p.hip[1]);
  const arm = (c, h, s) => {
    const hand = [ox + h[0], oy + h[1]], sh = [hx + s * 14, hy - 26];
    const el = [(sh[0] + hand[0]) / 2 + s * 4, (sh[1] + hand[1]) / 2 + 1];
    line(c, SKIN, ...el, ...hand, 5); line(c, s < 0 ? RED : DEEP, ...sh, ...el, 8);
    box(c, kit.trim, el[0] - 4, el[1] - 1, 8, 2);
  };
  outlined(c => {
    for (const [f, s] of [[p.fl, -1], [p.fr, 1]]) {
      const foot = [ox + f[0], oy + f[1]], top = [hx + s * 7, hy + 5], knee = [(top[0] + foot[0]) / 2 + s, (top[1] + foot[1]) / 2 + 1];
      line(c, SKIN, ...top, ...knee, 8);
      line(c, kit.socks, knee[0], knee[1] + 3, foot[0], foot[1] - 3, 7);
      box(c, kit.trim, knee[0] - 3, knee[1], 7, 2);
      box(c, "#17141a", foot[0] - 4, foot[1] - 4, 8, 5); box(c, "#fff", foot[0] - 1, foot[1] - 3, 2, 2);
    }
    // shorts, then shirt
    box(c, kit.shorts, hx - 13, hy - 2, 26, 12); box(c, kit.shorts2, hx + 7, hy - 2, 6, 12); box(c, kit.shorts2, hx - 1, hy + 4, 2, 6);
    const raised = p.hl[1] < -70 && p.hr[1] < -70;
    if (!raised) { arm(c, p.hl, -1); arm(c, p.hr, 1); }
    box(c, RED, hx - 16, hy - 30, 32, 6); box(c, RED, hx - 15, hy - 24, 30, 24); box(c, DEEP, hx + 12, hy - 24, 3, 24);
    box(c, kit.trim, hx - 15, hy - 1, 30, 1);
    glyphs(c, kit.ink, kit.name, hx - Math.floor(textWidth(kit.name, 1) / 2), hy - 27, 1);
    glyphs(c, kit.ink, kit.number, hx - 11, hy - 18, 2);
    // neck, head, mop of hair (we are behind him)
    box(c, SKIN, hx - 4, hy - 35, 8, 6); box(c, kit.trim, hx - 6, hy - 31, 12, 2);
    disc(c, SKIN, hx, hy - 40, 7); box(c, SKIN, hx - 8, hy - 41, 16, 4);
    disc(c, kit.hair, hx, hy - 43, 7); box(c, kit.hair, hx - 6, hy - 41, 12, 5);
    box(c, kit.hair2, hx - 4, hy - 48, 5, 2); box(c, kit.hair2, hx - 6, hy - 45, 2, 3);
    if (raised) { arm(c, p.hl, -1); arm(c, p.hr, 1); }
  });
}
function shadow(x, y, w) { ctx.fillStyle = "#0b2a1688"; ctx.fillRect(Math.round(x - w / 2), Math.round(y), w, 3); ctx.fillRect(Math.round(x - w / 2 + 3), Math.round(y - 1), w - 6, 5); }
function drawBall(b) {
  const r = b.r;
  disc(ctx, "#17141a", b.x, b.y, r + 1); disc(ctx, "#fff", b.x, b.y, r);
  const a = b.spin;
  ctx.fillStyle = "#17141a";
  const s = r > 4.5 ? 3 : 2;
  ctx.fillRect(Math.round(b.x + Math.cos(a) * r * .5 - s / 2), Math.round(b.y + Math.sin(a) * r * .5 - s / 2), s, s);
  ctx.fillRect(Math.round(b.x - Math.cos(a) * r * .6 - 1), Math.round(b.y - Math.sin(a) * r * .6 - 1), 2, 2);
}

/* ---------- Sound: square waves and noise ---------- */
let audio = null, soundOn = true;
try { soundOn = localStorage.getItem("penalty-sound") !== "off"; } catch (e) {}
function wakeAudio() {
  if (!soundOn) return;
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== "running") audio.resume(); } catch (e) {}
}
function beep(freq, at, len, vol = .05, type = "square") {
  if (!audio || !soundOn) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
}
function noise(len, vol, freq) {
  if (!audio || !soundOn) return;
  const buf = audio.createBuffer(1, audio.sampleRate * len, audio.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * (i / d.length) ** .4);
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  s.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(audio.destination); s.start();
}
const tune = (notes, step) => notes.forEach((n, i) => n && beep(n, i * step, step * 1.4));
const SFX = {
  whistle() { beep(2200, 0, .12, .03); beep(2350, .13, .25, .03); },
  kick() { beep(110, 0, .12, .14, "triangle"); noise(.08, .3, 900); },
  goal() { tune([523, 659, 784, 1047], .09); noise(1.5, .22, 900); },
  save() { tune([330, 262, 196], .13); noise(.8, .08, 500); },
  win() { tune([523, 523, 523, 659, 0, 587, 659, 784, 0, 784, 1047, 0, 1047, 1319], .13); noise(3, .22, 900); }
};

/* ---------- The match ---------- */
let phase, clock = 0, now = 0, shot, mine, theirs, aim, dive, saved, ball, net, confetti = [];
function reset() {
  shot = 0; mine = []; theirs = []; confetti = [];
  placeBall(); go("title");
}
function placeBall() { ball = { x: SPOT.x, y: SPOT.y, r: 6, spin: .6 }; net = null; aim = null; dive = null; }
const goals = list => list.filter(Boolean).length;
const say = s => { live.textContent = s; };
function go(next) {
  phase = next; clock = 0;
  pad.dataset.show = next === "title" || next === "win" ? "start" : next.startsWith("utd") ? "wait" : "keys";
  startBtn.textContent = next === "win" ? "Play again" : "Start";
  keysEl.classList.toggle("wait", next !== "aim");
  if (next === "utd") { placeBall(); beep(196, 0, .18, .05); beep(165, .2, .3, .05); say("United to kick."); }
  if (next === "utdFly") SFX.kick();
  if (next === "utdResult") {
    const k = UTD[shot];
    theirs.push(k.goal);
    if (k.goal) { net = { x: ball.x, y: ball.y, power: 1 }; tune([294, 247, 196, 165], .12); }
    else { if (k.word === "BAR!") beep(1400, 0, .25, .08, "triangle"); tune([0, 523, 659, 784], .09); noise(1.2, .2, 900); }
    say(`United ${k.goal ? "score" : "miss"}. Bayern ${goals(mine)}, United ${goals(theirs)}.`);
  }
  if (next === "aim") { placeBall(); SFX.whistle(); say(`Shot ${shot + 1} of ${SHOTS}. Choose a direction.`); }
  if (next === "fly") SFX.kick();
  if (next === "result") {
    mine.push(!saved);
    if (saved) SFX.save(); else { SFX.goal(); net = { x: ball.x, y: ball.y, power: 1 }; party(40); }
    say(`${saved ? "Saved!" : "Goal!"} Bayern ${goals(mine)}, United ${goals(theirs)}.`);
  }
  if (next === "win") { SFX.win(); party(120); say("You've won the game for Bayern! Congrats!"); }
}
function shoot(col, row) {
  aim = { col, row, ...spotFor(col, row) };
  saved = SAVED.includes(shot + 1);
  const side = saved ? col : pick([-1, 0, 1].filter(c => c && c !== col));
  const high = saved ? row : pick([0, 1]);
  const name = side ? (high ? "high" : "low") : (high ? "jump" : "crouch");
  const flip = p => side < 0 ? mirror(p) : p;
  dive = { pose: flip(KEEPER[name]), land: flip(KEEPER[side ? "low" : saved ? "ready" : "crouch"]), shift: !saved && !col ? side * 12 : 0 };
  go("run");
}
function choose(col, row) {
  wakeAudio();
  if (phase === "aim") shoot(col, row);
}
function start() {
  wakeAudio();
  if (phase === "win") { if (clock < .8) return; reset(); }
  if (phase === "title") go("utd");
}
function party(n) {
  if (calm) n = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) confetti.push({ x: Math.random() * W, y: 24 - Math.random() * 70, vx: Math.random() * 20 - 10, vy: 45 + Math.random() * 55, col: pick(["#dc052d", "#fff", "#ffc53d", "#3f6fd8"]), w: 2 + Math.floor(Math.random() * 2) });
}

const RUN = .75, FLY = .42;
function update(dt) {
  clock += dt; now += dt;
  if (phase === "utd" && clock > .9) go("utdRun");
  else if (phase === "utdRun" && clock > RUN) go("utdFly");
  else if (phase === "utdFly") {
    const t = clamp(clock / FLY), [x, y] = UTD[shot].to;
    ball.x = lerp(SPOT.x, x, t); ball.y = lerp(SPOT.y, y, easeOut(t) * .35 + t * .65);
    ball.r = lerp(6, 3.6, t); ball.spin += dt * 24;
    if (t === 1) go("utdResult");
  } else if (phase === "utdResult") {
    const { word, to: [x, y] } = UTD[shot];
    ball.spin += dt * 8;
    if (word === "GOAL") { net.power = Math.max(0, 1 - clock * 1.6); ball.y = Math.min(GOAL.base - 4, y + Math.max(0, clock - .15) ** 2 * 170); }
    if (word === "BAR!") { ball.x = x + 50 * clock; ball.y = Math.min(152, y - 60 * clock + 190 * clock * clock); ball.r = 4; }
    if (word === "WIDE!") { ball.x = x + 90 * clock; ball.y = y - 6 * clock; }
    if (word === "OVER!") { ball.y = y - 60 * clock; ball.r = Math.max(1.5, 3.6 - clock * 3); }
    if (clock > 1.6) go("aim");
  }
  else if (phase === "run" && clock > RUN) go("fly");
  else if (phase === "fly") {
    const t = clamp(clock / FLY);
    ball.x = lerp(SPOT.x, aim.x, t); ball.y = lerp(SPOT.y, aim.y, easeOut(t) * .35 + t * .65);
    ball.r = lerp(6, 3.6, t); ball.spin += dt * 24;
    if (t === 1) go("result");
  } else if (phase === "result") {
    if (saved) {             // spilled away from goal
      const out = aim.col || (shot ? 1 : -1);
      ball.x = aim.x + out * clock * 46;
      ball.y = Math.min(lerp(aim.y, 150, clock * 1.2), aim.y - 26 * clock + 130 * clock * clock);
      if (ball.y > 150) ball.y = 150;
      ball.r = 4; ball.spin += dt * 10;
    } else {                 // into the net, then drops
      net.power = Math.max(0, 1 - clock * 1.6);
      ball.y = Math.min(GOAL.base - 4, aim.y + Math.max(0, clock - .15) ** 2 * 170);
      if (ball.y < GOAL.base - 4) ball.spin += dt * 6;
    }
    if (clock > 1.9) { shot++; go(shot === SHOTS ? "win" : "utd"); }
  } else if (phase === "win" && confetti.length < 90 && !calm) party(6);
  for (const p of confetti) { p.x += (p.vx + Math.sin(now * 5 + p.y / 9) * 14) * dt; p.y += p.vy * dt; }
  confetti = confetti.filter(p => p.y < H);
}

/* ---------- Drawing a frame ---------- */
function scoreboard() {
  box(ctx, "#17141a", 0, 0, W, 27); box(ctx, "#dc052d", 0, 26, W, 1);
  const pips = (list, x, live) => {
    for (let i = 0; i < SHOTS; i++) {
      const px = x + i * 11;
      if (i < list.length) {
        const fresh = phase === "utdResult" && list === theirs && i === list.length - 1 && now % .3 < .15;
        box(ctx, fresh ? "#fff" : list[i] ? "#27cf6d" : "#4a4453", px, 14, 8, 8);
        if (!list[i]) { line(ctx, "#ff8a94", px + 2, 16, px + 6, 20); line(ctx, "#ff8a94", px + 6, 16, px + 2, 20); }
      } else { box(ctx, live && i === list.length && now % .6 < .3 ? "#fff" : "#4a4453", px, 14, 8, 8); box(ctx, "#17141a", px + 1, 15, 6, 6); }
    }
  };
  text(ctx, "BAYERN", 6, 4, 1, "#fff", "left", null); pips(mine, 6, phase === "aim");
  text(ctx, "MAN UTD", W - 6, 4, 1, "#fff", "right", null); pips(theirs, W - 58, false);
  text(ctx, `${goals(mine)}-${goals(theirs)}`, W / 2, 6, 2, "#ffc53d", "center", null);
}
function banner(y, h) { ctx.fillStyle = "#17141ae0"; ctx.fillRect(0, y, W, h); box(ctx, "#dc052d", 0, y, W, 2); box(ctx, "#dc052d", 0, y + h - 2, W, 2); }

function keeperPose() {
  const sway = Math.sin(now * 5) * 3, bob = Math.sin(now * 10) * .8;
  const ready = Object.fromEntries(Object.entries(KEEPER.ready).map(([k, [x, y]]) => [k, k[0] === "f" ? [x + sway * .3, y] : [x + sway, y + bob]]));
  if (phase === "fly" || phase === "result") {
    const t = phase === "fly" ? easeOut(clamp(clock / FLY)) : 1;
    let p = blend(KEEPER.ready, dive.pose, t);
    if (phase === "result") p = blend(p, dive.land, clamp((clock - .1) / .3) ** 2);
    return [p, 120 + dive.shift * t];
  }
  return [phase === "win" ? KEEPER.sad : ready, 120];
}
// United's penalty: same pitch, other team
function utdScene() {
  const k = UTD[shot], side = k.dive[0], name = k.dive[1] ? "high" : "low";
  const flip = p => side < 0 ? mirror(p) : p, from = { x: 172, y: 250 }, to = { x: 139, y: 216 };
  let keep = KEEPER.ready, kx = 120 + Math.sin(now * 5) * 3, man = { ...stand }, x = from.x, y = from.y;
  if (phase === "utdRun") {
    const t = clamp(clock / RUN);
    man = t > .8 ? mirror2(KICKER.back) : blend(KICKER.runA, KICKER.runB, (Math.sin(clock * 22) + 1) / 2);
    x = lerp(from.x, to.x, clamp(t / .9)); y = lerp(from.y, to.y, clamp(t / .9));
  }
  if (phase === "utdFly" || phase === "utdResult") {
    const t = phase === "utdFly" ? easeOut(clamp(clock / FLY)) : 1;
    keep = blend(KEEPER.ready, flip(KEEPER[name]), t); kx = 120; x = to.x; y = to.y;
    man = mirror2(KICKER.kick);
    if (phase === "utdResult") {
      keep = blend(keep, flip(KEEPER.low), clamp((clock - .1) / .3) ** 2);
      man = blend(man, k.goal ? KICKER.cheer : KICKER.sad, clamp(clock / .3));
      if (k.goal && !calm) y -= Math.abs(Math.sin(clock * 7)) * 7;
    }
  }
  return { keep, kx, man, x, y, kit: utdKit(k) };
}
const mirror2 = p => ({ hl: [-p.hr[0], p.hr[1]], hr: [-p.hl[0], p.hl[1]], fl: [-p.fr[0], p.fr[1]], fr: [-p.fl[0], p.fl[1]], hip: [-p.hip[0], p.hip[1]] });
function drawUtd() {
  const sc = utdScene(), done = phase === "utdResult", k = UTD[shot];
  const behind = done && (k.goal || k.word === "OVER!" || k.word === "WIDE!");
  shadow(sc.kx + sc.keep.hip[0], GOAL.base, 26);
  if (behind) drawBall(ball);
  drawKeeper(sc.keep, sc.kx, GOAL.base, FCB_KEEPER);
  drawFrame();
  shadow(sc.x, done ? 216 : sc.y, 34);
  if (phase === "utdFly") for (let i = 1; i < 4; i++) {
    const t = clamp(clock / FLY - i * .09);
    ctx.globalAlpha = .4 - i * .1; disc(ctx, "#fff", lerp(SPOT.x, k.to[0], t), lerp(SPOT.y, k.to[1], easeOut(t) * .35 + t * .65), lerp(6, 3.6, t)); ctx.globalAlpha = 1;
  } else if (!done) shadow(ball.x, ball.y + 5, 13);
  const early = phase === "utd" || phase === "utdRun";
  if (!early && !behind) drawBall(ball);
  drawKicker(sc.man, sc.x, sc.y, sc.kit);
  if (early) drawBall(ball);
  scoreboard();
  // two-line announcement that slides in from the side
  const say2 = (big, small, col) => {
    const slide = calm ? 0 : Math.round((1 - easeOut(clamp(clock / .25))) * W);
    banner(28, 54); text(ctx, big, W / 2 - slide, 33, 4, col); text(ctx, small, W / 2 + slide, 64, 2);
  };
  if (phase === "utd") say2("UNITED", "TO KICK", "#fff");
  if (done) say2(k.word, k.goal ? "UNITED SCORE" : "UNITED MISS", k.goal ? "#ff8a94" : "#5fe698");
}
function kickerPose() {
  const from = { x: 74, y: 250 }, to = { x: 109, y: 216 };
  if (phase === "run") {
    const t = clamp(clock / RUN);
    const p = t > .8 ? KICKER.back : blend(KICKER.runA, KICKER.runB, (Math.sin(clock * 22) + 1) / 2);
    return [p, lerp(from.x, to.x, clamp(t / .9)), lerp(from.y, to.y, clamp(t / .9))];
  }
  if (phase === "fly") return [blend(KICKER.back, KICKER.kick, clamp(clock / .08)), to.x, to.y];
  if (phase === "result") {
    if (saved) return [blend(KICKER.kick, KICKER.sad, clamp(clock / .4)), to.x, to.y];
    return [blend(KICKER.kick, KICKER.cheer, clamp(clock / .2)), to.x, to.y - (calm ? 0 : Math.abs(Math.sin(clock * 7)) * 9)];
  }
  if (phase === "win") return [KICKER.cheer, 120, 252 - (calm ? 0 : Math.abs(Math.sin(clock * 5)) * 12)];
  const breathe = Math.sin(now * 3) > 0 ? 1 : 0;
  return [{ ...stand, hip: [0, -34 - breathe] }, from.x, from.y];
}
function targets() {
  const lit = now % .8 < .5;
  for (const col of [-1, 0, 1]) for (const row of [0, 1]) {
    const { x, y } = spotFor(col, row), c = lit ? "#ffc53d" : "#fff";
    if (!col) continue;       // the middle is the keeper; keep him readable
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { box(ctx, c, x + a * 6 - (a > 0 ? 3 : 0), y + b * 6, 3, 1); box(ctx, c, x + a * 6 - (a > 0 ? 1 : 0), y + b * 6 - (b > 0 ? 2 : 0), 1, 3); }
  }
}
function draw() {
  const loud = phase === "win" || (phase === "utdResult" && !UTD[shot].goal) || (phase === "result" && !saved);
  ctx.drawImage(stadium[Math.floor(now * (calm ? 1 : loud ? 8 : 1.5)) % 2], 0, 0);
  drawNet(net);
  if (phase.startsWith("utd")) {
    const hit = phase === "utdResult" && clock < .3 && !calm;
    if (hit) { ctx.save(); ctx.translate(Math.round(Math.sin(clock * 90) * 3), Math.round(Math.cos(clock * 70) * 2)); ctx.drawImage(stadium[0], 0, 0); drawNet(net); }
    drawUtd();
    if (hit) ctx.restore();
    return;
  }
  if (phase === "aim") targets();
  const [kp, kx] = keeperPose();
  shadow(kx + kp.hip[0], GOAL.base, 26);
  const inNet = phase === "result" && !saved;
  if (inNet) drawBall(ball);
  drawKeeper(kp, kx, GOAL.base);
  drawFrame();

  const [pp, px, py] = kickerPose();
  shadow(px, phase === "win" ? 252 : phase === "result" ? 216 : py, 34);
  if (!inNet && phase !== "win") {
    if (phase !== "fly") shadow(ball.x, phase === "result" ? 153 : ball.y + 5, phase === "result" ? 9 : 13);
    else for (let i = 1; i < 4; i++) { const t = clamp(clock / FLY - i * .09); ctx.globalAlpha = .4 - i * .1; disc(ctx, "#fff", lerp(SPOT.x, aim.x, t), lerp(SPOT.y, aim.y, easeOut(t) * .35 + t * .65), lerp(6, 3.6, t)); ctx.globalAlpha = 1; }
  }
  const ballInFront = phase === "title" || phase === "aim" || phase === "run";
  if (!ballInFront && !inNet && phase !== "win") drawBall(ball);
  drawKicker(pp, px, py);
  if (ballInFront) drawBall(ball);
  for (const p of confetti) box(ctx, p.col, p.x, p.y, p.w, Math.sin(now * 9 + p.x) > 0 ? 3 : 1);
  scoreboard();

  const blink = now % 1 < .65;
  if (phase === "title") {
    banner(30, 56);
    text(ctx, "PENALTIES!", W / 2, 37, 3, "#ffc53d");
    text(ctx, "YOU'RE NUMBER 25 FOR BAYERN.", W / 2, 63, 1);
    text(ctx, "BEAT THE UNITED KEEPER.", W / 2, 74, 1);
  } else if (phase === "aim") {
    if (clock < 1.1) { banner(30, 40); text(ctx, "YOUR SHOT", W / 2, 36, 4, "#ffc53d"); }
    text(ctx, `SHOT ${shot + 1} OF ${SHOTS}`, W - 8, 236, 1, "#fff", "right");
    if (blink) text(ctx, shot === SHOTS - 1 ? "SCORE TO WIN!" : "PICK YOUR SPOT", W - 8, 248, 1, "#ffc53d", "right");
  } else if (phase === "result") {
    const s = saved ? "SAVED!" : "GOAL!", k = saved ? 4 : 5;
    text(ctx, s, W / 2, 33 + (1 - easeOut(clamp(clock / .2))) * 16, k, saved ? "#fff" : "#ffc53d");
  } else if (phase === "win") {
    banner(32, 90);
    text(ctx, "YOU'VE WON THE", W / 2, 42, 2);
    text(ctx, "GAME FOR BAYERN!", W / 2, 62, 2);
    text(ctx, "CONGRATS!", W / 2, 86, 4, "#ffc53d");
  }
}

/* ---------- Controls: Start button, arrow keys, on-screen arrows, or tap the goal ---------- */
const held = new Set(); let combo = 0;
const ARROWS = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 };
addEventListener("keydown", e => {
  if (!ARROWS[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  if (e.repeat) return;
  held.add(e.key); wakeAudio();
  // a short wait lets two arrows pressed together count as a corner
  if (!combo) {
    const pressed = new Set(held);
    const add = ev => ARROWS[ev.key] && pressed.add(ev.key);
    addEventListener("keydown", add);
    combo = setTimeout(() => {
      combo = 0; removeEventListener("keydown", add);
      const col = pressed.has("ArrowLeft") ? -1 : pressed.has("ArrowRight") ? 1 : 0, row = pressed.has("ArrowUp") ? 1 : 0;
      if (phase !== "aim") return;
      const btn = keysEl.querySelector(`[data-col="${col}"][data-row="${row}"]`);
      btn.classList.add("on"); setTimeout(() => btn.classList.remove("on"), 140);
      choose(col, row);
    }, 90);
  }
});
addEventListener("keyup", e => held.delete(e.key));
addEventListener("blur", () => held.clear());
startBtn.addEventListener("click", start);
addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && !e.repeat && !e.target.closest("button,a")) { e.preventDefault(); start(); } });
keysEl.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b) choose(+b.dataset.col, +b.dataset.row);
});
canvas.addEventListener("click", e => {
  const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  if (phase !== "aim") return start();
  if (x < GOAL.l - 8 || x > GOAL.r + 8 || y < GOAL.top - 10 || y > GOAL.base + 10) return;
  choose(x < 93 ? -1 : x > 147 ? 1 : 0, y < 106 ? 1 : 0);
});
const soundBtn = document.getElementById("sound");
const showSound = () => { soundBtn.textContent = soundOn ? "Sound on" : "Sound off"; soundBtn.setAttribute("aria-pressed", soundOn); };
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn; showSound(); if (soundOn) { wakeAudio(); beep(880, 0, .1); } else if (audio) { audio.suspend(); }
  try { localStorage.setItem("penalty-sound", soundOn ? "on" : "off"); } catch (e) {}
});
showSound();

/* ---------- Go ---------- */
reset();
let last = performance.now();
requestAnimationFrame(function loop(t) {
  update(Math.min(.05, Math.max(0, (t - last) / 1000))); last = t;
  draw();
  requestAnimationFrame(loop);
});
}
