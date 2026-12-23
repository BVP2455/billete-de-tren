"use strict";
// Fondo pixelado de la portada: un tren va despacio de Sevilla a Málaga en Navidad.
(() => {
  const lienzo = document.getElementById("escena"), ctx = lienzo.getContext("2d");
  const fijo = document.createElement("canvas"), f = fijo.getContext("2d");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LUCES = ["#ff5a5f", "#ffe14d", "#6be675", "#6cc6ff"];
  const LETRAS = {
    A: "010101111101101", E: "111100110100111", G: "011100101101011", I: "111010010010111",
    L: "100100100100111", M: "101111111101101", S: "011100010001110", V: "101101101101010"
  };
  let W = 0, H = 0, via = 0, copos = [], estrellas = [], bombillas = [], ventanas = [];

  const en = c => (color, x, y, w = 1, h = 1) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const P = en(f), D = en(ctx);
  const azar = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };

  function texto(t, x, y, color) {
    [...t].forEach((l, i) => [...LETRAS[l]].forEach((b, j) => { if (b === "1") P(color, x + i * 4 + j % 3, y + Math.floor(j / 3)); }));
  }

  function monte(color, nieve, base, altura, paso, fase) {
    for (let x = 0; x < W; x++) {
      const h = Math.round(altura * (0.62 + 0.25 * Math.sin(x / paso + fase) + 0.13 * Math.sin(x / (paso * 0.37) + fase * 2)));
      P(color, x, base - h, 1, h);
      P(nieve, x, base - h, 1, 3 + (x * 7 % 4));
    }
  }

  function casa(x, y, w, h, pared, tejado) {
    P(pared, x, y - h, w, h);
    for (let i = 0; i < 5; i++) P(i < 2 ? "#eef4ff" : tejado, x - 2 + (4 - i), y - h - 5 + i, w + 4 - (4 - i) * 2, 1);
    for (let j = 4; j < h - 4; j += 7) for (let i = 3; i < w - 3; i += 6) ventanas.push([x + i, y - h + j]);
  }

  function abeto(x, y, n) {
    P("#5b3524", x - 1, y - 3, 3, 3);
    for (let p = 0; p < n; p++) for (let i = 0; i < 5; i++) {
      const r = i + (n - p) + 1, yy = y - 3 - p * 4 - (4 - i);
      P(i === 4 ? "#17543f" : "#227553", x - r, yy, r * 2 + 1, 1);
      if (i < 2) P("#eef4ff", x - r, yy, 2, 1);
      if (i === 3) { bombillas.push([x - r + 2, yy, p]); bombillas.push([x + r - 2, yy, p + 1]); }
    }
    P("#ffe14d", x - 1, y - 6 - n * 4, 3, 1); P("#ffe14d", x, y - 7 - n * 4, 1, 3);
  }

  function giralda(x, y) {
    const c = "#d9985c", o = "#a7653f", v = "#5a2f3a";
    P(c, x, y - 56, 16, 56); P(o, x + 12, y - 56, 4, 56);
    for (let j = 0; j < 4; j++) { P(v, x + 7, y - 50 + j * 12, 2, 5); P(o, x + 3, y - 50 + j * 12, 2, 7); }
    P("#f3c48d", x - 1, y - 58, 18, 2);
    P(c, x + 1, y - 68, 14, 10); for (let i = 0; i < 3; i++) P(v, x + 3 + i * 4, y - 66, 2, 6);
    P("#eef4ff", x, y - 69, 16, 1);
    P(c, x + 4, y - 76, 8, 7); P(v, x + 7, y - 75, 2, 4);
    P("#f3c48d", x + 5, y - 79, 6, 3); P("#ffe14d", x + 7, y - 84, 2, 5); P("#ffe14d", x + 9, y - 83, 1, 2);
  }

  function malaga(x0, y) {
    // Monte con la Alcazaba
    for (let i = 0; i < 58; i++) { const h = Math.round(24 * Math.sin((i + 4) / 66 * Math.PI)); P("#3c4a63", x0 + i, y - h, 1, h); }
    P("#c98f63", x0 + 10, y - 33, 36, 11); P("#96603f", x0 + 10, y - 24, 36, 2);
    for (let i = 0; i < 9; i++) P("#c98f63", x0 + 10 + i * 4, y - 35, 2, 2);
    P("#dba474", x0 + 16, y - 41, 8, 19); P("#dba474", x0 + 34, y - 39, 8, 17);
    P("#eef4ff", x0 + 16, y - 42, 8, 1); P("#eef4ff", x0 + 34, y - 40, 8, 1);
    ventanas.push([x0 + 19, y - 37], [x0 + 37, y - 35]);
    P("#1f5a94", W - 34, y - 9, 34, 9);
    // La Farola
    P("#eef1fa", W - 21, y - 14, 17, 14); P("#c3cbe0", W - 8, y - 14, 4, 14); ventanas.push([W - 17, y - 10]);
    P("#ffffff", W - 17, y - 44, 9, 30); P("#c3cbe0", W - 10, y - 44, 2, 30);
    P("#8390b5", W - 18, y - 46, 11, 2); P("#ffe14d", W - 15, y - 51, 5, 5); P("#8390b5", W - 16, y - 53, 7, 2);
  }

  function palmera(x, y) {
    for (let j = 0; j < 24; j++) P(j % 3 ? "#8a5a3a" : "#6a4129", x + Math.round(j / 12), y - j, 2, 1);
    [[-9, -19], [-7, -23], [-3, -27], [3, -27], [7, -23], [10, -19]].forEach(([dx, dy]) => {
      for (let i = 0; i <= 8; i++) P("#2d8a5b", x + 2 + dx * i / 8, y - 24 + (dy + 24) * i / 8 + (i > 5 ? i - 5 : 0), 2, 2);
    });
    for (let j = 3; j < 22; j += 5) bombillas.push([x + Math.round(j / 12) + (j % 2), y - j, j]);
  }

  function montar() {
    const r = lienzo.getBoundingClientRect();
    if (!r.width) return;
    W = Math.round(r.width / 2); H = Math.round(r.height / 2); via = H - 34;
    lienzo.width = fijo.width = W; lienzo.height = fijo.height = H;
    bombillas = []; ventanas = [];
    ["#171241", "#1f1850", "#2b1f60", "#3b286f", "#50347c", "#6b4386", "#8b558c"].forEach((c, i, a) => {
      const h = Math.ceil(via / a.length), y = i * h;
      P(c, 0, y, W, h + 1);
      if (i) for (let x = i % 2; x < W; x += 2) P(c, x, y - 1);
    });
    P("#fff3c9", W - 34, 14, 12, 16); P("#fff3c9", W - 36, 16, 16, 12); P("#ecd9a0", W - 31, 19, 3, 3); P("#ecd9a0", W - 26, 24, 2, 2);
    const suelo = via - 3;
    monte("#43366f", "#a9a6d6", suelo, 60, 31, 1); monte("#2f3c63", "#c4cdec", suelo, 34, 19, 4);
    giralda(8, suelo);
    casa(28, suelo, 18, 20, "#f1e3cf", "#b4533f"); casa(49, suelo, 14, 14, "#e8b66a", "#a34639");
    abeto(Math.round(W * 0.45), suelo, 6);
    if (W > 170) casa(Math.round(W * 0.45) + 14, suelo, 14, 12, "#dcdff0", "#a34639");
    malaga(W - 78, suelo);
    // Vía, andenes y nieve de primer plano
    P("#dfe7fa", 0, suelo, W, H - suelo); P("#8d92b4", 0, via - 1, W, 6);
    for (let x = 0; x < W; x += 5) P("#5b3b3a", x, via + 1, 3, 3);
    P("#f4f6ff", 0, via, W, 1);
    for (let x = 0; x < W; x++) P("#ffffff", x, via + 8 + Math.round(2 * Math.sin(x / 13)), 1, H);
    [["SEVILLA", 5], ["MALAGA", W - 31]].forEach(([t, x]) => {
      const w = t.length * 4 + 3;
      P("#5c6286", x + 3, via + 14, 2, 14); P("#5c6286", x + w - 5, via + 14, 2, 14);
      P("#7a1f68", x, via + 9, w, 9); texto(t, x + 2, via + 11, "#ffffff");
      P("#ffffff", x, via + 8, w, 1);
    });
    P("#ffffff", W - 25, via + 10, 2, 1); // Tilde de MÁLAGA
    palmera(W - 46, H - 7); abeto(Math.round(W * 0.36), H - 4, 4); abeto(Math.round(W * 0.53), H - 7, 3);
    estrellas = Array.from({ length: 46 }, (_, i) => [azar(i, 1) * W, azar(i, 2) * via * 0.75, azar(i, 3) * 6]);
    copos = Array.from({ length: Math.round(W * H / 750) }, (_, i) => [azar(i, 4) * W, azar(i, 5) * H, 7 + azar(i, 6) * 13, azar(i, 7) * 6]);
  }

  function tren(nariz, t) {
    const y = via - 13;
    const coche = x => {
      D("#f7f8ff", x, y, 25, 11); D("#c9cde4", x, y + 9, 25, 2); D("#8c2478", x, y + 7, 25, 2); D("#ffffff", x, y - 1, 25, 1);
      for (let i = 0; i < 4; i++) { D("#ffd76a", x + 2 + i * 6, y + 2, 4, 4); if ((i + x) % 3 === 0) D("#7b4a35", x + 3 + i * 6, y + 4, 2, 2); }
      D("#262a4d", x + 3, y + 11, 5, 2); D("#262a4d", x + 17, y + 11, 5, 2);
    };
    const x = Math.round(nariz);
    coche(x - 78); coche(x - 52); D("#5c6286", x - 53, y + 2, 1, 8); D("#5c6286", x - 27, y + 2, 1, 8);
    for (let j = 0; j < 11; j++) {
      const l = [12, 15, 17, 19, 21, 23, 24, 25, 26, 26, 24][j];
      D(j === 7 || j === 8 ? "#8c2478" : j > 8 ? "#c9cde4" : "#f7f8ff", x - 26, y + j, l, 1);
    }
    D("#262a4d", x - 13, y + 2, 5, 3); D("#ffd76a", x - 24, y + 2, 4, 4); D("#ffd76a", x - 18, y + 2, 3, 4);
    D("#262a4d", x - 22, y + 11, 5, 2); D("#262a4d", x - 11, y + 11, 5, 2);
    D("#fff3a8", x - 2, y + 7, 2, 1);
    // Guirnalda del techo
    for (let i = 0; i < 16; i++) D(LUCES[(i + Math.floor(t * 2)) % 4], x - 77 + i * 4, y - 1 + (i % 2));
  }

  function posicion(t) {
    const s = t % 58, a = 82, b = W - 4;
    if (s < 3) return [a, false];
    if (s < 38) { const p = (s - 3) / 35; return [a + (b - a) * p * p * (3 - 2 * p), false]; }
    if (s < 50) return [b, true];
    if (s < 54) return [b + ((s - 50) / 4) ** 2 * 95, false];
    return [a - (1 - (s - 54) / 4) ** 2 * 100, false];
  }

  function cohetes(t) {
    for (let k = 0; k < 3; k++) {
      const c = t / 1.8 + k / 3, n = Math.floor(c), p = c - n;
      const cx = W - 62 + azar(n, k) * 52, cy = via - 98 + azar(n, k + 9) * 30;
      ctx.globalAlpha = 1 - p;
      for (let i = 0; i < 14; i++) for (const r of [16, 9]) D(LUCES[(n + k + (r === 9)) % 4 | 0], cx + Math.cos(i * 0.449) * r * Math.sqrt(p), cy + Math.sin(i * 0.449) * r * Math.sqrt(p) + p * p * 5);
      ctx.globalAlpha = 1;
    }
  }

  function trineo(t) {
    const x = ((t % 26) / 13) * (W + 60) - 50;
    if (x > W + 5) return;
    const y = via - 112 + Math.sin(t * 1.5) * 4;
    D("#c9303f", x, y + 2, 11, 4); D("#c9303f", x, y, 2, 3); D("#ffe14d", x - 1, y + 7, 13, 1);
    D("#e23b45", x + 5, y - 3, 4, 5); D("#ffffff", x + 5, y - 1, 4, 1); D("#8a5a3a", x + 1, y - 1, 4, 3);
    for (let i = 0; i < 3; i++) {
      const rx = x + 17 + i * 9, ry = y + Math.sin(t * 9 + i) * 1.2;
      D("#a9744c", rx, ry + 2, 5, 2); D("#a9744c", rx + 4, ry, 3, 2); D("#e8c9a0", rx + 4, ry - 2, 1, 2);
      D("#a9744c", rx + (Math.floor(t * 8 + i) % 2), ry + 4, 1, 2); D("#a9744c", rx + 4, ry + 4, 1, 2);
      if (i === 2) D("#ff3b3b", rx + 7, ry + 1);
    }
    for (let i = 1; i < 7; i++) D("#ffe9a0", x - i * 4, y + 6 + Math.sin(t * 6 + i) * 2);
  }

  function pintar(t) {
    ctx.drawImage(fijo, 0, 0);
    estrellas.forEach(([x, y, q]) => { if (Math.sin(t * 1.3 + q) > -0.5) D(q > 5 ? "#ffe9a0" : "#d9d4ff", x, y); });
    ventanas.forEach(([x, y], i) => D(Math.sin(t * 0.5 + i * 2.3) > -0.85 ? "#ffd76a" : "#6d5470", x, y, 2, 3));
    trineo(t + 2);
    // Haz de La Farola y brillo del mar
    ctx.globalAlpha = 0.22; const g = Math.cos(t * 0.8);
    for (let i = 0; i < 46; i++) D("#fff3a8", W - 13 - i * g, via - 52 - i * 0.12 - i * 0.07, 1, 2 + Math.floor(i * 0.16));
    ctx.globalAlpha = 1;
    for (let i = 0; i < 9; i++) D("#8fd0ff", W - 33 + (i * 11 + Math.floor(t * 2 + i)) % 31, via - 11 + i % 3 * 3, 3, 1);
    const [x, llegado] = quieto ? [W * 0.72, false] : posicion(t);
    if (llegado) cohetes(t);
    tren(x, t);
    bombillas.forEach(([bx, by, q], i) => { if (Math.sin(t * 3 + i * 1.9) > -0.3) D(LUCES[(q + i) % 4], bx, by); });
    copos.forEach(([cx, cy, v, q], i) => {
      const y = (cy + t * v) % H, px = (cx + Math.sin(t * 0.7 + q) * 5 + t * 2) % W;
      D("#ffffff", px, y, v > 17 ? 2 : 1, v > 17 ? 2 : 1);
    });
  }

  let ultimo = 0;
  function bucle(ms) {
    requestAnimationFrame(bucle);
    if (!document.getElementById("juego").hidden || ms - ultimo < 33 || !W) return;
    ultimo = ms; pintar(ms / 1000);
  }
  addEventListener("resize", () => { montar(); if (quieto && W) pintar(5); });
  montar();
  if (quieto) pintar(5); else requestAnimationFrame(bucle);
})();
