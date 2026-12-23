"use strict";
// Final: el tren frena en Málaga, Marina salta al andén y mini Quevedo sale de un regalo a cantar.
const suave = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
const PIXEL = { M: "10001110111010110001100011000110001", A: "01110100011000111111100011000110001", L: "10000100001000010000100001000011111", G: "01110100011000010111100011000101110" };
let F = null;

function empezarFinal() {
  const v = velocidad(E.km), frenada = v * 1.5, fin = E.x + frenada;
  let c = E.vagones.find(a => a.x + a.w > E.x);
  c.x = Math.min(c.x, E.x - 8);
  E.vagones = E.vagones.filter(a => a.x <= c.x);
  c.tipo = 0; c.w = fin + 30 - c.x;
  E.cosas.forEach(a => { if (a.x < E.x + 170) for (let i = 0; i < 5; i++) chispa(a.x, a.y + 6, azar(-30, 30), azar(-40, 10), .5, "#ffffff"); });
  E.cosas = [];
  F = { t: 0, x0: E.x, frenada, fin, morro: fin + 30, suelo: TECHO + 26, abierto: false, boca: 0, carta: false, y0: c.y };
  E.modo = "final"; E.giro = 0; E.flota = 0; E.protegida = 0; E.estrella = 0; pulsado = false;
  $("km").textContent = META + " km"; $("avance").style.transform = "none";
  $("marcador").hidden = true; $("pista").hidden = true; sonar("meta");
}

function avanzarFinal(dt) {
  F.t += dt;
  const t = F.t, coche = E.vagones[E.vagones.length - 1];
  E.mezcla = Math.min(1, E.mezcla + dt / 1.6); E.zombi -= 60 * dt; E.aplasta *= Math.pow(.0005, dt);
  if (t < 3.4) {
    const p = Math.min(1, t / 3);
    E.x = F.x0 + F.frenada * (1 - (1 - p) * (1 - p));
    if (!E.suelo) { E.vy += 760 * dt; E.y += E.vy * dt; if (E.y >= coche.y && E.vy > 0) { E.y = coche.y; E.vy = 0; E.suelo = true; polvo(4); } }
    if (p < .9 && Math.random() < dt * 40) chispa(F.x0 + F.frenada + azar(-60, 30), TECHO + 44, azar(-60, -10), azar(-40, -5), .35, "#ffe14d", 80);
  } else if (t < 4.4) {
    if (!F.salto) { F.salto = true; F.y0 = E.y; E.suelo = false; E.giro = .38; sonar("doble"); }
    E.giro = Math.max(0, E.giro - dt * .6);
    const p = t - 3.4;
    E.x = F.fin + (F.morro + 68 - F.fin) * p; E.y = F.y0 + (F.suelo - F.y0) * p - Math.sin(p * Math.PI) * 52; E.vy = (p - .5) * 200;
  } else if (!E.suelo) { E.suelo = true; E.giro = 0; E.vy = 0; E.x = F.morro + 68; E.y = F.suelo; E.aplasta = .25; polvo(8); sonar("salto"); }
  if (t > 4.6) E.aplasta = Math.abs(Math.sin(t * 7)) * .1;
  if (t > 6 && !F.abierto) {
    F.abierto = true; E.sacude = .3; sonar("regalo"); cartel("¡Málaga!"); cantar(); temaActual = -1;
    for (let i = 0; i < 60; i++) chispa(F.morro + 108, F.suelo - 14, azar(-90, 90), azar(-190, -30), azar(.7, 1.8), elegir(LUCES), 170);
  }
  if (F.abierto && Math.random() < dt * 14) chispa(F.morro + azar(20, 180), F.suelo - 130, azar(-10, 10), azar(18, 40), 2.6, elegir(LUCES), 6);
  if (t > 8.6 && !F.carta) { F.carta = true; carta(); }
}

const camaraFinal = () => { const a = F.t < 3.2 ? E.x - X_JUG : F.fin - X_JUG; return a + (F.morro + 90 - ANCHO / 2 - (F.fin - X_JUG)) * suave((F.t - 3.2) / 1.5); };

function encuadre() {
  const z = 1 + .3 * suave((F.t - 4.8) / 1.2), sube = suave((F.t - 8.4) / 1.1), destino = H * (.5 - .16 * sube) + (1 - sube) * (F.suelo - H * .5);
  ctx.translate(ANCHO / 2, destino); ctx.scale(z, z); ctx.translate(-ANCHO / 2, -F.suelo);
}

function rotulo(t, x, y, color) { [...t].forEach((l, i) => [...PIXEL[l]].forEach((b, j) => { if (b === "1") caja(color, x + i * 6 + j % 5, y + Math.floor(j / 5)); })); }

function pintarEstacion(cam) {
  const x = F.morro - cam, y = F.suelo, t = E.t;
  // Morro del tren
  const cy = E.vagones[E.vagones.length - 1].y, alto = TECHO + 40 - cy;
  for (let j = 0; j < alto; j++) { const w = Math.round(30 * Math.sqrt(j / alto)); caja(j > alto - 8 ? "#c5c9e2" : j >= alto - 14 && j < alto - 9 ? "#8c2478" : "#f7f8ff", x - 1, cy + j, w + 1, 1); }
  caja("#262a4d", x + 2, cy + 7, 11, 6); caja("#fff3a8", x + 24, cy + alto - 17, 3, 3);
  // Marquesina, cartel y escenario
  const a = x + 42;
  for (const p of [6, 128]) { caja("#2b3266", a + p, y - 92, 5, 92); caja("#48519a", a + p, y - 92, 2, 92); }
  caja("#2b3266", a - 4, y - 98, 148, 8); caja("#ffffff", a - 6, y - 101, 152, 4);
  for (let i = 0; i < 18; i++) caja("#ffffff", a - 4 + i * 8, y - 98, 4, 2 + i % 3);
  for (let i = 0; i < 17; i++) caja(LUCES[(i + Math.floor(t * 4)) % 4], a + i * 8 + 2, y - 88 + Math.round(Math.sin(i * .9) * 2), 3, 3);
  caja("#8c2478", a + 40, y - 84, 54, 15); caja("#ffffff", a + 40, y - 85, 54, 1); rotulo("MALAGA", a + 49, y - 80, "#ffffff"); caja("#ffffff", a + 58, y - 82, 2, 1);
  // Focos
  if (F.abierto) [[20, 0], [114, 2]].forEach(([p, q], k) => {
    const d = 66 + Math.sin(t * 2.2 + q) * 24; ctx.globalAlpha = .2; ctx.fillStyle = k ? "#6cc6ff" : "#ff7ac0";
    ctx.beginPath(); ctx.moveTo(a + p, y - 88); ctx.lineTo(a + d - 14, y); ctx.lineTo(a + d + 14, y); ctx.fill(); ctx.globalAlpha = 1;
  });
  caja("#5d3b52", a - 6, y, 154, 60); caja("#a8688a", a - 6, y, 154, 3); caja("#ffe14d", a - 6, y + 4, 154, 1);
  for (let i = 0; i < 13; i++) caja(LUCES[(i + Math.floor(t * 5)) % 4], a - 1 + i * 12, y + 8, 3, 3);
  for (const p of [2, 122]) { caja(COLORES.k, a + p, y - 28, 18, 28); const r = Math.floor(t * 8) % 2; caja("#5c6286", a + p + 4 - r, y - 25, 10 + r * 2, 8); caja("#5c6286", a + p + 3 - r, y - 14, 12 + r * 2, 11); caja("#262a4d", a + p + 7, y - 11, 4, 5); }
  escuchar();
  // Regalo o cantante
  const s = a + 66;
  if (!F.abierto) { const m = F.t > 4.8 ? Math.round(Math.sin(t * 45) * 2) : 0; ctx.drawImage(SPRITES.regalo, s - 14 + m, y - 28, 28, 28); }
  else {
    const p = Math.min(1, (F.t - 6) / .7);
    caja("#e23b45", s - 13, y - 7, 26, 7); caja("#ffe14d", s - 2, y - 7, 4, 7); caja(COLORES.k, s - 14, y - 8, 28, 1);
    quevedo(s, y - 7 - Math.sin(p * Math.PI) * 34, t);
  }
}

// Caricatura en píxeles: gafas oscuras, barba corta, cadena y micro.
function quevedo(x, y, t) {
  const b = Math.floor(t * 4) % 2, gesto = Math.floor(t * 2) % 4, boca = voz ? F.boca : Math.floor(t * 9) % 3;
  ctx.save(); ctx.translate(Math.round(x), Math.round(y));
  const P = (c, a, d, w, h) => { ctx.fillStyle = c; ctx.fillRect(a, d, w, h); }, k = COLORES.k, piel = "#e0ab80", pelo = "#2a1c1a";
  P(k, -5, -8, 4, 7); P(k, 1, -8, 4, 7); P("#3c5a8c", -4, -8, 3, 6); P("#3c5a8c", 1, -8, 3, 6); P("#ffffff", -6, -2, 5, 2); P("#ffffff", 1, -2, 5, 2);
  P(k, -7, -19 + b, 14, 12); P("#f3f4fa", -6, -18 + b, 12, 10); P("#c5c9e2", -6, -10 + b, 12, 2);
  P("#ffd23f", -3, -18 + b, 1, 3); P("#ffd23f", 2, -18 + b, 1, 3); P("#ffd23f", -2, -15 + b, 4, 1); P("#ffd23f", -1, -14 + b, 2, 2);
  if (gesto === 1 || gesto === 2) { P(k, -12, -26 + b, 5, 11); P("#f3f4fa", -9, -18 + b, 4, 3); P(piel, -11, -25 + b, 3, 8); }
  else { P(k, -10, -18 + b, 4, 11); P("#f3f4fa", -9, -17 + b, 3, 5); P(piel, -9, -12 + b, 3, 4); }
  P(k, -7, -32 + b, 14, 14); P(piel, -6, -29 + b, 12, 10); P(pelo, -6, -31 + b, 12, 4); P(pelo, -6, -28 + b, 2, 4); P(pelo, 4, -28 + b, 2, 4);
  P("#0b0c14", -5, -26 + b, 5, 3); P("#0b0c14", 1, -26 + b, 5, 3); P("#0b0c14", 0, -26 + b, 1, 1); P("#6f7ba5", -4, -26 + b, 2, 1); P("#6f7ba5", 2, -26 + b, 2, 1);
  P(pelo, -5, -21 + b, 10, 2); P(pelo, -3, -23 + b, 6, 1); P(boca ? "#7c2430" : pelo, -2, -22 + b, 4, boca || 1); if (boca === 2) P("#ffffff", -1, -22 + b, 2, 1);
  P(k, 3, -18 + b, 7, 5); P("#f3f4fa", 5, -16 + b, 4, 4); P(piel, 4, -18 + b, 4, 3); P(k, 3, -22 + b, 4, 4); P("#868ca3", 4, -21 + b, 2, 2);
  ctx.restore();
  for (let i = 0; i < 6; i++) {
    const p = (t * .5 + i / 6) % 1, nx = x + (i % 2 ? 16 : -20) + Math.sin(p * 7 + i) * 5, ny = y - 30 - p * 34;
    ctx.globalAlpha = Math.min(1, (1 - p) * 2); caja(LUCES[i % 4], nx, ny, 3, 2); caja(LUCES[i % 4], nx + 2, ny - 6, 1, 7); caja(LUCES[i % 4], nx + 3, ny - 6, 2, 2); ctx.globalAlpha = 1;
  }
}

/* ---------- Canción: fragmento oficial de Apple Music, sin vídeo ---------- */
let cancionBuf = null, cancionPide = null, voz = null;
function cargarCancion() {
  if (cancionBuf || cancionPide || !audio) return;
  cancionPide = fetch(V.cancion).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(b => audio.decodeAudioData(b)).then(b => { cancionBuf = b; }).catch(() => { cancionPide = null; });
}
function cantar() {
  if (!audio || !cancionBuf) return;
  const s = audio.createBufferSource(), g = audio.createGain(), banda = audio.createBiquadFilter(), oido = audio.createAnalyser();
  s.buffer = cancionBuf; g.gain.value = mudo ? 0 : .85; banda.type = "bandpass"; banda.frequency.value = 1100; banda.Q.value = .7; oido.fftSize = 512;
  s.connect(g).connect(audio.destination); s.connect(banda).connect(oido); s.start();
  voz = { s, g, oido, datos: new Uint8Array(oido.fftSize), media: .05, nivel: 0 };
  const esta = voz; s.onended = () => { if (voz === esta) { voz = null; if (F) cantar(); } };
}
function callar() { if (voz) { const v = voz; voz = null; v.s.onended = null; v.s.stop(); } }
// Abre la boca según el volumen de la zona de la voz.
function escuchar() {
  if (!voz) return;
  voz.oido.getByteTimeDomainData(voz.datos);
  let suma = 0; for (const d of voz.datos) suma += (d - 128) ** 2;
  const n = Math.sqrt(suma / voz.datos.length) / 128;
  voz.media += (n - voz.media) * .03; voz.nivel += (n - voz.nivel) * .5;
  F.boca = voz.nivel < voz.media * .7 || n < .004 ? 0 : voz.nivel < voz.media * 1.15 ? 1 : 2;
}

function carta() { $("carta").hidden = false; $("carta").scrollTop = 0; void $("carta").offsetWidth; $("carta").classList.add("sube"); }
function cerrarCarta() { callar(); $("carta").classList.remove("sube"); $("carta").hidden = true; $("marcador").hidden = false; }

function seguir() {
  cerrarCarta();
  Object.assign(E, { modo: "corre", y: TECHO, vy: 0, suelo: true, saltos: 0, vidas: V.vidas || 3, protegida: 2.5, giro: 0, aplasta: 0, cosas: [], chispas: [], zombi: -70, vagones: [{ x: E.x - 80, y: TECHO, w: 480, tipo: 0, color: "#c9504a" }] });
  E.sigRegalo = E.x / PX_KM + 8; F = null; generar(); hud(); cartel(MUNDOS[5].nombre);
}
$("otra").onclick = seguir;
