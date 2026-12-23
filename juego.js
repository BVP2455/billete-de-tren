"use strict";
// Carrera sin fin por los techos del tren, de Sevilla a Málaga.
const V = window.VIAJE;
const $ = id => document.getElementById(id);

const ANCHO = 160, PX_KM = 95, META = 205, TRAMO = META / 5, X_JUG = 36;
const LUCES = ["#ff5a5f", "#ffe14d", "#6be675", "#6cc6ff"];
const lienzo = $("lienzo"), ctx = lienzo.getContext("2d");
const caja = (color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
const azar = (a, b) => a + Math.random() * (b - a);
const elegir = l => l[Math.floor(Math.random() * l.length)];

const guardado = { leer(c) { try { return Number(localStorage.getItem("tren-" + c)) || 0; } catch (e) { return 0; } }, poner(c, v) { try { localStorage.setItem("tren-" + c, v); } catch (e) { /* sin guardado */ } } };

let H = 300, TECHO = 200, capas = [], cielos = [], copos = [];

// Degradado por franjas con borde tramado, como en las consolas antiguas.
function crearCielo(colores) {
  const c = document.createElement("canvas"); c.width = ANCHO; c.height = H;
  const x = c.getContext("2d"), alto = TECHO + 40, n = 18, h = Math.ceil(alto / n);
  const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  for (let i = 0; i < n; i++) {
    const p = i / (n - 1) * (colores.length - 1), k = Math.min(colores.length - 2, Math.floor(p)), a = rgb(colores[k]), b = rgb(colores[k + 1]);
    x.fillStyle = `rgb(${a.map((v, q) => Math.round(v + (b[q] - v) * (p - k)))})`;
    x.fillRect(0, i * h, ANCHO, h + 1);
    if (i) for (let q = 0; q < ANCHO; q += 2) { x.fillRect(q, i * h - 1, 1, 1); x.fillRect(q + 1, i * h - 2, 1, 1); }
  }
  return c;
}
let E = null; // Estado de la partida
let pulsado = false;

function medir() {
  const r = $("juego").getBoundingClientRect();
  if (!r.width) return;
  const h = Math.round(ANCHO * r.height / r.width);
  if (h === H && capas.length) return;
  const antes = TECHO;
  H = h; TECHO = H - 92;
  lienzo.width = ANCHO; lienzo.height = H;
  capas = MUNDOS.map((_, i) => crearCapas(i, H, TECHO));
  cielos = MUNDOS.map(m => crearCielo(m.cielo));
  copos = Array.from({ length: 46 }, () => [Math.random() * ANCHO, Math.random() * H, azar(14, 38), azar(.15, .8)]);
  if (E) { const d = TECHO - antes; E.y += d; E.vagones.forEach(v => { v.y += d; }); E.cosas.forEach(c => { c.y += d; }); E.chispas = []; }
}

/* ---------- Sonido ---------- */
let audio = null, mudo = false, notaSig = 0, notaN = 0;
// En iPhone, Web Audio se calla con el interruptor de silencio salvo que la página
// se declare como reproductora. En iOS antiguos se consigue con un <audio> mudo en bucle.
let silencio = null;
function despertarAudio() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    else if (/iP(hone|ad|od)/.test(navigator.userAgent)) {
      if (!silencio) {
        const n = 4000, b = new DataView(new ArrayBuffer(44 + n)), t = (p, s) => [...s].forEach((c, i) => b.setUint8(p + i, c.charCodeAt(0)));
        t(0, "RIFF"); b.setUint32(4, 36 + n, true); t(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
        b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); t(36, "data"); b.setUint32(40, n, true);
        for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
        silencio = new Audio(URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }))); silencio.loop = true;
      }
      if (silencio.paused) silencio.play().catch(() => {});
    }
  } catch (e) { /* el juego sigue sin sonido */ }
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== "running") audio.resume().catch(() => {}); } catch (e) { audio = null; }
}
function nota(f, cuando, dura, vol, tipo = "square", hasta) {
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, cuando);
  if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, cuando + dura);
  g.gain.setValueAtTime(vol, cuando); g.gain.exponentialRampToValueAtTime(.0001, cuando + dura);
  o.connect(g).connect(audio.destination); o.start(cuando); o.stop(cuando + dura);
}
function sonar(tipo) {
  if (mudo || !audio) return;
  const t = audio.currentTime;
  if (tipo === "salto") nota(300, t, .13, .04, "square", 620);
  if (tipo === "doble") nota(430, t, .15, .04, "square", 930);
  if (tipo === "cosa") { nota(988, t, .06, .035); nota(1319, t + .06, .14, .035); }
  if (tipo === "golpe") nota(240, t, .28, .07, "sawtooth", 55);
  if (tipo === "regalo") [523, 659, 784, 1047].forEach((f, i) => nota(f, t + i * .07, .15, .045));
  if (tipo === "zona") [392, 523, 659].forEach((f, i) => nota(f, t + i * .1, .22, .045, "triangle"));
  if (tipo === "fin") { nota(95, t, 1.8, .3, "sine", 28); nota(62, t + .35, 2.4, .14, "sawtooth", 30); ruido(t, 1.1, .1, 300); }
  if (tipo === "meta") [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => nota(f, t + i * .12, .25, .05));
}
/* ---------- Generación del tren ---------- */
const mundoEn = x => { const km = x / PX_KM; return km >= META ? [5, 0, 1, 2, 3, 4][Math.floor((km - META) / TRAMO) % 6] : Math.floor(km / TRAMO); };
const velocidad = km => km < META ? 92 + 74 * km / META : Math.min(205, 166 + (km - META) * .12);

function poner(tipo, x, y, extra) { E.cosas.push(Object.assign({ tipo, x, y, clase: "malo", w: 12, h: 12, t: Math.random() * 6 }, extra)); }
function arco(x, y, n, alto, paso, cosa) {
  for (let i = 0; i < n; i++) { const p = n === 1 ? .5 : i / (n - 1); poner(cosa, x + (p - .5) * paso * (n - 1), y - 12 - alto * Math.sin(p * Math.PI), { clase: "cosa" }); }
}

function generar() {
  while (E.vagones[E.vagones.length - 1].x + E.vagones[E.vagones.length - 1].w < E.x + 420) {
    const u = E.vagones[E.vagones.length - 1], fin = u.x + u.w, v = velocidad(fin / PX_KM), dif = Math.min(1, fin / PX_KM / META);
    const hueco = v * azar(.24, .34 + .18 * dif), x = fin + hueco, w = v * azar(2.3, 3.9);
    const y = TECHO + elegir([0, 0, 0, -9, 9, dif > .3 ? -14 : 0]);
    const m = mundoEn(x), M = MUNDOS[m];
    E.vagones.push({ x, y, w, tipo: E.vagones.length % 3 === 2 ? 1 : 0, color: elegir(["#c9504a", "#3f8f86", "#d08a35", "#5561b0"]) });
    if (Math.random() < .6) arco(fin + hueco / 2, Math.min(u.y, y), 4, 26, 13, M.cosa);
    // Aire suficiente para aterrizar antes del primer obstáculo y para despegar después del último.
    let p = x + v * .92;
    while (p < x + w - v * .5) {
      const tipo = elegir(M.malos);
      if (tipo === "avispa") { poner(tipo, p, y - 31, { h: 10 }); arco(p, y + 4, 4, 0, 13, M.cosa); }
      else if (tipo === "dormilon") { poner(tipo, p, y - 22, { w: 22, h: 22, escala: 2 }); arco(p, y - 12, 5, 26, 13, M.cosa); }
      else {
        const doble = dif > .35 && Math.random() < .3 && tipo !== "zombi" && tipo !== "caparazon";
        poner(tipo, p, y - 12, { vx: tipo === "zombi" ? -12 : tipo === "caparazon" ? -26 : 0, min: x + 10 });
        if (doble) poner(tipo, p + 12, y - 12, { min: x });
        if (Math.random() < .75) arco(p + (doble ? 6 : 0), y - 4, 5, 24, 13, M.cosa);
      }
      p += v * azar(1.0, 1.55 - .3 * dif);
    }
    if (fin / PX_KM > E.sigRegalo) { poner("regalo", x + w * .5, y - 52, { clase: "regalo" }); E.sigRegalo = fin / PX_KM + azar(17, 25); }
  }
}

/* ---------- Partida ---------- */
function mostrar(id) { ["inicio", "juego"].forEach(s => { $(s).hidden = s !== id; }); }

function empezar() {
  despertarAudio();
  mostrar("juego"); medir(); cargarCancion();
  E = {
    modo: "corre", x: 0, y: TECHO, vy: 0, suelo: true, saltos: 0, aire: 0, buffer: 0, vidas: V.vidas || 3, protegida: 0, estrella: 0, flota: 0,
    km: 0, mundo: 0, previo: 0, mezcla: 1, cosasN: 0, vagones: [{ x: -80, y: TECHO, w: 430, tipo: 0, color: "#c9504a" }], cosas: [], chispas: [], textos: [],
    sigRegalo: 14, giro: 0, aplasta: 0, sacude: 0, congela: 0, t: 0, muerte: 0, meta: false, zombi: -70, cartel: 0
  };
  notaN = 0; notaSig = 0;
  $("dialogo").hidden = true; $("pista").hidden = false; $("viejoven").hidden = true; $("juego").classList.remove("muerta"); temaActual = -1; F = null;
  generar(); cartel(MUNDOS[0].nombre); hud();
}

function cartel(t) { $("cartel").textContent = t; $("cartel").classList.remove("ver"); void $("cartel").offsetWidth; $("cartel").classList.add("ver"); }
function hud() {
  $("vidas").replaceChildren(...Array.from({ length: Math.max(E.vidas, V.vidas || 3) }, (_, i) => { const c = sprite("corazon"); c.className = i < E.vidas ? "si" : ""; return c; }));
  $("vidas").setAttribute("aria-label", E.vidas + " vidas");
}

function saltar() {
  if (!E || E.modo !== "corre" || E.flota > 0) return;
  $("pista").hidden = true;
  if (E.suelo || E.aire < .09) { E.vy = -205; E.suelo = false; E.aire = 1; E.saltos = 1; E.aplasta = -.16; polvo(5); sonar("salto"); }
  else if (E.saltos < 2) { E.vy = -188; E.saltos = 2; E.giro = .38; sonar("doble"); for (let i = 0; i < 7; i++) chispa(E.x + azar(-6, 6), E.y, azar(-35, 35), azar(10, 45), .35, "#ffffff"); }
  else E.buffer = .12;
}

function chispa(x, y, vx, vy, t, color, g = 0) { E.chispas.push({ x, y, vx, vy, t, T: t, color, g }); }
function polvo(n) { for (let i = 0; i < n; i++) chispa(E.x - 3 + azar(-4, 4), E.y - 1, azar(-40, 5), azar(-32, -6), azar(.2, .45), "#ffffff", 60); }
function letrero(t, x, y, color) { E.textos.push({ t, x, y, color, vida: .8 }); }

function herir(caida) {
  E.vidas--; hud(); E.sacude = .35; E.congela = .09; sonar("golpe");
  if (navigator.vibrate) navigator.vibrate(80);
  for (let i = 0; i < 14; i++) chispa(E.x, E.y - 9, azar(-80, 80), azar(-110, 20), azar(.3, .7), elegir(["#ffffff", "#ff5a5f", "#ffe14d"]), 260);
  if (E.vidas <= 0) { E.modo = "cae"; E.muerte = 1; E.vy = -190; sonar("fin"); $("juego").classList.add("muerta"); $("viejoven").className = ""; $("viejoven").hidden = false; $("pista").hidden = true; return; }
  E.protegida = 1.7;
  if (caida) { E.flota = 1; E.vy = 0; E.y = TECHO - 58; E.saltos = 1; E.protegida = 2.6; }
}

function avanzar(dt) {
  E.t += dt;
  E.sacude = Math.max(0, E.sacude - dt);
  E.chispas = E.chispas.filter(p => (p.t -= dt) > 0); E.chispas.forEach(p => { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
  E.textos = E.textos.filter(p => (p.vida -= dt) > 0); E.textos.forEach(p => { p.y -= 24 * dt; });
  if (E.congela > 0) { E.congela -= dt; return; }
  if (E.modo === "cae") { E.muerte -= dt; E.vy += 620 * dt; E.y += E.vy * dt; E.giro += dt; if (E.muerte <= 0) terminar(); return; }
  if (E.modo === "final") return avanzarFinal(dt);
  if (E.modo !== "corre") return;

  const v = velocidad(E.km) * (E.estrella > 0 ? 1.22 : 1), yAntes = E.y;
  E.x += v * dt; E.km = E.x / PX_KM;
  ["protegida", "estrella", "flota", "buffer", "giro"].forEach(c => { E[c] = Math.max(0, E[c] - dt); });
  E.aplasta *= Math.pow(.0005, dt); E.mezcla = Math.min(1, E.mezcla + dt / 1.6);

  const m = mundoEn(E.x);
  if (m !== E.mundo) { E.previo = E.mundo; E.mundo = m; E.mezcla = 0; cartel(MUNDOS[m].nombre); if (m < 5) sonar("zona"); }
  if (E.km >= META && !E.meta) { E.meta = true; guardado.poner("record", Math.max(guardado.leer("record"), META)); empezarFinal(); return; }

  if (E.flota > 0) { E.y = TECHO - 58 + Math.sin(E.t * 5) * 3; }
  else {
    E.vy += (E.vy < 0 ? (pulsado ? 480 : 1100) : 760) * dt;
    E.y += E.vy * dt;
  }
  const bajo = E.vagones.find(c => E.x + 4 > c.x && E.x - 4 < c.x + c.w), estaba = E.suelo;
  E.suelo = false;
  if (bajo && E.vy >= 0 && !E.flota && yAntes <= bajo.y + 5 && E.y >= bajo.y) {
    if (!estaba) { E.aplasta = Math.min(.3, E.vy / 900); polvo(4); }
    E.y = bajo.y; E.vy = 0; E.suelo = true; E.saltos = 0; E.aire = 0;
    if (E.buffer > 0) { E.buffer = 0; saltar(); }
  } else if (!estaba || !bajo) E.aire += dt;
  if (E.suelo && Math.random() < dt * 9) polvo(1);
  if (E.estrella > 0 && Math.random() < dt * 40) chispa(E.x + azar(-6, 6), E.y - azar(0, 18), -30, azar(-20, 20), .5, elegir(LUCES));
  if (E.y > TECHO + 46) herir(true);
  if (E.modo !== "corre") return;

  for (const c of E.cosas) {
    c.t += dt;
    if (c.vx && c.x < E.x + 135) c.x = Math.max(c.min, c.x + c.vx * dt);
    const vuela = c.tipo === "avispa" ? Math.sin(c.t * 4) * 3 : 0;
    if (c.clase === "cosa") {
      if (E.estrella > 0 && Math.abs(c.x - E.x) < 50) { c.x += (E.x - c.x) * dt * 12; c.y += (E.y - 14 - c.y) * dt * 12; }
      if (Math.abs(c.x - E.x) < 11 && Math.abs(c.y + 6 - (E.y - 9)) < 15) {
        c.fuera = true; E.cosasN++; sonar("cosa");
        for (let i = 0; i < 6; i++) chispa(c.x, c.y + 6, Math.cos(i * 1.05) * 38 + 60, Math.sin(i * 1.05) * 38, .3, "#ffe14d");
        if (E.cosasN % 100 === 0) { E.vidas = Math.min((V.vidas || 3) + 1, E.vidas + 1); hud(); letrero("+1 VIDA", E.x, E.y - 26, "#ffffff"); sonar("regalo"); }
      }
    } else if (c.clase === "regalo") {
      if (Math.abs(c.x - E.x) < 13 && Math.abs(c.y + 6 - (E.y - 9)) < 17) {
        c.fuera = true; sonar("regalo");
        for (let i = 0; i < 18; i++) chispa(c.x, c.y + 6, azar(-20, 130), azar(-90, 20), azar(.4, .8), elegir(LUCES), 200);
        if (E.vidas < (V.vidas || 3)) { E.vidas++; hud(); letrero("+1 VIDA", E.x, E.y - 26, "#ffffff"); }
        else { E.estrella = 6; letrero("¡ESTRELLA!", E.x, E.y - 26, "#ffe14d"); }
      }
    } else if (!c.vuela && Math.abs(c.x - E.x) < c.w / 2 + 1.5 && E.y > c.y + vuela + 3 && E.y - 15 < c.y + vuela + c.h - 1) {
      if (E.estrella > 0) { c.vuela = true; c.vx = 0; c.vy = -210; sonar("golpe"); E.sacude = .12; letrero("¡PUM!", c.x, c.y - 4, "#ffe14d"); }
      else if (E.protegida <= 0) { herir(false); break; }
    }
    if (c.vuela) { c.vy += 600 * dt; c.y += c.vy * dt; c.x += 190 * dt; }
  }
  E.cosas = E.cosas.filter(c => !c.fuera && c.x > E.x - 80 && c.y < H + 30);
  E.vagones = E.vagones.filter(c => c.x + c.w > E.x - 80);
  E.zombi += ((E.mundo === 4 ? (E.vidas < 2 ? -8 : -15) : -70) - E.zombi) * dt * 1.5;
  generar();
  const kmT = Math.floor(E.km) + " km"; if ($("km").textContent !== kmT) { $("km").textContent = kmT; $("avance").style.transform = `scaleX(${Math.min(1, E.km / META)})`; }
}

function dialogo(titulo, texto, boton, accion) {
  $("dtitulo").textContent = titulo; $("dtexto").textContent = texto;
  $("seguir").textContent = boton; $("seguir").onclick = accion;
  $("dialogo").hidden = false; $("seguir").disabled = true;
  // Evita que el último toque de la partida pulse el botón.
  setTimeout(() => { $("seguir").disabled = false; }, 500);
}

function terminar() {
  E.modo = "fin";
  const km = Math.floor(E.km), record = Math.max(guardado.leer("record"), km);
  guardado.poner("record", record);
  const falta = E.meta ? "Y Málaga ya es tuya." : `Te faltaban ${META - km} km para Málaga.`;
  $("viejoven").className = "arriba";
  dialogo("Fin del trayecto", `Has llegado al km ${km}. ${falta} Tu récord: ${record} km.`, "Otra vez", empezar);
}

/* ---------- Dibujo ---------- */
function paisaje(n, alfa, px) {
  const M = MUNDOS[n];
  ctx.globalAlpha = alfa;
  ctx.drawImage(cielos[n], 0, 0);
  for (const { c, vel } of capas[n]) { const x = -Math.floor(px * vel % ANCHO_CAPA); ctx.drawImage(c, x, 0); if (x + ANCHO_CAPA < ANCHO) ctx.drawImage(c, x + ANCHO_CAPA, 0); }
  caja(M.suelo, 0, TECHO + 44, ANCHO, H);
  ctx.globalAlpha = 1;
}

function vagon(v, cam) {
  const x = Math.round(v.x - cam), y = v.y, w = Math.round(v.w), fondo = TECHO + 40;
  if (x > ANCHO || x + w < 0) return;
  const a = Math.max(x, -4), b = Math.min(x + w, ANCHO + 4), h = fondo - y;
  if (v.tipo) {
    caja(COLORES.k, a, y, b - a, h); caja(v.color, Math.max(a, x + 1), y + 1, Math.min(b, x + w - 1) - Math.max(a, x + 1), h - 3);
    ctx.fillStyle = "rgba(0,0,0,.2)"; for (let i = 5; i < w - 3; i += 7) if (x + i > -4 && x + i < ANCHO) ctx.fillRect(x + i, y + 4, 2, h - 8);
  } else {
    caja("#f7f8ff", a, y, b - a, h); caja("#c5c9e2", a, y + h - 8, b - a, 8); caja("#8c2478", a, y + h - 14, b - a, 5);
    for (let i = 10; i < w - 16; i += 20) {
      const vx = x + i; if (vx < -16 || vx > ANCHO) continue;
      caja("#262a4d", vx, y + 8, 14, 12); caja("#ffd76a", vx + 1, y + 9, 12, 10);
      const q = Math.floor(v.x + i) % 4; if (q) { caja(["", "#7b4a35", "#d9985c", "#3b3a5e"][q], vx + 4, y + 11, 5, 4); caja("#f2c79c", vx + 5, y + 13, 4, 3); caja(LUCES[q], vx + 3, y + 16, 7, 3); }
    }
  }
  for (let i = 12; i < w; i += 34) if (x + i > -12 && x + i < ANCHO + 4) { caja("#262a4d", x + i, fondo, 11, 6); caja("#8a90b5", x + i + 3 + Math.floor(E.x / 4 + i) % 4, fondo + 1, 2, 4); }
  // Nieve y guirnalda del borde
  caja("#ffffff", a, y - 1, b - a, 3); for (let i = 3; i < w - 3; i += 9) if (x + i > -4 && x + i < ANCHO) caja("#ffffff", x + i, y + 2, 4, 1 + i % 2);
  for (let i = 6; i < w - 4; i += 9) if (x + i > -4 && x + i < ANCHO) caja(LUCES[(Math.floor(i / 9) + Math.floor(E.t * 3)) % 4], x + i, y + 4, 2, 2);
}

function jugadora(cam) {
  if (E.protegida > 0 && E.modo === "corre" && !E.flota && Math.floor(E.t * 14) % 2) return;
  const x = Math.round(E.x - cam), y = Math.round(E.y), f = F && F.t > 2.9 ? 3 : Math.floor(E.x / 7) % 4;
  ctx.save(); ctx.translate(x, y - 8);
  if (E.giro > 0) ctx.rotate(Math.round((.38 - E.giro) / .38 * 8) * Math.PI / 4);
  ctx.scale(1 + E.aplasta * .8, 1 - E.aplasta); ctx.translate(0, 8 * E.aplasta);
  const P = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
  const abrigo = E.estrella > 0 ? LUCES[Math.floor(E.t * 14) % 4] : "#8c2478", k = COLORES.k, bota = "#5a3524", bote = E.suelo && f % 2 ? -1 : 0;
  // Bufanda al viento
  for (let i = 0; i < 9; i++) P(i % 4 < 2 ? "#ffd23f" : "#f2a72e", -4 - i, -2 + bote + Math.round(Math.sin(E.t * 16 - i * .7) * i * .28 - E.vy * .004 * i), 1, 3);
  // Piernas
  if (!E.suelo) { P(k, -4, 4, 3, 2); P(bota, -6, 5, 3, 2); P(k, 1, 4, 4, 2); P(bota, 4, 3, 2, 3); }
  else if (f === 0) { P(k, -4, 4, 3, 2); P(bota, -6, 5, 3, 2); P(k, 1, 4, 3, 3); P(bota, 3, 6, 3, 2); }
  else if (f === 2) { P(k, -1, 4, 3, 2); P(bota, 1, 5, 4, 2); P(k, -2, 4, 2, 3); P(bota, -3, 6, 3, 2); }
  else { P(k, -1, 4, 2, 2); P(bota, -1, 6, 4, 2); P(k, 1, 4, 2, 1); }
  // Cuerpo, brazo, pelo, cara y gorro
  P(k, -4, -2 + bote, 9, 7); P(abrigo, -3, -2 + bote, 7, 6); P("#ffffff", -3, 3 + bote, 7, 1);
  P("#ffd23f", -4, -3 + bote, 9, 2);
  P(k, -1 + (f - 1), 0 + bote, 5, 3); P(abrigo, -1 + (f - 1), 0 + bote, 3, 2); P("#f2c79c", 2 + (f - 1), 0 + bote, 2, 2);
  P(k, -5, -11 + bote, 11, 9); P(V.pelo || "#6b3f26", -4, -10 + bote, 9, 7); P(V.pelo || "#6b3f26", -6, -7 + bote, 3, 5);
  P("#f7cfa6", -1, -8 + bote, 6, 5); P(k, 1, -7 + bote, 1, 2); P(k, 4, -7 + bote, 1, 2); P("#f08c8c", 0, -5 + bote, 1, 1); P("#f08c8c", 5, -5 + bote, 1, 1);
  P(k, -5, -13 + bote, 11, 4); P("#e23b45", -4, -13 + bote, 9, 3); P("#ffffff", -5, -10 + bote, 11, 2); P("#ffffff", -4, -16 + bote, 4, 3);
  ctx.restore();
  if (E.flota > 0) { ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y - 9, 16, 0, 7); ctx.stroke(); caja("#ffffff", x - 9, y - 18, 3, 3); }
}

function pintar() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  if (E.sacude > 0) ctx.translate(Math.round(azar(-3, 3)), Math.round(azar(-3, 3)));
  const cam = F ? camaraFinal() : E.x - X_JUG, px0 = cam + X_JUG;
  if (F) { caja("#ffffff", 0, 0, ANCHO, H); encuadre(); }
  if (E.mezcla < 1) { paisaje(E.previo, 1, px0); paisaje(E.mundo, E.mezcla, px0); } else paisaje(E.mundo, 1, px0);
  if (E.mundo === 4) for (let i = 0; i < 4; i++) { const bx = (i * 57 + 400 - E.t * (16 + i * 5) % 220) % 200 - 15, by = 70 + i * 19 + Math.sin(E.t * 3 + i) * 7, a = Math.floor(E.t * 8 + i) % 2; caja("#05070f", bx, by, 3, 3); caja("#05070f", bx - 4, by - a * 2, 4, 2); caja("#05070f", bx + 3, by - a * 2, 4, 2); }
  if (E.mundo === 5) for (let k = 0; k < 3; k++) {
    const c = E.t / 1.5 + k / 3, n = Math.floor(c), p = c - n, cx = 20 + (n * 67 + k * 41) % 120, cy = 60 + (n * 31 + k * 23) % 60;
    ctx.globalAlpha = 1 - p; for (let i = 0; i < 16; i++) for (const r of [24, 13]) caja(LUCES[(n + k + (r === 13 ? 1 : 0)) % 4], cx + Math.cos(i * .3927) * r * Math.sqrt(p), cy + Math.sin(i * .3927) * r * Math.sqrt(p) + p * p * 8, 2, 2); ctx.globalAlpha = 1;
  }
  // Postes de la catenaria, detrás del tren para no tapar obstáculos
  for (let i = 0; i < 2; i++) { const px = ((i * 150 - px0) % 300 + 300) % 300 - 20; caja("#1c2140", px, 48, 3, TECHO); caja("#1c2140", px - 10, 54, 24, 2); }
  caja("#1c2140", 0, 52, ANCHO, 1);
  // Vía
  caja("#777da0", 0, TECHO + 46, ANCHO, 6); for (let i = -(px0 % 10); i < ANCHO; i += 10) caja("#4d3033", i, TECHO + 48, 6, 4); caja("#eef1ff", 0, TECHO + 45, ANCHO, 2);
  for (let i = 0; i < E.vagones.length - 1; i++) { const a = E.vagones[i], b = E.vagones[i + 1]; caja("#3a3f63", a.x + a.w - cam, TECHO + 34, Math.ceil(b.x - a.x - a.w) + 1, 4); }
  E.vagones.forEach(v => vagon(v, cam));
  if (F) pintarEstacion(cam);
  for (const c of E.cosas) {
    const x = c.x - cam; if (x < -30 || x > ANCHO + 30) continue;
    const s = 12 * (c.escala || 1); let y = c.y + c.h - s, dx = 0;
    if (c.clase !== "malo") y += Math.round(Math.sin(E.t * 5 + c.x * .05) * 2);
    if (c.tipo === "avispa") { y += Math.sin(c.t * 4) * 3; if (Math.floor(c.t * 20) % 2) y += 1; }
    if (c.tipo === "zombi") dx = Math.round(Math.sin(c.t * 6));
    ctx.save(); ctx.translate(Math.round(x + dx), Math.round(y + s));
    if (c.vuela) { ctx.translate(0, -s / 2); ctx.rotate(c.t * 12); ctx.translate(0, s / 2); }
    if (c.tipo === "fuego") ctx.scale(Math.floor(c.t * 9) % 2 ? -1 : 1, 1 + .14 * Math.sin(c.t * 15));
    if (c.tipo === "dormilon") ctx.scale(1, 1 + .05 * Math.sin(c.t * 2.5));
    if (c.tipo === "caparazon") ctx.scale(Math.floor(c.t * 10) % 2 ? -1 : 1, 1);
    if (c.clase === "cosa") ctx.scale(Math.max(.25, Math.abs(Math.cos(E.t * 2.6 + c.x * .02))), 1);
    ctx.drawImage(SPRITES[c.tipo], -s / 2, -s, s, s); ctx.restore();
    if (c.tipo === "dormilon") { const p = c.t * .7 % 1; ctx.globalAlpha = 1 - p; const zx = x + 9 + p * 6, zy = y - 2 - p * 12; caja("#ffffff", zx, zy, 5, 1); caja("#ffffff", zx + 3, zy + 1, 1, 1); caja("#ffffff", zx + 2, zy + 2, 1, 1); caja("#ffffff", zx + 1, zy + 3, 1, 1); caja("#ffffff", zx, zy + 4, 5, 1); ctx.globalAlpha = 1; }
  }
  if (E.zombi > -60) {
    const p = Math.abs(Math.sin(E.t * 5)), y = TECHO + 2 - Math.round(p * 7);
    ctx.save(); ctx.translate(Math.round(E.zombi), y); ctx.rotate(Math.sin(E.t * 5) * .06); ctx.drawImage(SPRITES.zombi, -30, -60, 60, 60); ctx.restore();
  }
  jugadora(cam);
  E.chispas.forEach(p => { ctx.globalAlpha = Math.min(1, p.t / p.T * 1.6); caja(p.color, p.x - cam, p.y, 2, 2); }); ctx.globalAlpha = 1;
  // Montones de nieve y abetos en primer plano, por debajo de la vía
  caja("#ffffff", 0, TECHO + 80, ANCHO, H);
  for (let i = 0; i < 5; i++) {
    const largo = 260, fx = ((i * 52 - px0 * 1.35) % largo + largo) % largo - 45, fy = TECHO + 74 + i % 3 * 4;
    for (let k = 0; k < 40; k++) { const a = Math.round(9 * Math.sin(k / 39 * Math.PI)); caja("#ffffff", fx + k, fy - a, 2, H); }
    if (i % 2) for (let q = 0; q < 3; q++) for (let k = 0; k < 6; k++) { const w = k + (3 - q) * 2; caja(k > 3 ? "#17543f" : "#227553", fx + 20 - w, fy - 8 - q * 5 - 5 + k, w * 2 + 1, 1); if (!k) caja("#ffffff", fx + 20 - w, fy - 13 - q * 5, w * 2 + 1, 1); }
  }
  copos.forEach(([cx, cy, v, q]) => { const x = ((cx - E.x * q + E.t * 4) % ANCHO + ANCHO) % ANCHO; caja("#ffffff", x, (cy + E.t * v) % H, q > .55 ? 2 : 1, q > .55 ? 2 : 1); });
  ctx.font = "bold 9px system-ui, sans-serif"; ctx.textAlign = "center";
  E.textos.forEach(p => { const x = Math.max(34, p.x - cam); ctx.fillStyle = COLORES.k; ctx.fillText(p.t, x + 1, p.y + 1); ctx.fillStyle = p.color; ctx.fillText(p.t, x, p.y); });
}

let antes = 0, resto = 0;
function bucle(ms) {
  requestAnimationFrame(bucle);
  const dt = Math.min(.05, (ms - antes) / 1000); antes = ms;
  if (!E || $("juego").hidden) return;
  resto += E.modo === "cae" ? dt * .36 : dt; while (resto >= 1 / 120) { avanzar(1 / 120); resto -= 1 / 120; }
  musica(); pintar();
}

/* ---------- Controles ---------- */
$("juego").addEventListener("pointerdown", e => { if (e.target.closest("button, #dialogo, #carta")) return; e.preventDefault(); pulsado = true; saltar(); });
["pointerup", "pointercancel"].forEach(n => addEventListener(n, () => { pulsado = false; }));
addEventListener("keydown", e => { if (!["Space", "ArrowUp"].includes(e.code) || $("juego").hidden || !$("dialogo").hidden) return; e.preventDefault(); if (!e.repeat) { pulsado = true; saltar(); } });
addEventListener("keyup", () => { pulsado = false; });
addEventListener("contextmenu", e => { if (!$("juego").hidden) e.preventDefault(); });
addEventListener("resize", medir);
document.addEventListener("visibilitychange", () => { if (!audio) return; if (document.hidden) { audio.suspend(); if (silencio) silencio.pause(); } else despertarAudio(); });
// Safari puede dejar el audio interrumpido (llamada, bloqueo): cualquier toque lo recupera.
["touchend", "click"].forEach(n => document.addEventListener(n, () => { if (audio && audio.state !== "running") despertarAudio(); }));

$("subir").onclick = empezar;
$("sonido").onclick = e => { mudo = !mudo; $("sonido").classList.toggle("mudo", mudo); $("sonido").setAttribute("aria-pressed", mudo); e.currentTarget.blur(); };

["nombre", "origen", "destino", "fecha", "hora", "tren", "coche", "plaza", "titulo", "firma"].forEach(c => { $(c).textContent = V[c]; });
$("texto").replaceChildren(...V.mensaje.map(t => Object.assign(document.createElement("p"), { textContent: t })));
requestAnimationFrame(bucle);
