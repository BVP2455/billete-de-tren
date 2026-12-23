"use strict";
// Dibujos en píxeles y paisajes de cada zona.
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
    "kllllldddddk", "klllldddlddk", "kllddddddddk", "kldddddddddk", "kddddddddddk", ".kkkkkkkkkk."],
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
    "...kkkkkk...", "kkkbbbbbbkkk", "kzzbbrbbbzzk", "kkkbbbbbbkkk", "..knnkknnk..", "..kkk..kkk.."],
  avispa: [
    "............", "...ww..ww...", "..wllwwllw..", "..wlllwllw..", "...wwwwww...", ".kkykkykkk..",
    "kyykyykyyyk.", "kwkkyykyykkk", "kkkkyykyykkk", "kyykyykyyyk.", ".kkykkykkk..", "............"],
  caparazon: [
    "............", "...kkkkkk...", "..kgGGGGgk..", ".kGghgghgGk.", ".kghhgghhgk.", "kGghgGGghgGk",
    "kgGGghhgGGgk", "kGgghggggGgk", "kkkkkkkkkkkk", "kssssssssssk", "kssssssssssk", ".kkkkkkkkkk."],
  estrella: [
    ".....kk.....", "....kyyk....", "....kyyk....", "kkkkkyykkkkk", "kyyyyyyyyyyk", ".kyykyykyyk.",
    "..kykyykyk..", "..kyyyyyyk..", ".kyyyyyyyyk.", ".kyyykkyyyk.", "kyykk..kkyyk", "kkk......kkk"],
  regalo: [
    "..kkk..kkk..", ".kyyykkyyyk.", ".kykyyyykyk.", "..kkkyykkk..", "kkkkkyykkkkk", "krrrryyrrrrk",
    "krrrryyrrrrk", "kkkkkyykkkkk", ".krrryyrrrk.", ".krrryyrrrk.", ".krrryyrrrk.", ".kkkkkkkkkk."],
  corazon: [
    "............", ".kkk....kkk.", "krrrk..krrrk", "krwrrkkrrrrk", "krwrrrrrrrrk", "krrrrrrrrrrk",
    ".krrrrrrrrk.", "..krrrrrrk..", "...krrrrk...", "....krrk....", ".....kk.....", "............"]
};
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

const MUNDOS = [
  { nombre: "Pueblo Hoja", cosa: "hoja", malos: ["piedra", "avispa"], cielo: ["#5bb8d6", "#7accda", "#9fdfdb", "#c9efd9", "#eef8dc"], suelo: "#e9f4ff" },
  { nombre: "Reino Seta", cosa: "seta", malos: ["tubo", "caparazon"], cielo: ["#3f7fe0", "#5a9aee", "#7bb4f6", "#a2cffb", "#cfe8ff"], suelo: "#dff1ff" },
  { nombre: "Hierba Alta", cosa: "bola", malos: ["dormilon", "piedra", "avispa"], cielo: ["#4a4f9c", "#8a5fa8", "#d6759a", "#f59b7c", "#ffc977"], suelo: "#f3e6ee" },
  { nombre: "Barrio Diamante", cosa: "diamante", malos: ["fuego", "fuego", "piedra"], cielo: ["#251c5c", "#3b2a7c", "#5a3b9a", "#8351ae", "#b56fbb"], suelo: "#cfd2f5" },
  { nombre: "Mansión Zombi", cosa: "hierba", malos: ["zombi", "zombi", "fuego"], cielo: ["#0d0f22", "#161a34", "#212844", "#2f3b52", "#435560"], suelo: "#8f9cb8" },
  { nombre: "Málaga y más allá", cosa: "estrella", malos: ["zombi", "tubo", "dormilon", "fuego", "avispa", "caparazon"], cielo: ["#1b2a6b", "#35469a", "#6a5fb5", "#c77fb0", "#ffb38a"], suelo: "#f6ead2" }
];

const ANCHO_CAPA = 360;
// Cada zona devuelve capas que se repiten en horizontal, de lejos a cerca.
function crearCapas(n, H, techo) {
  const capa = (vel, dibujar) => {
    const c = document.createElement("canvas");
    c.width = ANCHO_CAPA; c.height = H;
    const x = c.getContext("2d");
    const R = (color, a, b, w = 1, h = 1) => {
      x.fillStyle = color; a = Math.round(a); b = Math.round(b);
      x.fillRect(a, b, w, h);
      if (a < 0) x.fillRect(a + ANCHO_CAPA, b, w, h);
      if (a + w > ANCHO_CAPA) x.fillRect(a - ANCHO_CAPA, b, w, h);
    };
    dibujar(R);
    return { c, vel };
  };
  const base = techo + 34;
  const colina = (R, color, cima, alto, k1, k2, fase) => {
    for (let i = 0; i < ANCHO_CAPA; i++) {
      const a = i / ANCHO_CAPA * Math.PI * 2, h = Math.round(alto * (0.6 + 0.27 * Math.sin(a * k1 + fase) + 0.13 * Math.sin(a * k2 + fase * 2)));
      R(color, i, base - h, 1, H); if (cima) R(cima, i, base - h, 1, 3 + (i * 7) % 3);
    }
  };
  const bola = (R, color, cx, cy, r) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); R(color, cx - w, cy + j, w * 2 + 1, 1); } };
  const arbol = (R, x, y, r, c1, c2) => { R("#6b4128", x - 2, y - r, 4, r + 40); bola(R, c1, x, y - r * 2, r); bola(R, c2, x - Math.round(r / 3), y - r * 2 - Math.round(r / 3), Math.round(r / 2)); R("#ffffff", x - r + 3, y - r * 3, r * 2 - 5, 2); };
  const abeto = (R, x, y, p, c1, c2) => {
    R("#53301f", x - 1, y - 4, 3, 44);
    for (let q = 0; q < p; q++) for (let i = 0; i < 7; i++) { const w = i + (p - q) * 2; R(i > 4 ? c2 : c1, x - w, y - 4 - q * 6 - 6 + i, w * 2 + 1, 1); if (i < 2) R("#f4f8ff", x - w, y - 10 - q * 6 + i, w + 1, 1); }
  };
  const casa = (R, x, y, w, h, pared, tejado, luz = "#ffd76a") => {
    R(pared, x, y - h, w, h + 40);
    const t = Math.round(w / 3); for (let i = 0; i < t; i++) R(i < 2 ? "#ffffff" : tejado, x - 3 + (t - i), y - h - t + i, w + 6 - (t - i) * 2, 1);
    for (let j = 5; j < h - 4; j += 11) for (let i = 4; i < w - 5; i += 9) { R("#3b2d4d", x + i - 1, y - h + j - 1, 6, 7); R(luz, x + i, y - h + j, 4, 5); }
  };
  const nube = (R, x, y, c = "#ffffff") => { R(c, x, y, 26, 5); R(c, x + 4, y - 4, 9, 4); R(c, x + 12, y - 7, 9, 7); };
  const palmera = (R, x, y) => {
    for (let j = 0; j < 80; j++) R(j % 4 ? "#7a4f35" : "#59372a", x + Math.round(j < 40 ? 0 : (j - 40) / 14), y + 40 - j, 3, 1);
    [[-15, 4], [-12, -5], [-4, -9], [6, -9], [14, -5], [17, 4]].forEach(([dx, dy]) => { for (let i = 0; i <= 12; i++) R(i % 3 ? "#23805a" : "#38a56c", x + 4 + dx * i / 12, y - 40 + dy * Math.sin(i / 12 * 2.2) + (i > 8 ? i - 8 : 0), 3, 2); });
  };

  if (n === 0) return [
    capa(.06, R => { nube(R, 30, 62); nube(R, 150, 88); nube(R, 270, 50); colina(R, "#9ad3c4", "#ffffff", 92, 2, 5, 1); }),
    capa(.18, R => { colina(R, "#6fc27e", "#f4fbff", 58, 3, 7, 2); [40, 130, 215, 320].forEach((x, i) => arbol(R, x, base - 34, 10 + i % 2 * 3, "#3fa35a", "#69c46d")); casa(R, 75, base - 30, 30, 20, "#fbe9c8", "#d8574a"); casa(R, 255, base - 32, 28, 18, "#cfe6f5", "#4b84b8"); }),
    capa(.45, R => { colina(R, "#4da85f", "#ffffff", 26, 2, 6, 0); [15, 110, 190, 300].forEach((x, i) => arbol(R, x, base - 12, 13, i % 2 ? "#e8995a" : "#2f8f4e", i % 2 ? "#f7bd7a" : "#58b964")); })
  ];
  if (n === 1) return [
    capa(.06, R => { nube(R, 20, 58); nube(R, 120, 96); nube(R, 220, 66); nube(R, 310, 104); colina(R, "#8cc9f2", "#ffffff", 80, 3, 5, 0); }),
    capa(.18, R => {
      [50, 170, 290].forEach((x, i) => { for (let j = 0; j < 90 - i * 14; j++) { const w = Math.round(28 * Math.sqrt(1 - Math.pow(1 - Math.min(1, j / 40), 2))); R(j < 4 ? "#ffffff" : j % 14 < 4 ? "#4fb254" : "#63c763", x - w, base - 90 + i * 14 + j, w * 2, 1); } });
    }),
    capa(.45, R => {
      const gigante = (x, y, r, c) => { R("#f6e3c0", x - 5, y - 6, 11, 50); for (let j = 0; j < r; j++) { const w = Math.round(r * 1.25 * Math.sqrt(1 - Math.pow(1 - j / r, 2))); R(c, x - w, y - 6 - r + j, w * 2 + 1, 1); } R("#ffffff", x - 5, y - r + 1, 9, 6); R("#ffffff", x - r + 1, y - 12, 6, 5); R("#ffffff", x + r - 6, y - 12, 6, 5); };
      gigante(45, base - 26, 22, "#e23b45"); gigante(205, base - 42, 26, "#4fae4a"); gigante(310, base - 22, 18, "#f28a2e");
      [115, 260].forEach((x, i) => { const y = base - 40 - i * 14; R("#1d6b31", x - 2, y, 26, 9); R("#4fc14a", x - 1, y + 1, 24, 7); R("#a4f07a", x + 2, y + 1, 4, 7); R("#1d6b31", x, y + 9, 22, 90); R("#4fc14a", x + 1, y + 9, 20, 90); R("#a4f07a", x + 4, y + 9, 3, 90); });
    })
  ];
  if (n === 2) return [
    capa(.06, R => { colina(R, "#9b5c93", "#ffd9c9", 104, 2, 5, 3); bola(R, "#fff0b0", 250, techo - 74, 15); }),
    capa(.18, R => { colina(R, "#5c4a80", null, 52, 3, 7, 1); for (let i = 0; i < 12; i++) abeto(R, 14 + i * 30, base - 26 - (i * 5) % 14, 4 + i % 3, "#3b3f72", "#2f3362"); }),
    capa(.45, R => {
      [30, 150, 265].forEach((x, i) => abeto(R, x, base - 12, 7 + i % 2, "#23735c", "#185545"));
      for (let i = 0; i < ANCHO_CAPA; i += 6) { const h = 17 + (i * 13) % 9; R("#2c8a55", i, base - h, 5, 60); R("#4db86a", i + 1, base - h - 3, 2, 14); R("#1d6b44", i + 4, base - h + 3, 2, 60); }
    })
  ];
  if (n === 3) return [
    capa(.06, R => { for (let i = 0; i < 40; i++) R("#e9dcff", (i * 97) % ANCHO_CAPA, (i * 53) % Math.max(40, techo - 60)); colina(R, "#4a3a86", "#a98fd6", 78, 2, 5, 2); }),
    capa(.18, R => { [8, 52, 94, 142, 186, 232, 276, 322].forEach((x, i) => { const h = 46 + (i * 29) % 50; R("#3a2d6e", x, base - h, 32, H); R("#ffffff", x, base - h, 32, 2); for (let j = 6; j < h; j += 9) for (let k = 4; k < 28; k += 8) R((i + j + k) % 3 ? "#ffcf70" : "#54458c", x + k, base - h + j, 4, 5); }); }),
    capa(.45, R => {
      casa(R, 14, base - 6, 52, 34, "#f0a6a0", "#8a3f63"); casa(R, 104, base - 6, 44, 40, "#8fd4cc", "#37627f"); casa(R, 192, base - 6, 58, 30, "#f7d98c", "#a5553f"); casa(R, 292, base - 6, 46, 42, "#b9a4ee", "#51408f");
      [40, 126, 221, 315].forEach((x, i) => { if (i % 2) return; for (let j = 0; j < 16; j++) { const w = j < 7 ? j : (16 - j) * .75; R(j < 7 ? "#a4f07a" : "#4fc14a", x - w, base - 82 + j, w * 2 + 1, 1); } });
      [84, 172, 272].forEach(x => { R("#2b2250", x, base - 44, 2, 80); R("#ffe9a0", x - 3, base - 48, 8, 5); });
    })
  ];
  if (n === 4) return [
    capa(.06, R => { bola(R, "#e8edc8", 90, techo - 92, 19); R("#c6cca6", 82, techo - 98, 5, 4); R("#c6cca6", 95, techo - 86, 6, 5); colina(R, "#1c2437", null, 86, 3, 7, 1); }),
    capa(.18, R => {
      const m = "#0f1322", x = 150, y = base - 44;
      R(m, x, y - 46, 120, 130); R(m, x - 14, y - 70, 26, 150); R(m, x + 108, y - 70, 26, 150); R(m, x + 46, y - 74, 30, 80);
      [[x - 14, 26, 70], [x + 108, 26, 70], [x + 46, 30, 74]].forEach(([a, w, h]) => { for (let i = 0; i < w / 2 + 4; i++) R(m, a - 2 + i, y - h - 2 * i, w + 4 - 2 * i, 2); });
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) if ((i * 7 + j * 5) % 4) R((i + j) % 4 === 1 ? "#d9474f" : "#e2b84e", x + 6 + i * 13, y - 38 + j * 15, 5, 8);
      R("#e2b84e", x - 4, y - 58, 6, 9); R("#e2b84e", x + 118, y - 58, 6, 9); R("#d9474f", x + 58, y - 62, 6, 10);
      colina(R, "#141a2b", null, 40, 2, 5, 4);
    }),
    capa(.45, R => {
      [35, 170, 300].forEach((x, i) => { const y = base - 10; R("#080b16", x, y - 60, 5, 110); [[-1, 40], [1, 48], [-1, 56], [1, 30]].forEach(([d, h], q) => { for (let k = 0; k < 16 + q * 2; k++) R("#080b16", x + 2 + d * k, y - h - k * .7, 3, 2); }); });
      [85, 115, 230, 262].forEach((x, i) => { R("#5b6880", x, base - 26, 13, 60); R("#5b6880", x + 2, base - 29, 9, 3); R("#dfe7f5", x + 2, base - 30, 9, 2); R("#39445a", x + 5, base - 23, 3, 9); R("#39445a", x + 3, base - 21, 7, 2); });
      for (let i = 0; i < ANCHO_CAPA; i += 9) R("#0b0f1d", i, base - 14, 2, 60); R("#0b0f1d", 0, base - 11, ANCHO_CAPA, 2);
    })
  ];
  return [
    capa(.06, R => { bola(R, "#ffe6a8", 260, techo - 50, 22); colina(R, "#7a6aa8", "#ffe4d6", 66, 2, 5, 0); }),
    capa(.18, R => {
      R("#2f79b8", 0, base - 42, ANCHO_CAPA, H); for (let i = 0; i < 60; i++) R("#9fdcff", (i * 47) % ANCHO_CAPA, base - 40 + (i * 7) % 34, 5, 1);
      R("#ffffff", 80, base - 104, 14, 70); R("#c3cbe0", 90, base - 104, 4, 70); R("#6f7ba5", 78, base - 107, 18, 3); R("#ffe14d", 82, base - 115, 10, 8); R("#6f7ba5", 81, base - 118, 12, 3); R("#eef1fa", 70, base - 48, 36, 14);
      R("#c98f63", 230, base - 84, 80, 60); for (let i = 0; i < 10; i++) R("#c98f63", 230 + i * 8, base - 88, 5, 4); R("#dba474", 240, base - 102, 16, 60); R("#dba474", 284, base - 98, 16, 60);
    }),
    capa(.45, R => { [20, 100, 190, 280].forEach((x, i) => palmera(R, x, base - 14 - i % 2 * 9)); R("#f0d6a0", 0, base - 8, ANCHO_CAPA, H); })
  ];
}
