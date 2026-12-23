"use strict";
// Melodías originales, una por zona, con el aire de cada tipo de juego.
// lead: [nota MIDI, duración en corcheas] (0 = silencio). acordes: uno por compás de 8 corcheas.
const TEMAS = [
  { // Pueblo Hoja: guitarra tranquila de tarde
    paso: .27, onda: "triangle", vol: .075, ritmo: "suave",
    lead: [[72, 3], [69, 1], [76, 2], [74, 2], [72, 2], [69, 2], [67, 4], [70, 3], [69, 1], [67, 2], [65, 2], [67, 6], [0, 2], [69, 3], [72, 1], [77, 2], [76, 2], [74, 2], [72, 2], [69, 4], [70, 2], [74, 2], [72, 2], [67, 2], [65, 6], [0, 2]],
    acordes: [[41, 57, 60, 64], [38, 57, 60, 65], [46, 58, 62, 65], [48, 58, 60, 64], [41, 57, 60, 64], [38, 57, 60, 65], [48, 58, 62, 64], [41, 57, 60, 65]]
  },
  { // Reino Seta: plataformas saltarinas
    paso: .15, onda: "square", vol: .028, ritmo: "salto",
    lead: [[67, 1], [72, 1], [0, 1], [76, 1], [74, 1], [72, 1], [0, 2], [69, 1], [74, 1], [0, 1], [77, 1], [76, 2], [0, 2], [79, 1], [0, 1], [76, 1], [72, 1], [74, 1], [76, 1], [71, 2], [72, 3], [0, 1], [67, 1], [69, 1], [71, 2], [72, 1], [0, 1], [79, 1], [0, 1], [81, 1], [79, 1], [76, 2], [77, 1], [0, 1], [81, 1], [0, 1], [79, 1], [77, 1], [74, 2], [76, 1], [77, 1], [79, 1], [76, 1], [74, 1], [71, 1], [67, 2], [72, 2], [79, 1], [0, 1], [84, 2], [0, 2]],
    acordes: [[48, 64, 67], [50, 65, 69], [55, 62, 65], [48, 64, 67], [48, 64, 67], [53, 65, 69], [55, 62, 65], [48, 64, 67]]
  },
  { // Hierba Alta: marcha de aventura
    paso: .17, onda: "square", vol: .026, ritmo: "marcha",
    lead: [[67, 2], [67, 1], [71, 1], [74, 4], [76, 2], [74, 1], [71, 1], [72, 4], [69, 2], [69, 1], [72, 1], [76, 4], [78, 2], [76, 1], [74, 1], [74, 4], [79, 3], [78, 1], [76, 2], [74, 2], [72, 2], [76, 2], [71, 4], [69, 1], [71, 1], [72, 1], [74, 1], [76, 2], [78, 2], [79, 6], [0, 2]],
    acordes: [[43, 59, 62], [48, 60, 64], [45, 60, 64], [50, 57, 66], [40, 59, 64], [48, 60, 64], [50, 57, 66], [43, 59, 62]]
  },
  { // Barrio Diamante: jazz ligero de ir de compras
    paso: .21, onda: "triangle", vol: .075, ritmo: "jazz",
    lead: [[74, 1], [77, 1], [81, 2], [0, 1], [79, 1], [77, 2], [76, 3], [74, 1], [0, 4], [72, 1], [76, 1], [79, 2], [0, 1], [77, 1], [76, 2], [73, 6], [0, 2], [74, 1], [0, 1], [81, 1], [0, 1], [84, 2], [81, 2], [83, 3], [79, 1], [77, 2], [74, 2], [76, 1], [77, 1], [76, 1], [74, 1], [72, 2], [71, 2], [72, 6], [0, 2]],
    acordes: [[38, 60, 65, 69], [43, 59, 65, 69], [36, 59, 64, 67], [45, 61, 67, 70], [38, 60, 65, 69], [43, 59, 65, 69], [36, 59, 64, 67], [36, 57, 64, 67]]
  },
  { // Mansión Zombi: piano solo y latido
    paso: .34, onda: "sine", vol: .1, ritmo: "latido",
    lead: [[69, 2], [72, 2], [76, 2], [75, 2], [72, 4], [71, 4], [69, 2], [65, 2], [64, 4], [68, 6], [0, 2], [69, 2], [76, 2], [77, 2], [76, 2], [74, 2], [72, 2], [71, 4], [72, 2], [71, 2], [68, 2], [65, 2], [64, 6], [0, 2]],
    acordes: [[33, 57, 60], [33, 56, 60], [29, 57, 60], [28, 56, 59], [33, 57, 60], [38, 57, 62], [29, 56, 59], [28, 56, 59]]
  },
  { // Málaga: rumba de llegada
    paso: .155, onda: "square", vol: .026, ritmo: "rumba",
    lead: [[76, 1], [77, 1], [76, 1], [74, 1], [72, 2], [74, 2], [74, 1], [76, 1], [74, 1], [72, 1], [71, 2], [72, 2], [72, 1], [74, 1], [72, 1], [71, 1], [69, 2], [71, 2], [68, 3], [71, 1], [76, 4], [81, 2], [79, 1], [77, 1], [76, 4], [79, 2], [77, 1], [76, 1], [74, 4], [77, 1], [76, 1], [74, 1], [72, 1], [71, 1], [69, 1], [71, 2], [68, 2], [69, 1], [71, 1], [76, 4]],
    acordes: [[45, 60, 64], [43, 59, 62], [41, 57, 60], [40, 56, 59], [45, 60, 64], [43, 59, 62], [41, 57, 60], [40, 56, 59]]
  }
];
TEMAS.forEach(t => { t.pasos = []; t.lead.forEach(([n, d]) => { t.pasos.push([n, d]); for (let i = 1; i < d; i++) t.pasos.push(null); }); });

const hz = n => 440 * Math.pow(2, (n - 69) / 12);
let ruidoBuf = null;
function ruido(cuando, dura, vol, corte) {
  if (!ruidoBuf) { ruidoBuf = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  s.buffer = ruidoBuf; f.type = "highpass"; f.frequency.value = corte;
  g.gain.setValueAtTime(vol, cuando); g.gain.exponentialRampToValueAtTime(.0001, cuando + dura);
  s.connect(f).connect(g).connect(audio.destination); s.start(cuando); s.stop(cuando + dura);
}
const bombo = (c, v = .12) => nota(120, c, .13, v, "sine", 42);

function tocarPaso(tema, n, c) {
  const t = TEMAS[tema], i = n % t.pasos.length, q = i % 8, a = t.acordes[Math.floor(i / 8) % t.acordes.length], p = t.paso, m = t.pasos[i];
  if (m && m[0]) nota(hz(m[0]), c, p * m[1] * .92 + (t.ritmo === "latido" ? .5 : 0), t.vol, t.onda);
  const bajo = (x, d = 1.6, v = .07) => nota(hz(x), c, p * d, v, "triangle");
  const acorde = (d, v) => a.slice(1).forEach(x => nota(hz(x), c, p * d, v, "triangle"));
  if (t.ritmo === "suave") { if (q === 0) bajo(a[0], 3); if (q === 3 || q === 4) bajo(a[0] + 7, 1.2, .05); if ([1, 3, 6].includes(q)) acorde(1.4, .022); ruido(c, .03, q % 2 ? .006 : .011, 7000); }
  if (t.ritmo === "salto") { if (q % 4 === 0) bajo(a[0]); if (q % 4 === 2) { bajo(a[0] + 7); acorde(.6, .018); } if (q % 2) ruido(c, .03, .014, 6000); if (q === 4) ruido(c, .07, .03, 2500); }
  if (t.ritmo === "marcha") { bajo(q % 2 ? a[0] + 12 : a[0], .9, .055); if (q % 4 === 0) bombo(c); if (q === 2 || q === 6 || q === 7) ruido(c, .08, .03, 1800); if (q % 2 === 0) nota(hz(a[1 + q / 2 % 2] + 12), c, p * .7, .01, "square"); }
  if (t.ritmo === "jazz") { if (q % 2 === 0) bajo(a[0] + [0, 7, 12, 9][q / 2], 1.7); if (q === 1 || q === 4) acorde(1.3, .024); if (q % 2 === 0 || q === 3 || q === 7) ruido(c, .05, .012, 8000); }
  if (t.ritmo === "latido") { if (q === 0) { nota(hz(a[0]), c, p * 7.5, .09, "triangle"); acorde(7, .012); } if (q === 0 || q === 1) bombo(c, q ? .09 : .14); }
  if (t.ritmo === "rumba") { if (q === 0 || q === 3 || q === 6) bajo(a[0], 1.4); if ([0, 2, 3, 5, 6].includes(q)) acorde(.7, .02); if (q === 2 || q === 6) ruido(c, .05, .04, 1500); if (q % 4 === 0) bombo(c, .09); }
}

let temaActual = -1;
function musica() {
  if (mudo || !audio || audio.state !== "running" || !E) return;
  // En el final solo suena si no se ha podido cargar la canción.
  if (E.modo !== "corre" && !(E.modo === "final" && F.abierto && !voz)) return;
  if (temaActual !== E.mundo) { temaActual = E.mundo; notaN = 0; notaSig = Math.max(notaSig, audio.currentTime + .1); }
  if (notaSig < audio.currentTime) notaSig = audio.currentTime + .05;
  while (notaSig < audio.currentTime + .18) { tocarPaso(temaActual, notaN++, notaSig); notaSig += TEMAS[temaActual].paso; }
}
