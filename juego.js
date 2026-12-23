"use strict";
const V = window.VIAJE;
const $ = id => document.getElementById(id);

const COLORES = {
  k: "#161a38", r: "#e23b45", w: "#ffffff", g: "#4fc14a", G: "#23853a", h: "#a4f07a",
  y: "#ffe14d", o: "#f28a2e", n: "#9a5528", b: "#3d6fa8", s: "#f4dcb0",
  l: "#c3c8d6", d: "#868ca3", z: "#9dbb7c"
};

const DIBUJOS = {
  hoja: [
    ".........kkk", ".......kkggk", ".....kkgggGk", "....kggggGgk", "...kggggGggk", "..kggggGggk.",
    "..kgggGgggk.", "..kggGgggk..", "..kgGgggk...", "..knkkkk....", ".knk........", ".kk........."],
  seta: [
    "...kkkkkk...", "..krrwwrrk..", ".krrrwwrrrk.", "krwrrrrrrwrk", "kwwrrrrrrwwk", "kwwrrwwrrwwk",
    "krrrrwwrrrrk", ".kkkkkkkkkk.", "..kskssksk..", "..kskssksk..", "..kssssssk..", "...kkkkkk..."],
  bola: [
    "...kkkkkk...", "..krrrrrrk..", ".krwrrrrrrk.", "krwrrrrrrrrk", "krrrrkkrrrrk", "kkkkkwwkkkkk",
    "kkkkkwwkkkkk", "kwwwwkkwwwwk", "kwwwwwwwwllk", ".kwwwwwwllk.", "..kwwwwllk..", "...kkkkkk..."],
  diamante: [
    ".....kk.....", "....khgk....", "....khgk....", "...khhggk...", "...khhggk...", "..khhhgggk..",
    "..kgggGGGk..", "...kggGGk...", "...kggGGk...", "....kgGk....", "....kgGk....", ".....kk....."],
  hierba: [
    ".....kk.....", "..kkkggkkk..", ".kggkggkggk.", ".kgggGGgggk.", "..kggGGggk..", "...kkGGkk...",
    "..kkkkkkkk..", "..koooonnk..", "..kkkkkkkk..", "...koonnk...", "...koonnk...", "....kkkk...."],
  piedra: [
    "............", "....kkkkk...", "...kllllkk..", "..kllllddk..", ".klllllddkk.", ".kllllldddk.",
    "kllllldddddk", "klllldddlddk", "kllddddddddk", "kldddddddddk", ".kkkkkkkkkk.", "............"],
  tubo: [
    "kkkkkkkkkkkk", "khhggggggGGk", "khhggggggGGk", "khhggggggGGk", "kkkkkkkkkkkk", ".khhggggGGk.",
    ".khhggggGGk.", ".khhggggGGk.", ".khhggggGGk.", ".khhggggGGk.", ".khhggggGGk.", ".kkkkkkkkkk."],
  dormilon: [
    "..kk....kk..", "..kbkkkkbk..", ".kbbbbbbbbk.", ".kbssssssbk.", ".kskksskksk.", ".kssssssssk.",
    "kbbsskkssbbk", "kbssssssssbk", "kbssssssssbk", "kbbssssssbbk", ".kbbbbbbbbk.", "..kkkkkkkk.."],
  fuego: [
    ".....k......", "....krk.....", "....krrk.k..", "..k.krrkkrk.", ".krkrrrrrrk.", ".krrrooorrk.",
    "krrroooorrrk", "krroooyoorrk", "krrooyyyorrk", "krroyyyyorrk", ".krroyyorrk.", "..kkkkkkkk.."],
  zombi: [
    "...kkkkkk...", "..knnnnnnk..", "..kzzzzzzk..", "..kwkzzkwk..", "..kzzzzzzk..", "..kzrrrrzk..",
    "...kkkkkk...", "kkkbbbbbbkkk", "kzzbbrbbbzzk", "kkkbbbbbbkkk", "..knnkknnk..", "..kkk..kkk.."]
};

const ZONAS = [
  { id: "pueblo",  nombre: "Pueblo Hoja",      cosa: "hoja",     malo: "piedra",   suelo: "#79c95c", mota: "#5bab46", balasto: "#d9bd84" },
  { id: "setas",   nombre: "Reino Seta",       cosa: "seta",     malo: "tubo",     suelo: "#6fb5f5", mota: "#d8efff", balasto: "#d98a4e" },
  { id: "hierba",  nombre: "Hierba Alta",      cosa: "bola",     malo: "dormilon", suelo: "#3f9e57", mota: "#2a7c45", balasto: "#cdb37d" },
  { id: "barrio",  nombre: "Barrio Diamante",  cosa: "diamante", malo: "fuego",    suelo: "#7f8bd0", mota: "#a5afe8", balasto: "#5d64a0" },
  { id: "mansion", nombre: "Mansión Zombi",    cosa: "hierba",   malo: "zombi",    suelo: "#3a2b45", mota: "#54405f", balasto: "#6c5870" }
];
const META = 5, ANCHO = 120, VIAS = [22, 60, 98];

function sprite(nombre) {
  const c = document.createElement("canvas");
  c.width = c.height = 12;
  const x = c.getContext("2d");
  DIBUJOS[nombre].forEach((fila, j) => [...fila].forEach((p, i) => {
    if (COLORES[p]) { x.fillStyle = COLORES[p]; x.fillRect(i, j, 1, 1); }
  }));
  return c;
}
const SPRITES = Object.fromEntries(Object.keys(DIBUJOS).map(n => [n, sprite(n)]));

const lienzo = $("lienzo"), ctx = lienzo.getContext("2d");
const G = { zona: 0, puntos: 0, via: 1, x: VIAS[1], cosas: [], recorrido: 0, falta: 0, golpe: 0, chispas: [], activo: false, sinCosa: 0 };
let alto = 200, previo = 0;

function medir() {
  const r = $("juego").getBoundingClientRect();
  if (!r.width) return;
  alto = Math.round(ANCHO * r.height / r.width);
  lienzo.width = ANCHO; lienzo.height = alto;
}

let audio = null, mudo = false;
function sonar(notas) {
  if (mudo || !audio) return;
  notas.forEach(([f, t], i) => {
    const o = audio.createOscillator(), v = audio.createGain(), a = audio.currentTime + i * 0.08;
    o.type = "square"; o.frequency.value = f;
    v.gain.setValueAtTime(0.05, a); v.gain.exponentialRampToValueAtTime(0.0001, a + t);
    o.connect(v).connect(audio.destination); o.start(a); o.stop(a + t);
  });
}

function mostrar(id) { ["inicio", "juego", "carta"].forEach(s => { $(s).hidden = s !== id; }); }

function marcador() { [...$("huecos").children].forEach((c, i) => c.classList.toggle("si", i < G.puntos)); }

function empezarZona(n) {
  const z = ZONAS[n];
  Object.assign(G, { zona: n, puntos: 0, cosas: [], falta: 30, golpe: 0, chispas: [], sinCosa: 0, activo: true });
  $("zona").textContent = z.nombre;
  $("huecos").replaceChildren(...Array.from({ length: META }, () => sprite(z.cosa)));
  marcador();
  $("dialogo").hidden = true;
  previo = 0;
}

function empezar() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { audio = null; }
  mostrar("juego"); medir();
  G.via = 1; G.x = VIAS[1];
  $("pista").hidden = false;
  empezarZona(0);
}

function llegar() {
  G.activo = false;
  sonar([[523, .15], [659, .15], [784, .15], [1047, .3]]);
  $("dtitulo").textContent = "Parada: " + ZONAS[G.zona].nombre;
  $("dtexto").textContent = V.frases[ZONAS[G.zona].id];
  const ultima = G.zona === ZONAS.length - 1;
  $("seguir").textContent = ultima ? "Llegar al destino" : "Siguiente parada";
  // Pequeña pausa para que un toque de juego no cierre el diálogo sin leerlo.
  setTimeout(() => { $("dialogo").hidden = false; $("seguir").focus({ preventScroll: true }); }, 450);
}

function carta() {
  G.activo = false;
  mostrar("carta");
  $("carta").scrollTop = 0;
}

function generar() {
  const libres = [0, 1, 2].sort(() => Math.random() - 0.5);
  const hayCosa = G.sinCosa >= 1 || Math.random() < 0.75;
  G.sinCosa = hayCosa ? 0 : G.sinCosa + 1;
  if (hayCosa) G.cosas.push({ via: libres.pop(), y: -14, buena: true });
  // Siempre queda al menos una vía sin obstáculo.
  if (!hayCosa || Math.random() < 0.8) G.cosas.push({ via: libres.pop(), y: -14, buena: false });
  if (G.zona >= 3 && hayCosa && Math.random() < 0.35) G.cosas.push({ via: libres.pop(), y: -14, buena: false });
  const vistos = new Set();
  G.cosas = G.cosas.filter(c => { const k = c.via + ":" + c.y; if (c.via === undefined || vistos.has(k)) return false; vistos.add(k); return true; });
}

function avanzar(dt) {
  const paso = (78 + G.zona * 9) * dt, yTren = alto - 52;
  G.recorrido += paso;
  G.golpe = Math.max(0, G.golpe - dt);
  G.x += (VIAS[G.via] - G.x) * Math.min(1, dt * 16);
  G.falta -= paso;
  if (G.falta <= 0) { generar(); G.falta = 62; }
  for (const c of G.cosas) {
    c.y += paso;
    if (c.fuera || c.y < yTren - 9 || c.y > yTren + 24 || Math.abs(VIAS[c.via] - G.x) > 13) continue;
    if (c.buena) {
      c.fuera = true; G.puntos++; marcador();
      sonar([[660, .1], [990, .16]]);
      for (let i = 0; i < 8; i++) G.chispas.push({ x: G.x, y: yTren, vx: Math.cos(i * .785) * 40, vy: Math.sin(i * .785) * 40, t: .35 });
      if (G.puntos >= META) { llegar(); break; }
    } else if (G.golpe === 0) {
      c.fuera = true; G.golpe = 1; G.puntos = Math.max(0, G.puntos - 1); marcador();
      sonar([[180, .14], [110, .22]]);
      if (navigator.vibrate) navigator.vibrate(60);
    }
  }
  G.cosas = G.cosas.filter(c => !c.fuera && c.y < alto + 14);
  G.chispas.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; });
  G.chispas = G.chispas.filter(p => p.t > 0);
}

function caja(color, x, y, w, h) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); }

function tren(x, y) {
  const k = COLORES.k;
  // Vagón
  caja(k, x - 9, y + 25, 18, 24); caja("#f2b632", x - 8, y + 26, 16, 22);
  caja("#ffe08a", x - 5, y + 26, 10, 22); caja(k, x - 2, y + 22, 4, 4);
  caja("#c98a1b", x - 5, y + 32, 10, 1); caja("#c98a1b", x - 5, y + 40, 10, 1);
  // Locomotora
  caja(k, x - 9, y, 18, 23); caja(k, x - 7, y - 3, 14, 4);
  caja(COLORES.r, x - 8, y + 1, 16, 21); caja("#a51f2f", x - 8, y + 1, 2, 21); caja("#a51f2f", x + 6, y + 1, 2, 21);
  caja(COLORES.y, x - 5, y - 2, 3, 2); caja(COLORES.y, x + 2, y - 2, 3, 2);
  caja(k, x - 3, y + 2, 6, 6); caja(COLORES.d, x - 2, y + 3, 4, 4);
  caja(k, x - 6, y + 11, 12, 9); caja("#bfe8ff", x - 5, y + 12, 10, 3); caja(COLORES.w, x - 5, y + 16, 10, 3);
}

function pintar() {
  const z = ZONAS[G.zona], r = G.recorrido;
  caja(z.suelo, 0, 0, ANCHO, alto);
  // Motas fijas al terreno, con posición derivada del índice para que no parpadeen.
  for (let i = 0; i < 44; i++) {
    const y = ((i * 53.7 + r) % (alto + 8)) - 8, x = (i * 37) % ANCHO;
    caja(z.mota, x, y, 3, 1); caja(z.mota, x + 1, y - 1, 1, 3);
  }
  for (const v of VIAS) {
    caja(z.balasto, v - 11, 0, 22, alto);
    for (let y = (r % 9) - 9; y < alto; y += 9) caja("#6b4226", v - 9, y, 18, 3);
    caja("#e4e8f2", v - 7, 0, 2, alto); caja("#e4e8f2", v + 5, 0, 2, alto);
  }
  for (const c of G.cosas) {
    caja("rgba(22,26,56,.35)", VIAS[c.via] - 8, c.y + 7, 16, 4);
    ctx.drawImage(SPRITES[c.buena ? z.cosa : z.malo], VIAS[c.via] - 9, Math.round(c.y) - 9, 18, 18);
  }
  const yTren = alto - 52;
  if (G.golpe === 0 || Math.floor(G.golpe * 12) % 2) tren(G.x, yTren);
  for (let i = 0; i < 3; i++) {
    const f = (r / 28 + i / 3) % 1, t = 2 + Math.round(f * 4);
    ctx.globalAlpha = 1 - f; caja("#ffffff", G.x - t / 2 + f * 6, yTren + 4 + f * 26, t, t); ctx.globalAlpha = 1;
  }
  G.chispas.forEach(p => caja(COLORES.y, p.x, p.y, 2, 2));
}

function bucle(t) {
  const dt = previo ? Math.min(0.05, (t - previo) / 1000) : 0;
  previo = t;
  if (!$("juego").hidden) { if (G.activo) avanzar(dt); ctx.imageSmoothingEnabled = false; pintar(); }
  requestAnimationFrame(bucle);
}

function dirigir(e) {
  if (!G.activo) return;
  const r = lienzo.getBoundingClientRect();
  G.via = Math.max(0, Math.min(2, Math.floor((e.clientX - r.left) / r.width * 3)));
  $("pista").hidden = true;
}
lienzo.addEventListener("pointerdown", dirigir);
lienzo.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || e.buttons) dirigir(e); });
addEventListener("keydown", e => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d && G.activo) { G.via = Math.max(0, Math.min(2, G.via + d)); $("pista").hidden = true; }
});
addEventListener("resize", medir);

$("subir").onclick = empezar;
$("otra").onclick = empezar;
$("seguir").onclick = () => G.zona === ZONAS.length - 1 ? carta() : empezarZona(G.zona + 1);
$("sonido").onclick = () => {
  mudo = !mudo;
  $("sonido").classList.toggle("mudo", mudo);
  $("sonido").setAttribute("aria-pressed", mudo);
};

["nombre", "origen", "destino", "fecha", "hora", "tren", "coche", "plaza", "clase", "tarifa", "localizador", "titulo", "firma"].forEach(c => { $(c).textContent = V[c]; });
$("texto").replaceChildren(...V.mensaje.map(t => Object.assign(document.createElement("p"), { textContent: t })));
if (/^https:\/\//.test(V.playlist)) { $("playlist").href = V.playlist; $("playlist").hidden = false; }
requestAnimationFrame(bucle);
