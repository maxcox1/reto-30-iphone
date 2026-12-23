"use strict";
// Reto 30 · edición personal para iPhone.
const $ = (id) => document.getElementById(id);
const read = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};
const safeMap = (x) =>
  x && typeof x === "object" && !Array.isArray(x) ? x : {};
const cleanNum = (v, lo, hi, def) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def;
};
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const legacyStartDate = "2026-11-18";
const freshStartDate = (() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
})();
// Los usuarios nuevos comienzan hoy; quienes ya tenían datos conservan su fecha histórica.
const defaultPf = {
  sex: "m",
  age: 30,
  w: 70,
  h: 170,
  goal: "m",
  set: 0,
  startDate:
    read("st", null) || read("pf", null) ? legacyStartDate : freshStartDate,
};
const defaultSettings = {
  rest: 35,
  work: 42,
  warm: 120,
  cool: 60,
  voice: true,
  sound: true,
  theme: "dark",
  ex: {},
};
const storageKey = "reto30.personal.v8";
const initial = read(storageKey, null);
let S = read("st", { done: {}, water: {}, logs: {} }),
  Pf = { ...defaultPf, ...read("pf", {}) },
  Settings = { ...defaultSettings, ...read("r30_settings_v2", {}) },
  Archives = read("r30_archives_v3", []);
if (initial) {
  ({ S, Pf, Settings, Archives } = initial);
}
S = { done: safeMap(S.done), water: safeMap(S.water), logs: safeMap(S.logs) };
Settings.ex = safeMap(Settings.ex);
let tab = "home",
  current = 0,
  selectedExercise = null,
  audio = null,
  wake = null,
  lastBadges = null;
let Q = {
  steps: [],
  idx: 0,
  remaining: 0,
  end: 0,
  run: false,
  active: false,
  startedAt: 0,
  lastBeep: 0,
  finished: false,
  day: 0,
};
let toastId = null;
const icons = {
  bolt: '<path d="m13 2-3 8h7l-6 12 1-9H5l8-11Z"/>',
  fire: '<path d="M12 22c4.4 0 7-3.1 7-7.1 0-4.3-3.8-6.6-4-10.7-2.2 1.8-2 4.1-4 5.5C10 6.6 8 5 8 4c-.5 4-5 6.4-5 11 0 4 3.6 7 9 7Z"/><path d="M12 22c-2.4 0-4-1.5-4-3.7 0-2.1 1.6-3.1 2.7-5.2.4 2.2 3.3 2.6 3.3 5.2 0 2-1 3.7-2 3.7Z"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V10Z"/><path d="M9 21v-8h6v8"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 16l4-4 3 2 5-7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  moon: '<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  dumbbell:
    '<path d="m6.5 6.5 11 11M3 8l5-5M2 12 12 2m7 19 3-3m-9 4 9-9M6 17l-3 3"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  skip: '<path d="m5 4 9 8-9 8V4ZM19 5v14"/>',
  prev: '<path d="m19 4-9 8 9 8V4ZM5 5v14"/>',
  water:
    '<path d="M12 22a8 8 0 0 0 8-8c0-4-8-12-8-12S4 10 4 14a8 8 0 0 0 8 8Z"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4"/>',
  upload: '<path d="M12 16V4m-4 4 4-4 4 4M5 17v4h14v-4"/>',
  shield:
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L9 17l-4 1 1-4 10.5-10.5Z"/>',
  volume:
    '<path d="M11 5 6 9H3v6h3l5 4V5ZM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4V5ZM16 9l5 6m0-6-5 6"/>',
  award:
    '<circle cx="12" cy="8" r="6"/><path d="m8.2 13.5-1 8 4.8-2 4.8 2-1-8"/>',
  trend: '<path d="m3 17 7-7 4 4 7-7M15 7h6v6"/>',
  leaf: '<path d="M20 4C9 4 4 9 4 15a5 5 0 0 0 5 5c6 0 11-5 11-16Z"/><path d="M4 20c4-7 8-10 13-12"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10h.01"/>',
  refresh:
    '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a8 8 0 0 1 14-2l1 5M4 12l1 5a8 8 0 0 0 14-2"/>',
};
const ic = (name, cl = "") =>
  `<svg class="icon ${cl}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.bolt}</svg>`;
const M = {
  hombros: "Hombros",
  pecho: "Pecho",
  biceps: "Bíceps",
  triceps: "Tríceps",
  antebrazo: "Antebrazos",
  abdomen: "Abdomen",
  oblicuos: "Oblicuos",
  espalda: "Espalda",
  gluteos: "Glúteos",
  cuadriceps: "Cuádriceps",
  isquios: "Isquiotibiales",
  gemelos: "Gemelos",
};
const E = {
  sent: {
    n: "Sentadilla goblet",
    m: ["cuadriceps", "gluteos"],
    s: [
      "Sostén una mancuerna pegada al pecho.",
      "Pies al ancho de hombros; baja con la espalda recta hasta que los muslos queden paralelos al suelo.",
      "Empuja con los talones para subir.",
    ],
  },
  zanc: {
    n: "Zancadas",
    m: ["cuadriceps", "gluteos", "isquios"],
    s: [
      "Mancuernas a los lados.",
      "Da un paso largo y baja la rodilla trasera casi hasta el suelo.",
      "Empuja con el pie delantero y alterna piernas.",
    ],
  },
  puente: {
    n: "Puente de glúteo",
    m: ["gluteos", "isquios"],
    s: [
      "Boca arriba, rodillas dobladas, mancuerna sobre la cadera.",
      "Sube la cadera apretando glúteos.",
      "Mantén 1 s arriba y baja controlado.",
    ],
  },
  flex: {
    n: "Flexiones",
    m: ["pecho", "triceps", "hombros"],
    s: [
      "Manos un poco más abiertas que los hombros, cuerpo en línea recta.",
      "Baja el pecho hasta casi tocar el suelo.",
      "Empuja sin hundir la cadera. Si es difícil, apoya las rodillas.",
    ],
  },
  press: {
    n: "Press de hombro",
    m: ["hombros", "triceps"],
    s: [
      "De pie, mancuernas a la altura de las orejas.",
      "Empuja hacia arriba hasta estirar los brazos.",
      "Baja controlado sin arquear la espalda.",
    ],
  },
  tri: {
    n: "Extensión de tríceps",
    m: ["triceps"],
    s: [
      "Sostén una mancuerna con las dos manos detrás de la cabeza.",
      "Codos apuntando al frente y quietos.",
      "Estira los brazos hacia arriba y baja despacio.",
    ],
  },
  remo: {
    n: "Remo con mancuerna",
    m: ["espalda", "biceps"],
    s: [
      "Apoya una mano y una rodilla en una silla o cama.",
      "Tira de la mancuerna hacia la cadera, codo pegado al cuerpo.",
      "Baja estirando el brazo. Cambia de lado en cada serie.",
    ],
  },
  remoi: {
    n: "Remo inclinado",
    m: ["espalda", "hombros", "biceps"],
    s: [
      "Inclina el torso hacia delante con la espalda recta.",
      "Tira de las dos mancuernas hacia el abdomen.",
      "Junta las escápulas 1 s y baja controlado.",
    ],
  },
  curl: {
    n: "Curl de bíceps",
    m: ["biceps", "antebrazo"],
    s: [
      "De pie, codos pegados a las costillas.",
      "Sube las mancuernas sin balancear el cuerpo.",
      "Baja despacio en 3 s.",
    ],
  },
  plan: {
    n: "Plancha",
    m: ["abdomen", "oblicuos", "hombros"],
    w: 30,
    c: 1,
    l: "3 × 30 s",
    s: [
      "Antebrazos en el suelo, codos bajo los hombros.",
      "Cuerpo en línea recta, abdomen y glúteos apretados.",
      "Respira normal; no dejes caer la cadera.",
    ],
  },
  bici: {
    n: "Bicicleta abdominal",
    m: ["abdomen", "oblicuos"],
    c: 1,
    l: "3 × 40 s",
    s: [
      "Boca arriba, manos tras la cabeza.",
      "Lleva un codo hacia la rodilla contraria mientras estiras la otra pierna.",
      "Alterna lento, sin tirar del cuello.",
    ],
  },
  card: {
    n: "Cardio: saltos o marcha rápida",
    m: ["cuadriceps", "gemelos"],
    c: 1,
    sets: 1,
    w: 300,
    l: "5 min",
    s: [
      "Salta la cuerda imaginaria o marcha elevando rodillas.",
      "Ritmo en que puedas hablar entrecortado.",
      "Si hay impacto en rodillas, elige marcha.",
    ],
  },
};

const D = {
  3: { t: "Piernas", x: ["sent", "zanc", "puente"] },
  4: { t: "Empuje", x: ["flex", "press", "tri"] },
  5: { t: "Tirón", x: ["remo", "remoi", "curl"] },
  6: { t: "Core y cardio", x: ["plan", "bici", "card"] },
  0: {
    t: "Descanso",
    x: [],
    r: "Hoy toca descansar. Haz 10 min de movilidad suave o una caminata ligera: tu cuerpo construye músculo mientras recupera.",
  },
  1: { t: "Cuerpo completo", x: ["sent", "press", "remo"] },
  2: {
    t: "Descanso activo",
    x: [],
    r: "Camina 20–30 min y estira cadera, espalda y hombros. Sin pesas.",
  },
};
const F = [
  "Semana 1 · Técnica, peso cómodo",
  "Semana 2 · Más volumen, baja en 3 s",
  "Semana 3 · 3/7 en el primer ejercicio",
  "Semana 4 · 3/7 en dos ejercicios",
  "Cierre · Repite la semana 1 y compara",
];
// Validación de ajustes y datos heredados del archivo original.
Pf.age = cleanNum(Pf.age, 14, 110, 30);
Pf.w = cleanNum(Pf.w, 30, 300, 70);
Pf.h = cleanNum(Pf.h, 120, 240, 170);
Pf.sex = Pf.sex === "f" ? "f" : "m";
Pf.goal = ["p", "m", "g"].includes(Pf.goal) ? Pf.goal : "m";
Pf.set = Pf.set ? 1 : 0;
Settings.rest = cleanNum(Settings.rest, 10, 180, 35);
Settings.work = cleanNum(Settings.work, 15, 180, 42);
Settings.warm = cleanNum(Settings.warm, 30, 600, 120);
Settings.cool = cleanNum(Settings.cool, 15, 300, 60);
Settings.theme = ["system", "light", "dark"].includes(Settings.theme)
  ? Settings.theme
  : "dark";
Settings.voice = Settings.voice !== false;
Settings.sound = Settings.sound !== false;
const fmt = (n) => new Intl.NumberFormat("es-CL").format(n);
const startDate = () =>
  /^\d{4}-\d{2}-\d{2}$/.test(Pf.startDate || "")
    ? Pf.startDate
    : defaultPf.startDate;
const localDate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};
const plusDays = (date, n) => {
  const x = new Date(date);
  x.setDate(x.getDate() + n);
  return x;
};
const isoLocal = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const dayDiff = (a, b) => {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()),
    ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / 864e5);
};
const validDate = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  isoLocal(localDate(value)) === value;
const cycleEnd = (date = startDate()) => plusDays(localDate(date), 29);
const nextMonthFirst = () => {
  const n = new Date();
  return isoLocal(new Date(n.getFullYear(), n.getMonth() + 1, 1, 12));
};
function cycleStateClean(raw) {
  const src = safeMap(raw),
    result = { done: {}, water: {}, logs: {} };
  for (let i = 0; i < 30; i++) {
    if (src.done?.[i]) result.done[i] = true;
    const water = Number(src.water?.[i]);
    if (Number.isFinite(water) && water > 0)
      result.water[i] = Math.min(100, Math.round(water));
    const log = src.logs?.[i];
    if (log && typeof log === "object" && Number.isFinite(Number(log.minutes)))
      result.logs[i] = { minutes: cleanNum(log.minutes, 0, 1000, 0) };
  }
  return result;
}
function cleanArchives(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 500)
    .filter((r) => r && validDate(r.startDate))
    .map((r, i) => ({
      id: String(r.id || `historico-${i}`).slice(0, 64),
      startDate: r.startDate,
      archivedAt: typeof r.archivedAt === "string" ? r.archivedAt : "",
      state: cycleStateClean(r.state),
    }));
}
Archives = cleanArchives(Archives);
const completedCount = (state) =>
  Object.values(state.done || {}).filter(Boolean).length;
const waterGoals = (state) =>
  Array.from(
    { length: 30 },
    (_, i) => Number(state.water?.[i] || 0) >= 8,
  ).filter(Boolean).length;
const activityExists = (state) =>
  Object.keys(state.done || {}).some((i) => state.done[i]) ||
  Object.values(state.water || {}).some((x) => Number(x) > 0) ||
  Object.keys(state.logs || {}).length > 0;

const todayRaw = () => dayDiff(localDate(startDate()), new Date());
const todayIndex = () => Math.min(29, Math.max(0, todayRaw()));
const longDate = (d) =>
  d.toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
const shortDate = (d) =>
  d.toLocaleDateString("es-CL", { day: "numeric", month: "short" });
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// Cada nuevo reto empieza con el mismo Día 1 (Piernas), sin depender del día de la semana.
const DAY_SEQUENCE = [3, 4, 5, 6, 0, 1, 2];
function info(i) {
  const date = plusDays(localDate(startDate()), i),
    d = D[DAY_SEQUENCE[i % 7]],
    w = Math.min(4, Math.floor(i / 7));
  return {
    date,
    t: d.t,
    x: d.x,
    r: d.r || "",
    w,
    focus: F[w],
    tempo: w === 1,
    f37: w === 2 ? 1 : w === 3 ? 2 : 0,
  };
}
const DAILY_WATER_ML = 2000;
function nut(n) {
  const p = Pf,
    train = n.x.length > 0,
    b = 10 * p.w + 6.25 * p.h - 5 * p.age + (p.sex === "m" ? 5 : -161),
    k = Math.max(
      1100,
      Math.round(
        b * (train ? 1.5 : 1.35) + ({ p: -400, m: 0, g: 250 }[p.goal] || 0),
      ),
    ),
    pr = Math.round(p.w * (p.goal === "p" ? 2 : 1.8)),
    fa = Math.round(p.w * 0.8);
  return {
    k,
    pr,
    fa,
    ch: Math.max(0, Math.round((k - 4 * pr - 9 * fa) / 4)),
    w: DAILY_WATER_ML,
  };
}
function exSetting(id) {
  const e = E[id],
    c = safeMap(Settings.ex[id]);
  return {
    sets: cleanNum(c.sets, 1, 6, e.sets || 3),
    reps: cleanNum(c.reps, 3, 25, 12),
    weight: cleanNum(c.weight, 0, 200, 0),
  };
}
function sessionLabel(id, index, n) {
  const e = E[id],
    x = exSetting(id);
  return e.c
    ? e.l || `${x.sets} series`
    : n.f37 > index
      ? "3/7 · 3, 4, 5, 6 y 7 rep."
      : `${x.sets} × ${x.reps} rep.${n.tempo ? " · bajada lenta" : ""}`;
}
function profileReady() {
  return !!Pf.set;
}
function stats() {
  const done = Object.keys(S.done).filter(
    (x) => +x >= 0 && +x < 30 && S.done[x],
  );
  let max = 0,
    run = 0,
    wat = 0,
    types = new Set(),
    weeks = 0;
  for (let i = 0; i < 30; i++) {
    if (S.done[i]) {
      run++;
      max = Math.max(max, run);
      types.add(info(i).t);
    } else {
      run = 0;
    }
    const q = nut(info(i));
    if ((S.water[i] || 0) * 250 >= q.w) wat++;
  }
  const cutoff = Math.min(29, todayRaw());
  let streak = 0;
  for (let i = cutoff; i >= 0; i--) {
    if (S.done[i]) streak++;
    else if (i === cutoff) continue;
    else break;
  }
  for (let w = 0; w < 4; w++) {
    if (Array.from({ length: 7 }, (_, j) => S.done[w * 7 + j]).every(Boolean))
      weeks++;
  }
  return {
    n: done.length,
    max,
    streak,
    wat,
    types: [...types].filter((t) => /Piernas|Empuje|Tirón|Core|Cuerpo/.test(t))
      .length,
    weeks,
    fin: !!(S.done[28] && S.done[29]),
    f37: done.some((x) => {
      const v = info(+x);
      return v.x.some((id, i) => i < v.f37 && !E[id].c);
    }),
  };
}
const MEDALS = [
  ["🥉", "Primer paso", "Completa tu primer día", (s) => s.n >= 1],
  ["🔥", "Calentando", "3 días completados", (s) => s.n >= 3],
  ["🥈", "Una semana", "7 días completados", (s) => s.n >= 7],
  ["🥇", "Mitad del reto", "15 días completados", (s) => s.n >= 15],
  ["🏆", "Reto logrado", "30 días completados", (s) => s.n >= 30],
  ["📈", "Racha de 3", "3 días consecutivos", (s) => s.max >= 3],
  ["🚀", "Racha de 7", "7 días consecutivos", (s) => s.max >= 7],
  ["💎", "Racha de 14", "14 días consecutivos", (s) => s.max >= 14],
  ["💧", "Primera hidratación", "Meta de agua 1 día", (s) => s.wat >= 1],
  ["🌊", "Océano", "7 metas de agua", (s) => s.wat >= 7],
  ["⚡", "Método 3/7", "Completa una sesión 3/7", (s) => s.f37],
  ["🧭", "Todo terreno", "5 tipos de entrenamiento", (s) => s.types >= 5],
  ["📅", "Semana perfecta", "7 días de una semana", (s) => s.weeks >= 1],
  ["🏁", "Gran cierre", "Días 29 y 30", (s) => s.fin],
];
function notify(t) {
  const e = $("toast");
  e.textContent = t;
  e.hidden = false;
  clearTimeout(toastId);
  toastId = setTimeout(() => (e.hidden = true), 3200);
}
function trackBadges() {
  const summary = stats(),
    u = MEDALS.filter((x) => x[3](summary)).map((x) => x[1]);
  if (lastBadges) {
    const fresh = u.filter((x) => !lastBadges.includes(x));
    if (fresh.length) notify("🏅 Nueva medalla: " + fresh.join(" · "));
  }
  lastBadges = u;
}

// One atomic write for profile, cycle, history and session checkpoint.
// Keep the previous keys untouched for existing v7 installations.
const snapshot = () => JSON.stringify({ S, Pf, Settings, Archives });
let committed = snapshot(),
  lastCheckpoint = 0,
  storageError = false;
function save({ badges = true } = {}) {
  try {
    const next = snapshot();
    const session =
      Q.active && !Q.finished
        ? {
            day: Q.day,
            idx: Q.idx,
            remaining: Q.remaining,
            activeMs: Q.activeMs,
            startedAt: Q.startedAt,
          }
        : null;
    localStorage.setItem(
      storageKey,
      JSON.stringify({ ...JSON.parse(next), session }),
    );
    committed = next;
    storageError = false;
  } catch {
    ({ S, Pf, Settings, Archives } = JSON.parse(committed));
    storageError = true;
    notify(
      "No se pudo guardar. Revisa el espacio disponible y vuelve a intentarlo.",
    );
    return false;
  }
  if (badges) trackBadges();
  return true;
}
function checkpoint() {
  lastCheckpoint = Date.now();
  return save({ badges: false });
}
function restoreSession() {
  const q = initial?.session;
  if (!q || !Number.isInteger(q.day) || q.day < 0 || q.day > 29) return;
  const steps = workoutSteps(q.day);
  if (!Number.isInteger(q.idx) || !steps[q.idx]) return;
  current = q.day;
  Q = {
    ...Q,
    ...q,
    active: true,
    finished: false,
    steps,
    run: false,
    lastTick: Date.now(),
  };
  document.body.style.overflow = "hidden";
  drawPlayer();
  notify("Sesión recuperada en pausa");
}

function themeNow() {
  let val = Settings.theme || "system";
  if (val === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", val);
  document
    .querySelector("meta[name=theme-color]")
    ?.setAttribute("content", val === "light" ? "#f2f5f2" : "#090f14");
}
function setTab(next) {
  tab = next;
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
}
function chooseDay(i) {
  current = Math.max(0, Math.min(29, i));
  setTab("home");
}
function ring(pct, large = false) {
  const r = large ? 45 : 43,
    c = 2 * Math.PI * r;
  return `<div class="${large ? "big-ring" : "hero-ring"}"><svg viewBox="0 0 110 110" role="img" aria-label="${pct}% completado"><circle class="${large ? "track" : "ring-track"}" cx="55" cy="55" r="${r}"/><circle class="${large ? "fill" : "ring-fill"}" cx="55" cy="55" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg><div class="${large ? "num" : "hero-num"}">${large ? `${pct}%` : `<b>${pct}%</b><span>del reto</span>`}</div></div>`;
}
const bar = (percent) =>
  `<div class="progress-line"><i style="width:${Math.max(0, Math.min(100, percent))}%"></i></div>`;
function challengeControl(where) {
  const picker = `newStart_${where}`,
    status =
      todayRaw() > 29
        ? "Terminado"
        : todayRaw() < 0
          ? "Programado"
          : "En curso";
  return `<section class="cycle-manager"><div class="between" style="margin-bottom:9px"><div><span class="eyebrow">CICLO ACTUAL</span><h2>Organiza tu próximo reto</h2></div><span class="chip">${status}</span></div><p class="sub" style="margin:0 0 14px">Reto actual: ${shortDate(localDate(startDate()))} – ${shortDate(cycleEnd())}. Puedes iniciar otro de 30 días sin perder el historial del anterior.</p><label class="field"><span>Fecha del día 1 de tu próximo reto</span><input id="${picker}" type="date" value="${isoLocal(new Date())}" aria-label="Fecha de inicio del próximo reto"></label><div class="cycle-shortcuts"><button class="btn tinybtn ghost" onclick="setNewStart('${picker}','${isoLocal(new Date())}')">Hoy</button><button class="btn tinybtn ghost" onclick="setNewStart('${picker}','${nextMonthFirst()}')">1 del próximo mes</button></div><button class="btn block" onclick="newCycle($('${picker}').value)">${ic("refresh")} Empezar desde el día 1</button><p class="notice" style="margin:10px 2px 0">Se creará un reto nuevo desde cero. El anterior quedará guardado en Progreso → Retos anteriores. Tu perfil y tus pesos configurados se mantienen.</p></section>`;
}
function setNewStart(id, value) {
  const inp = $(id);
  if (inp) inp.value = value;
}
function cycleHistoryPanel() {
  return `<section class="section"><div class="section-head"><h2>Retos anteriores</h2><span class="chip">${Archives.length} guardados</span></div>${
    Archives.length
      ? `<div class="archive-list">${Archives.map((a, i) => {
          const n = completedCount(a.state),
            wg = waterGoals(a.state),
            end = plusDays(localDate(a.startDate), 29),
            done = Array.from({ length: 30 }, (_, j) => j + 1).filter(
              (j) => a.state.done[j - 1],
            );
          return `<details class="archive-card"><summary><div><b>Reto ${shortDate(localDate(a.startDate))} – ${shortDate(end)}</b><span>${n}/30 días · ${wg} metas de agua</span></div><span class="archive-chevron">${ic("right")}</span></summary><div class="archive-details">${bar((n / 30) * 100)}<p class="sub">${Math.round((n / 30) * 100)}% completado. ${done.length ? "Días completados: " + done.join(", ") + "." : "Sin días completados."}</p></div></details>`;
        }).join("")}</div>`
      : `<div class="card"><p class="sub" style="margin:0">Al comenzar tu próximo ciclo, aquí podrás consultar los resultados de los retos anteriores.</p></div>`
  }</section>`;
}
function newCycle(value) {
  if (!validDate(value)) {
    notify("Selecciona una fecha válida para el nuevo reto");
    return;
  }
  const old = startDate(),
    total = completedCount(S),
    hasActivity = activityExists(S),
    willArchive = hasActivity || todayRaw() >= 30;
  const date = cap(longDate(localDate(value)));
  const message = `¿Empezar un RETO NUEVO el ${date}?\n\nEl calendario volverá al día 1 con 0 días completados. ${willArchive ? "El reto anterior y su hidratación se guardarán en Retos anteriores." : "No hay progreso registrado para archivar."} Tu perfil y ajustes se conservarán.`;
  if (!confirm(message)) return;
  if (willArchive)
    Archives.unshift({
      id: `cycle-${Date.now()}-${Archives.length}`,
      startDate: old,
      archivedAt: new Date().toISOString(),
      state: cycleStateClean(S),
    });
  Pf.startDate = value;
  S = { done: {}, water: {}, logs: {} };
  current = 0;
  lastBadges = null;
  if (!save({ badges: false })) {
    current = todayIndex();
    render();
    return;
  }
  lastBadges = [];
  tab = "home";
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
  notify("¡Nuevo reto creado! Comienzas en el día 1");
}
function topBar() {
  return `<header class="topbar"><div class="brand"><div class="mark">${ic("bolt")}</div><div><div class="brand-label">RETO / 30</div><div class="brand-sub">ENTRENAMIENTO</div></div></div><div class="top-actions"><button class="icon-btn" onclick="toggleTheme()" aria-label="Cambiar tema">${ic(document.documentElement.dataset.theme === "dark" ? "sun" : "moon")}</button><button class="avatar" onclick="setTab('profile')" aria-label="Ir al perfil">${ic("user")}</button></div></header>`;
}
function nav() {
  const buttons = [
    ["home", "Hoy", "home"],
    ["plan", "Plan", "calendar"],
    ["progress", "Progreso", "chart"],
    ["profile", "Perfil", "user"],
  ];
  return `<nav class="bottombar" aria-label="Navegación principal"><div class="nav-inner">${buttons.map(([k, n, icon]) => `<button class="nav-button ${tab === k ? "on" : ""}" aria-current="${tab === k ? "page" : "false"}" onclick="if('${k}'==='home')current=todayIndex();setTab('${k}')">${ic(icon)}<span>${n}</span></button>`).join("")}</div></nav>`;
}
function homePage() {
  const n = info(current),
    q = nut(n),
    s = stats(),
    pct = Math.round((s.n / 30) * 100),
    done = !!S.done[current],
    train = n.x.length > 0,
    water = cleanNum(S.water[current] || 0, 0, 100, 0),
    gl = Math.ceil(q.w / 250),
    week = Math.floor(current / 7),
    first = week * 7,
    last = Math.min(first + 7, 30);
  const today = todayRaw() === current,
    past = todayRaw() > current;
  return `${topBar()}<main><div class="date-row"><span>${today ? "Hoy" : past ? "Día anterior" : "Próximo día"}</span> ${cap(longDate(n.date))}</div>
<section class="hero ${train ? "" : "recovery"}"><div class="hero-art">${train ? `<img alt="" src="poses/${n.x[0]}.webp">` : ring(pct)}</div>
<div class="hero-copy"><span class="eyebrow">DÍA ${String(current + 1).padStart(2, "0")} / 30</span>
<h1 class="hero-title">${train ? esc(n.t) : "Recuperación"}</h1>
<p class="hero-desc">${train ? `${n.x.length} ejercicios · ${estimatedMinutes(current)} min` : "Movimiento suave"}</p>
${done ? `<span class="hero-done">${ic("check")} Día completado</span>` : ""}</div>
 ${train ? `<button class="btn block primary-action" onclick="startWorkout()">${ic("play")}${done ? "Repetir entrenamiento" : "Empezar entrenamiento"} ${ic("right")}</button>` : `<button class="btn block primary-action" onclick="markDay()">${ic(done ? "check" : "leaf")}${done ? "Desmarcar día completado" : "Marcar descanso completado"}</button>`}</section>
<div class="completion"><b>${s.n} de 30 días</b>${bar(pct)}<b>${pct}%</b></div>
 ${todayRaw() >= 30 ? `<div class="cycle-banner"><b>Tu periodo de 30 días ya terminó</b><p>Elige otra fecha y comienza de nuevo desde el día 1, conservando el historial.</p><button class="btn tinybtn ghost" onclick="setTab('plan')">Preparar nuevo reto ${ic("right")}</button></div>` : todayRaw() < 0 ? `<div class="cycle-banner"><b>Tu reto empieza ${cap(longDate(localDate(startDate())))}</b><p>Puedes revisar el plan y comenzar cuando tú decidas.</p></div>` : ""}

 <section class="section"><div class="section-head"><h2>Tu semana</h2><span class="sub">${first + 1}–${last} de 30</span></div><div class="week-strip">${Array.from(
   { length: last - first },
   (_, j) => {
     const idx = first + j,
       x = info(idx),
       sel = current === idx,
       isToday = todayRaw() === idx;
     return `<button class="day ${sel ? "selected" : ""} ${isToday ? "today" : ""}" onclick="chooseDay(${idx})" aria-label="Día ${idx + 1}, ${x.t}${S.done[idx] ? ", completado" : ""}"><span class="dayname">${x.date.toLocaleDateString("es-CL", { weekday: "short" }).slice(0, 2)}</span><span>${x.date.getDate()}</span>${S.done[idx] ? `<span class="checkmark">✓</span>` : '<span class="daydot" style="opacity:0"></span>'}</button>`;
   },
 ).join("")}</div></section>
 <section class="section"><div class="section-head"><h2>${train ? "Entrenamiento" : "Descanso activo"}</h2><span class="chip">${n.focus.split(" · ")[0]}</span></div>${
   train
     ? n.x
         .map((id, j) => {
           const e = E[id];
           return `<button class="workout-card" onclick="openExercise('${id}')"><div class="exercise-figure">${miniExercise(id)}</div><div class="info"><span class="numb">EJERCICIO 0${j + 1}</span><b>${esc(e.n)}</b><span>${sessionLabel(id, j, n)} · ${e.m
             .slice(0, 2)
             .map((x) => M[x])
             .join(" + ")}</span></div>${ic("right", "arrow")}</button>`;
         })
         .join("")
     : `<div class="rest-card"><div class="rest-icon">${ic("leaf")}</div><div><h3>Recupera y vuelve más fuerte</h3><p>${esc(n.r)}</p></div></div>`
 }${train ? `<button class="btn block ghost" style="margin-top:5px" onclick="markDay()">${ic(done ? "refresh" : "check")}${done ? "Desmarcar día completado" : "Marcar sesión como completada"}</button>` : ""}</section>
 <section class="section"><div class="section-head"><h2>Hidratación</h2><span class="sub">Meta 2 L diarios</span></div><div class="card"><div class="water-head"><div><h3>Vas ${water * 250} ml</h3><span>${Math.min(water, gl)} de ${gl} vasos de 250 ml</span></div><span class="chip">${Math.round(Math.min(water / gl, 1) * 100)}%</span></div><div class="water-visual">${Array.from({ length: gl }, (_, j) => `<span class="water-glass ${j < water ? "on" : ""}" style="--fill:${j < water ? "85%" : "0%"}" aria-hidden="true"></span>`).join("")}</div><div class="water-actions"><button class="btn ghost" onclick="changeWater(-1)">${ic("minus")} Quitar vaso</button><button class="btn" onclick="changeWater(1)">${ic("plus")} Añadir vaso</button></div></div></section>
 <section class="section"><div class="section-head"><h2>Tu nutrición</h2><span class="sub">Objetivos estimados</span></div><div class="card"><div class="nut-grid"><div class="nut-item"><b>${fmt(q.k)}</b><span>kcal</span></div><div class="nut-item"><b>${fmt(q.pr)} g</b><span>proteínas</span></div><div class="nut-item"><b>${fmt(q.ch)} g</b><span>carbos</span></div><div class="nut-item"><b>${fmt(q.fa)} g</b><span>grasas</span></div></div><p class="notice" style="margin:12px 1px 0">${!profileReady() ? "Completa tu perfil para ajustar estos cálculos. " : "Estos valores son orientativos y no reemplazan asesoría nutricional."}</p>${!profileReady() ? `<button class="btn tinybtn ghost" style="margin-top:9px" onclick="setTab('profile')">Personalizar perfil ${ic("right")}</button>` : ""}</div></section></main>`;
}
function planPage() {
  const s = stats(),
    end = plusDays(localDate(startDate()), 29);
  return `${topBar()}<main><div class="page-intro"><span class="eyebrow">TU CALENDARIO</span><h1 class="heading">30 días.<br>Un objetivo.</h1><p class="sub">${shortDate(localDate(startDate()))} – ${shortDate(end)} · ${s.n} de 30 días completados</p></div><div class="card" style="margin-bottom:22px"><div class="between" style="margin-bottom:10px"><b style="font-size:14px">Progreso general</b><b class="nums">${Math.round((s.n / 30) * 100)}%</b></div>${bar((s.n / 30) * 100)}<p class="sub" style="margin:10px 0 0">Cada día cuenta, incluidos los descansos.</p><button class="btn tinybtn ghost" style="margin-top:12px" onclick="chooseDay(0)">Ir al día 1 ${ic("right")}</button></div><details class="library"><summary>Guía de ejercicios <span>12 movimientos</span></summary><div>${Object.keys(
    E,
  )
    .map(
      (id) =>
        `<button onclick="openExercise('${id}')">${miniExercise(id)}${esc(E[id].n)}</button>`,
    )
    .join(
      "",
    )}</div></details>${challengeControl("plan")}<div class="plan-rows">${Array.from(
    { length: 5 },
    (_, wk) => {
      const first = wk * 7,
        last = Math.min(30, first + 7),
        count = Array.from(
          { length: last - first },
          (_, i) => +!!S.done[first + i],
        ).reduce((a, b) => a + b, 0);
      return `<section><div class="week-title"><span>Semana ${wk + 1} <small>· ${F[wk].split(" · ")[1]}</small></span><small>${count}/${last - first}</small></div><div class="plan-grid">${Array.from(
        { length: last - first },
        (_, j) => {
          const i = first + j,
            n = info(i),
            isRest = !n.x.length;
          return `<button class="plan-tile ${S.done[i] ? "complete" : ""} ${todayRaw() === i ? "current" : ""} ${isRest ? "restday" : ""}" onclick="chooseDay(${i})" aria-label="Abrir día ${i + 1}, ${n.t}"><b>${i + 1}</b><small>${isRest ? "Pausa" : n.t === "Cuerpo completo" ? "Full" : esc(n.t)}</small>${S.done[i] ? '<span class="mini-tick">✓</span>' : ""}</button>`;
        },
      ).join("")}</div></section>`;
    },
  ).join(
    "",
  )}</div><div class="legend"><span><i class="complete"></i>Completado</span><span><i class="now"></i>Hoy</span><span><i></i>Pendiente</span></div><div class="card" style="margin-top:24px"><div class="row" style="color:var(--accent);margin-bottom:8px">${ic("info")} <b style="font-size:13px">Progresión del método 3/7</b></div><p class="sub" style="margin:0">Semana 1: técnica · Semana 2: bajada controlada · Semana 3: 3/7 en el primer ejercicio · Semana 4: 3/7 en dos ejercicios · Cierre: comparación con la semana 1. Las pausas forman parte del plan.</p></div></main>`;
}
function progressPage() {
  const s = stats(),
    pct = Math.round((s.n / 30) * 100),
    got = MEDALS.filter((x) => x[3](s)).length,
    days = Array.from({ length: 30 }, (_, i) => i).filter((i) => S.done[i]);
  return `${topBar()}<main><div class="page-intro"><span class="eyebrow">CONSTANCIA QUE SE VE</span><h1 class="heading">Tus resultados</h1><p class="sub">Cada entrenamiento y descanso te acerca a tu meta.</p></div><div class="card"><div class="stats-header">${ring(pct, true)}<div><span class="eyebrow">AVANCE GENERAL</span><h2>${s.n} de 30 días</h2><p class="sub" style="margin:0">${30 - s.n === 0 ? "¡Reto completado!" : `Te quedan ${30 - s.n} días por completar.`}</p></div></div></div><div class="metric-row" style="margin-top:12px"><div class="metric"><b>${s.streak} <span style="font-size:14px">🔥</span></b><span>Racha actual</span></div><div class="metric"><b>${s.max}</b><span>Mejor racha</span></div><div class="metric"><b>${s.wat}</b><span>Metas de agua</span></div></div><section class="section"><div class="section-head"><h2>Tu ritmo semanal</h2><span class="sub">Días cumplidos</span></div><div class="card"><div class="chart-box" role="img" aria-label="Días completados por semana">${Array.from(
    { length: 5 },
    (_, w) => {
      const total = Math.min(7, 30 - w * 7);
      const done = Array.from(
        { length: total },
        (_, i) => +!!S.done[w * 7 + i],
      ).reduce((a, b) => a + b, 0);
      return `<div class="week-col"><div class="barspace"><div class="barfill" style="height:${(100 * done) / total}%"></div></div><label>S${w + 1} · ${done}/${total}</label></div>`;
    },
  ).join(
    "",
  )}</div></div></section><section class="section"><div class="section-head"><h2>Medallas</h2><span class="chip">${got}/${MEDALS.length} obtenidas</span></div><div class="achievement-grid">${MEDALS.map(
    (x) => {
      const ok = x[3](s);
      return `<div class="achievement ${ok ? "" : "locked"}"><span class="medal">${ok ? x[0] : "🔒"}</span><b>${x[1]}</b><small>${x[2]}</small></div>`;
    },
  ).join(
    "",
  )}</div></section><section class="section"><div class="section-head"><h2>Historial</h2><span class="sub">${days.length} registros</span></div><div class="card">${
    days.length
      ? days
          .reverse()
          .slice(0, 12)
          .map(
            (i) =>
              `<button class="workout-card" style="padding:11px 0;min-height:60px;border:0;border-bottom:1px solid var(--line);border-radius:0;margin:0" onclick="chooseDay(${i})"><span class="chip primary">${ic("check")}</span><span class="info"><b>Día ${i + 1} · ${info(i).t}</b><span>${cap(shortDate(info(i).date))}${S.logs[i]?.minutes ? ` · ${S.logs[i].minutes} min` : ""}</span></span>${ic("right", "arrow")}</button>`,
          )
          .join("")
      : '<p class="sub" style="margin:0">Aún no hay días completados. Puedes comenzar desde la pestaña Hoy.</p>'
  }</div></section>${cycleHistoryPanel()}</main>`;
}
function profilePage() {
  const target = Settings.theme || "system",
    s = stats(),
    deviceInstalled =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.navigator.standalone;
  const field = (title, key, min, max, step = 1) =>
    `<label class="field"><span>${title}</span><input type="number" value="${Pf[key]}" min="${min}" max="${max}" step="${step}" inputmode="decimal" onchange="changeProfile('${key}',this.value)"></label>`;
  return `${topBar()}<main><div class="page-intro"><span class="eyebrow">HAZLO TUYO</span><h1 class="heading">Tu perfil</h1><p class="sub">Personaliza el reto según tu cuerpo y tu ritmo.</p></div><section class="card"><div class="section-head"><h2>Datos personales</h2><span class="chip">${profileReady() ? "Personalizado" : "Por configurar"}</span></div><div class="fields"><label class="field"><span>Sexo (para la estimación calórica)</span><select onchange="changeProfile('sex',this.value)"><option value="m" ${Pf.sex === "m" ? "selected" : ""}>Hombre</option><option value="f" ${Pf.sex === "f" ? "selected" : ""}>Mujer</option></select></label>${field("Edad (años)", "age", 14, 110)}${field("Peso (kg)", "w", 30, 300, 0.1)}${field("Altura (cm)", "h", 120, 240)}</div><div class="divider"></div><span class="eyebrow">OBJETIVO PRINCIPAL</span><div class="options" style="margin-top:10px">${[
    ["p", "Perder grasa"],
    ["m", "Mantener"],
    ["g", "Ganar músculo"],
  ]
    .map(
      ([k, t]) =>
        `<button class="option ${Pf.goal === k ? "active" : ""}" onclick="changeProfile('goal','${k}')">${t}</button>`,
    )
    .join(
      "",
    )}</div><p class="notice" style="margin:13px 0 0">Calculamos valores orientativos de calorías, macronutrientes y agua. No sustituyen indicaciones profesionales.</p></section>
 <section class="settings-section"><h2>Fechas de tu reto actual</h2><div class="card"><p class="sub" style="margin:0 0 12px">Puedes corregir la fecha de inicio sin perder las marcas hechas en cada día. Esto <b>no</b> inicia un reto nuevo.</p><label class="field"><span>Inicio del ciclo actual</span><input type="date" value="${startDate()}" onchange="changeStart(this.value)"></label><p class="notice" style="margin:10px 0 0">Termina el ${cap(longDate(cycleEnd()))}. Para reiniciar tu progreso desde el día 1 utiliza la opción siguiente.</p></div></section>
 <section class="settings-section">${challengeControl("profile")}</section>
 <section class="settings-section"><h2>Entrenamientos</h2><div class="card"><div class="settings-row"><div><h3>Descanso entre series</h3><p class="sub" style="margin:0">Segundos</p></div><label class="field"><span class="sr-only">Segundos de descanso</span><input class="setting-number" type="number" inputmode="numeric" min="10" max="180" value="${Settings.rest}" onchange="changeSetting('rest',this.value)"></label></div><div class="settings-row"><div><h3>Duración de cada serie</h3><p class="sub" style="margin:0">Tiempo guía para cada serie</p></div><label class="field"><span class="sr-only">Segundos de trabajo</span><input class="setting-number" type="number" inputmode="numeric" min="15" max="180" value="${Settings.work}" onchange="changeSetting('work',this.value)"></label></div><div class="settings-row"><div><h3>Calentamiento</h3><p class="sub" style="margin:0">Segundos al comenzar</p></div><label class="field"><span class="sr-only">Calentamiento en segundos</span><input class="setting-number" type="number" inputmode="numeric" min="30" max="600" value="${Settings.warm}" onchange="changeSetting('warm',this.value)"></label></div><div class="settings-row"><div><h3>Enfriamiento</h3><p class="sub" style="margin:0">Segundos al terminar</p></div><label class="field"><span class="sr-only">Enfriamiento en segundos</span><input class="setting-number" type="number" inputmode="numeric" min="15" max="300" value="${Settings.cool}" onchange="changeSetting('cool',this.value)"></label></div><div class="settings-row"><div><h3>Indicaciones por voz</h3><p class="sub" style="margin:0">Avisos hablados en español</p></div><button class="switch ${Settings.voice ? "on" : ""}" onclick="toggleSetting('voice')" role="switch" aria-checked="${!!Settings.voice}" aria-label="Activar indicaciones por voz"><i></i></button></div><div class="settings-row"><div><h3>Señales de sonido</h3><p class="sub" style="margin:0">Pitidos y últimos tres segundos</p></div><button class="switch ${Settings.sound ? "on" : ""}" onclick="toggleSetting('sound')" role="switch" aria-checked="${!!Settings.sound}" aria-label="Activar sonido"><i></i></button></div></div><p class="notice" style="margin:9px 4px 0">Puedes cambiar las series, repeticiones y peso de cada ejercicio tocando su tarjeta en Hoy.</p></section>
 <section class="settings-section"><h2>Apariencia</h2><div class="card"><span class="sub">Selecciona el estilo de la interfaz</span><div class="options" style="margin-top:11px">${[
   ["system", "Automático"],
   ["dark", "Oscuro"],
   ["light", "Claro"],
 ]
   .map(
     ([k, t]) =>
       `<button class="option ${target === k ? "active" : ""}" onclick="setTheme('${k}')">${t}</button>`,
   )
   .join("")}</div></div></section>
 <section class="settings-section"><h2>Guardado y respaldo</h2><div class="card"><div class="row" style="margin-bottom:13px;color:var(--accent)">${ic("shield")} <b style="font-size:13px">Tus datos están en este dispositivo</b></div><p class="sub">El progreso se guarda automáticamente en el navegador. No hay sincronización con cuentas ni servidores. Exporta un respaldo si vas a cambiar de iPhone, navegador o dirección web.</p><div class="actions-row"><button class="btn ghost" onclick="exportBackup()">${ic("download")} Exportar respaldo</button><button class="btn ghost" onclick="$('fileImport').click()">${ic("upload")} Importar respaldo</button></div><input id="fileImport" type="file" accept="application/json,.json" onchange="importBackup(this.files?.[0]);this.value=''"/><div class="divider"></div><p class="sub" style="margin:0">${deviceInstalled ? "✓ Estás usando la app desde tu pantalla de inicio." : "Para instalar en iPhone: publica estos archivos en una web HTTPS, abre su dirección en Safari, toca Compartir y selecciona “Agregar a Inicio” y “Abrir como app web”."}</p><p class="notice" style="margin:9px 0 0">El modo sin conexión funciona después de abrir la versión publicada al menos una vez con internet. Evita borrar los datos de Safari si quieres conservar el progreso.</p></div></section><section class="settings-section" style="margin-bottom:10px"><div class="card soft"><div class="between"><div><b style="font-size:14px">Tu camino</b><div class="sub">${s.n} días marcados · ${MEDALS.filter((m) => m[3](s)).length} medallas · ${Archives.length} retos anteriores</div></div><button class="btn tinybtn ghost" onclick="setTab('progress')">Ver progreso ${ic("right")}</button></div></div></section></main>`;
}
function render() {
  themeNow();
  $("app").innerHTML =
    `<div class="app">${tab === "home" ? homePage() : tab === "plan" ? planPage() : tab === "progress" ? progressPage() : profilePage()}</div>${nav()}`;
}
function markDay() {
  if (S.done[current]) {
    delete S.done[current];
    delete S.logs[current];
    notify("Día marcado como pendiente");
  } else {
    S.done[current] = true;
    notify("¡Día completado! ✅");
  }
  save();
  render();
}
function changeWater(delta) {
  const old = cleanNum(S.water[current] || 0, 0, 100, 0);
  S.water[current] = Math.max(0, Math.min(100, old + delta));
  const saved = save();
  render();
  if (
    saved &&
    delta > 0 &&
    S.water[current] * 250 >= nut(info(current)).w &&
    old * 250 < nut(info(current)).w
  )
    notify("💧 ¡Meta de agua alcanzada!");
}
function changeProfile(key, value) {
  const range = { age: [14, 110], w: [30, 300], h: [120, 240] };
  if (range[key]) Pf[key] = cleanNum(value, ...range[key], Pf[key]);
  else if (key === "sex" && ["m", "f"].includes(value)) Pf.sex = value;
  else if (key === "goal" && ["p", "m", "g"].includes(value)) Pf.goal = value;
  else return;
  Pf.set = 1;
  save();
  render();
}
function changeStart(value) {
  if (!validDate(value)) {
    notify("Introduce una fecha válida");
    render();
    return;
  }
  if (value === startDate()) return;
  if (
    activityExists(S) &&
    !confirm(
      "¿Cambiar la fecha del reto ACTUAL?\n\nSe moverán sus fechas, pero tus días completados y el agua registrada permanecerán en el mismo número de día. Para reiniciar desde el día 1, usa «Empezar un nuevo reto».",
    )
  ) {
    render();
    return;
  }
  Pf.startDate = value;
  current = todayIndex();
  if (!save()) {
    current = todayIndex();
    render();
    return;
  }
  render();
  notify("Fecha del reto actualizada. Tu progreso se conservó.");
}

function changeSetting(key, value) {
  const r = {
    rest: [10, 180],
    work: [15, 180],
    warm: [30, 600],
    cool: [15, 300],
  };
  if (!r[key]) return;
  Settings[key] = Math.round(cleanNum(value, ...r[key], Settings[key]));
  save();
  render();
}
function toggleSetting(key) {
  Settings[key] = !Settings[key];
  save();
  render();
}
function setTheme(theme) {
  if (!["system", "light", "dark"].includes(theme)) return;
  Settings.theme = theme;
  save();
  render();
}
function toggleTheme() {
  const dark =
    document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme &&
      window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  setTheme(dark ? "light" : "dark");
}
function miniExercise(id) {
  return `<img alt="" loading="lazy" src="poses/${id}.webp">`;
}

function muscleFigureLarge(ms) {
  const region = (key, path) =>
    `<path class="m ${ms.includes(key) ? "on" : ""}" d="${path}"/>`;
  const half = (
    back,
  ) => `<path fill="#475565" d="M0 19H5L6 25 21 32Q30 35 30 55L34 69 39 94 43 105 39 111 33 102 26 79 19 60 15 79 20 102 17 138Q21 151 14 176L18 183H8L4 142 0 101Z"/>
 ${region("hombros", "M17 32Q31 33 29 49L20 45Z")}
 ${region(back ? "triceps" : "biceps", "M21 47Q30 46 31 67Q23 65 21 47")}
 ${region("antebrazo", "M26 68Q35 64 37 93Q30 89 26 68")}
 ${region("gemelos", "M7 143Q20 135 14 161L11 173Z")}
 ${
   back
     ? region("espalda", "M1 27L18 35 20 54 9 77 1 65Z") +
       region("gluteos", "M1 91Q18 81 19 103Q17 115 1 108Z") +
       region("isquios", "M3 111Q13 115 19 108L15 137 8 138Z")
     : region("pecho", "M1 37Q18 31 20 51Q16 57 1 55Z") +
       region("abdomen", "M1 57H9L7 86 1 91Z") +
       region("oblicuos", "M11 57L19 55 14 83 9 86Z") +
       region("cuadriceps", "M2 101L16 90Q24 112 15 135L8 137Z")
 }`;
  return `<svg viewBox="0 0 220 207" class="muscle-diagram" aria-label="Grupos musculares principales" role="img">${[false, true].map((back, i) => `<g transform="translate(${55 + 110 * i} 0)"><ellipse cy="14" rx="9" ry="12" fill="#667b7c"/>${half(back)}<g transform="scale(-1 1)">${half(back)}</g><text text-anchor="middle" y="202">${back ? "Espalda" : "Frente"}</text></g>`).join("")}</svg>`;
}
function openExercise(id) {
  if (!E[id]) return;
  selectedExercise = id;
  const e = E[id],
    n = info(current),
    idx = n.x.indexOf(id),
    settings = exSetting(id);
  const modal = `<div class="detail-overlay" id="exerciseOverlay" onclick="if(event.target===this)closeExercise()"><div class="detail-sheet" role="dialog" aria-modal="true" aria-labelledby="exTitle"><div class="sheet-grab"></div><div class="between"><span class="eyebrow">GUÍA DE EJERCICIO</span><button class="icon-btn sm" onclick="closeExercise()" aria-label="Cerrar">${ic("close")}</button></div><h2 id="exTitle" class="sheet-title">${esc(e.n)}</h2><div class="pill-row">${e.m.map((k) => `<span class="tag">${M[k]}</span>`).join("")}</div><div class="guide-visuals"><section class="guide-panel guide-panel-motion" aria-label="Cómo hacer el movimiento"><h3 class="guide-panel-title">Cómo hacerlo</h3>${demo3D(e)}</section><section class="guide-panel guide-panel-muscles" aria-label="Músculos trabajados"><h3 class="guide-panel-title">Músculos trabajados</h3>${muscleFigureLarge(e.m)}</section></div><div class="section-head"><h2>Instrucciones</h2><span class="chip">${idx >= 0 ? sessionLabel(id, idx, n) : "Guía"}</span></div><ol class="steps">${e.s.map((s) => `<li>${esc(s)}</li>`).join("")}</ol><div class="exercise-opts"><div class="section-head" style="margin:0 0 12px"><h2>Ajustes de este ejercicio</h2>${ic("edit")}</div>${e.c ? `<p class="sub">Este ejercicio usa tiempo, no repeticiones. La duración se indica en el plan.</p>` : `<div class="fields"><label class="field"><span>Series</span><input type="number" min="1" max="6" value="${settings.sets}" inputmode="numeric" onchange="setExercise('${id}','sets',this.value)"></label><label class="field"><span>Repeticiones</span><input type="number" min="3" max="25" value="${settings.reps}" inputmode="numeric" onchange="setExercise('${id}','reps',this.value)"></label><label class="field full"><span>Peso por mancuerna (kg, opcional)</span><input type="number" min="0" max="200" step=".5" value="${settings.weight}" inputmode="decimal" onchange="setExercise('${id}','weight',this.value)"></label></div><p class="notice" style="margin:11px 0 0">Durante las semanas 3 y 4, el método 3/7 reemplaza temporalmente las series normales de los ejercicios señalados. El peso se registra como referencia personal.</p>`}</div><button class="btn block" onclick="closeExercise()">${ic("check")} Listo</button></div></div>`;
  $("overlay").innerHTML = modal;
  document.body.style.overflow = "hidden";
  $("exerciseOverlay").querySelector(".icon-btn").focus();
}
function closeExercise() {
  selectedExercise = null;
  $("overlay").innerHTML = "";
  if (!Q.active) document.body.style.overflow = "";
  render();
}
function setExercise(id, key, value) {
  if (!E[id] || !["sets", "reps", "weight"].includes(key)) return;
  const r = { sets: [1, 6], reps: [3, 25], weight: [0, 200] },
    previous = exSetting(id);
  Settings.ex[id] = {
    ...previous,
    [key]: cleanNum(value, ...r[key], previous[key]),
  };
  save();
  render();
}
function exportBackup() {
  const data = {
    format: "reto30-backup",
    version: 3,
    exportedAt: new Date().toISOString(),
    st: S,
    pf: Pf,
    settings: Settings,
    archives: Archives,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const link = document.createElement("a"),
    url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `Reto30_respaldo_${isoLocal(new Date())}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
  notify("Respaldo exportado. Guárdalo en Archivos.");
}
async function importBackup(file) {
  if (!file) return;
  try {
    if (file.size > 2e6) throw Error("Archivo demasiado grande");
    const data = JSON.parse(await file.text());
    if (
      !data ||
      data.format !== "reto30-backup" ||
      ![2, 3].includes(data.version) ||
      !data.st ||
      !data.pf ||
      !data.settings
    )
      throw Error("Formato de respaldo no reconocido");
    if (
      !confirm(
        "Esto reemplazará el progreso, el perfil y los ajustes guardados en este dispositivo. ¿Continuar?",
      )
    )
      return;
    const impSt = { done: {}, water: {}, logs: {} };
    for (let i = 0; i < 30; i++) {
      if (data.st.done?.[i]) impSt.done[i] = true;
      const water = Number(data.st.water?.[i]);
      if (Number.isFinite(water) && water > 0)
        impSt.water[i] = Math.min(100, Math.round(water));
      const log = data.st.logs?.[i];
      if (
        log &&
        typeof log === "object" &&
        Number.isFinite(Number(log.minutes))
      )
        impSt.logs[i] = { minutes: cleanNum(log.minutes, 0, 1000, 0) };
    }
    const pf = safeMap(data.pf),
      stg = safeMap(data.settings);
    Archives = data.version >= 3 ? cleanArchives(data.archives) : [];
    S = impSt;
    Pf = {
      ...defaultPf,
      sex: pf.sex === "f" ? "f" : "m",
      age: cleanNum(pf.age, 14, 110, 30),
      w: cleanNum(pf.w, 30, 300, 70),
      h: cleanNum(pf.h, 120, 240, 170),
      goal: ["p", "m", "g"].includes(pf.goal) ? pf.goal : "m",
      set: pf.set ? 1 : 0,
      startDate: validDate(pf.startDate) ? pf.startDate : legacyStartDate,
    };
    Settings = {
      ...defaultSettings,
      rest: cleanNum(stg.rest, 10, 180, 35),
      work: cleanNum(stg.work, 15, 180, 42),
      warm: cleanNum(stg.warm, 30, 600, 120),
      cool: cleanNum(stg.cool, 15, 300, 60),
      voice: !!stg.voice,
      sound: !!stg.sound,
      theme: ["system", "light", "dark"].includes(stg.theme)
        ? stg.theme
        : "dark",
      ex: {},
    };
    for (const id of Object.keys(E)) {
      const c = safeMap(stg.ex?.[id]);
      if (Object.keys(c).length) {
        Settings.ex[id] = {
          sets: cleanNum(c.sets, 1, 6, E[id].sets || 3),
          reps: cleanNum(c.reps, 3, 25, 12),
          weight: cleanNum(c.weight, 0, 200, 0),
        };
      }
    }
    current = todayIndex();
    lastBadges = null;
    if (!save({ badges: false })) {
      current = todayIndex();
      render();
      return;
    }
    trackBadges();
    render();
    notify("Respaldo restaurado correctamente");
  } catch (e) {
    notify("No se pudo importar: " + e.message);
  }
}
function workoutSteps(day) {
  const n = info(day);
  if (!n.x.length) return [];
  const seq = [
    {
      type: "warm",
      name: "Calentamiento",
      desc: "Movilidad de hombros y cadera; sentadillas sin peso y marcha suave.",
      duration: Settings.warm,
    },
  ];
  n.x.forEach((id, j) => {
    const e = E[id],
      c = exSetting(id);
    if (n.f37 > j && !e.c) {
      [3, 4, 5, 6, 7].forEach((reps, k) => {
        seq.push({
          type: "work",
          name: e.n,
          desc: `Método 3/7 · mini-serie ${k + 1}/5 · ${reps} repeticiones`,
          duration: Math.max(15, reps * 4),
          id,
        });
        seq.push({
          type: "rest",
          name: "Recuperación",
          desc:
            k < 4
              ? "Siguiente mini-serie en 10 segundos"
              : "Prepara el próximo ejercicio",
          duration: k < 4 ? 10 : Settings.rest,
        });
      });
    } else {
      const sets = e.sets || c.sets;
      for (let k = 1; k <= sets; k++) {
        const label = e.c
          ? e.l
          : `${c.reps} repeticiones${c.weight ? ` · ${c.weight} kg/mancuerna` : ""}`;
        seq.push({
          type: "work",
          name: e.n,
          desc: `Serie ${k}/${sets} · ${label}${n.tempo && !e.c ? " · baja en 3 s" : ""}`,
          duration:
            e.w ||
            (e.c
              ? 40
              : Math.max(
                  Settings.work,
                  Math.ceil(c.reps * (n.tempo ? 4 : 2.5)),
                )),
          id,
        });
        seq.push({
          type: "rest",
          name: "Recuperación",
          desc: "Respira y prepárate para seguir",
          duration: Settings.rest,
        });
      }
    }
  });
  while (seq.length && seq.at(-1).type === "rest") seq.pop();
  seq.push({
    type: "warm",
    name: "Enfriamiento",
    desc: "Estira suavemente los grupos musculares que trabajaste.",
    duration: Settings.cool,
  });
  seq.forEach((v, i) => {
    if (v.type === "rest") {
      const nx = seq[i + 1];
      if (nx) v.desc = `Sigue: ${nx.name}${nx.desc ? " · " + nx.desc : ""}`;
    }
  });
  return seq;
}
function estimatedMinutes(day) {
  return Math.max(
    1,
    Math.round(workoutSteps(day).reduce((a, b) => a + b.duration, 0) / 60),
  );
}
async function startWorkout() {
  if (Q.active) return;
  const steps = workoutSteps(current);
  if (!steps.length) return;
  Q = {
    steps,
    idx: 0,
    remaining: steps[0].duration * 1000,
    end: 0,
    run: false,
    active: true,
    startedAt: Date.now(),
    lastBeep: 0,
    finished: false,
    day: current,
    activeMs: 0,
    lastTick: Date.now(),
  };
  try {
    const A = window.AudioContext || window.webkitAudioContext;
    if (A) {
      audio = audio || new A();
      if (audio.state === "suspended") audio.resume();
    }
  } catch (e) {}
  requestScreen();
  document.body.style.overflow = "hidden";
  goStep(0);
}
async function requestScreen() {
  try {
    if (!wake || wake.released) {
      const lock = await navigator.wakeLock?.request("screen");
      if (!Q.active || Q.finished) lock?.release();
      else wake = lock;
    }
  } catch {}
}

function beep(freq = 700, dur = 0.14) {
  if (!Settings.sound || !audio) return;
  try {
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.13, audio.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur + 0.02);
  } catch (e) {}
}
function speak(text) {
  if (!Settings.voice || !("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "es-CL";
    u.rate = 1;
    u.volume = 0.85;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function vibrate() {
  try {
    navigator.vibrate?.(55);
  } catch (e) {}
}
function goStep(index) {
  if (!Q.active || Q.finished) return;
  if (index >= Q.steps.length) {
    finishWorkout();
    return;
  }
  Q.idx = Math.max(0, index);
  const s = Q.steps[Q.idx];
  Q.remaining = s.duration * 1000;
  Q.end = Date.now() + Q.remaining;
  Q.lastTick = Date.now();
  Q.run = true;
  Q.lastBeep = 0;
  checkpoint();
  beep(s.type === "work" ? 850 : 560, 0.18);
  vibrate();
  speak(s.type === "rest" ? "Descanso. " + s.desc : s.name + ". " + s.desc);
  drawPlayer();
}
function togglePlayerPause() {
  if (!Q.active || Q.finished) return;
  if (Q.run) {
    Q.remaining = Math.max(0, Q.end - Date.now());
    Q.run = false;
    try {
      speechSynthesis.cancel();
    } catch (e) {}
  } else {
    requestScreen();
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (A) {
        audio ??= new A();
        audio.resume();
      }
    } catch {}
    Q.end = Date.now() + Q.remaining;
    Q.run = true;
    Q.lastTick = Date.now();
  }
  checkpoint();
  drawPlayer();
}
function togglePlayerVoice() {
  Settings.voice = !Settings.voice;
  save();
  drawPlayer();
  notify(Settings.voice ? "Voz activada" : "Voz desactivada");
}
function drawPlayer() {
  const s = Q.steps[Q.idx],
    p = $("overlay");
  if (!s || !Q.active) return;
  const label =
    s.type === "work"
      ? "TIEMPO DE TRABAJO"
      : s.type === "rest"
        ? "RECUPERACIÓN"
        : "PREPARACIÓN";
  const c = 2 * Math.PI * 45;
  p.innerHTML = `<div class="player ${s.type} ${Q.run ? "" : "paused"}" role="dialog" aria-modal="true" aria-label="Temporizador de entrenamiento"><div class="player-top"><button class="icon-btn" onclick="exitWorkout()" aria-label="Salir del entrenamiento">${ic("close")}</button><span>PASO ${Q.idx + 1} DE ${Q.steps.length}</span><button class="icon-btn" onclick="togglePlayerVoice()" aria-label="${Settings.voice ? "Desactivar" : "Activar"} voz">${ic(Settings.voice ? "volume" : "mute")}</button></div><div class="player-phase">${label}</div><div class="timer-circle"><svg viewBox="0 0 110 110" aria-hidden="true"><circle class="bg" cx="55" cy="55" r="45"/><circle id="timerRing" class="fg" cx="55" cy="55" r="45" stroke-dasharray="${c}" stroke-dashoffset="0"/></svg><div class="timer-inner"><strong id="timerText" aria-live="off">${formatTimer(Q.remaining)}</strong><span>${Q.run ? "EN CURSO" : "EN PAUSA"}</span></div></div><div class="player-name">${esc(s.name)}</div><p class="player-instruction">${esc(s.desc)}</p>${s.id ? `<div class="player-illustration">${demo3D(E[s.id])}</div>` : ""}<div class="player-controls"><button class="player-control" onclick="goStep(Q.idx-1)" aria-label="Paso anterior">${ic("prev")}</button><button class="player-control main" onclick="togglePlayerPause()" aria-label="${Q.run ? "Pausar" : "Reanudar"}">${ic(Q.run ? "pause" : "play")}</button><button class="player-control" onclick="advanceManually()" aria-label="Siguiente paso">${ic("skip")}</button></div><p class="player-footer">${s.type === "work" ? "Si terminas antes, puedes avanzar al siguiente paso." : "Puedes pausar o ajustar el ritmo con los controles."}</p></div>`;
  updatePlayerClock();
}
function formatTimer(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}
function updatePlayerClock() {
  if (!Q.active || Q.finished) return;
  const t = $("timerText"),
    r = $("timerRing");
  if (t) t.textContent = formatTimer(Q.remaining);
  const s = Q.steps[Q.idx],
    circ = 2 * Math.PI * 45;
  if (r && s)
    r.style.strokeDashoffset = String(
      circ * (1 - Q.remaining / (s.duration * 1000)),
    );
}

function advanceManually() {
  if (
    Q.idx === Q.steps.length - 1 &&
    !confirm("¿Terminaste el entrenamiento? Confirma para registrar el día.")
  )
    return;
  goStep(Q.idx + 1);
}
function finishWorkout() {
  if (Q.finished) return;
  Q.run = false;
  Q.finished = true;
  S.done[Q.day] = true;
  S.logs[Q.day] = {
    minutes:
      (S.logs[Q.day]?.minutes || 0) +
      Math.max(1, Math.round(Q.activeMs / 60000)),
  };
  if (!save()) {
    Q.finished = false;
    $("overlay").innerHTML =
      `<div class="player end" role="dialog"><h2>No se guardó la sesión</h2><p>Libera espacio y vuelve a intentarlo.</p><button class="btn" onclick="finishWorkout()">Reintentar</button><button class="btn" onclick="exitWorkout()">Salir</button></div>`;
    return;
  }
  beep(990, 0.3);
  speak("¡Rutina completada! Gran trabajo.");
  try {
    wake?.release();
  } catch (e) {}

  $("overlay").innerHTML =
    `<div class="player end" role="dialog" aria-modal="true" aria-label="Entrenamiento completado"><div class="end-icon">🏆</div><div class="end-header">¡Lo lograste!</div><p class="end-text">Día ${Q.day + 1} completado. Un paso más hacia tu objetivo. Ahora toca recuperarse.</p><div class="chip primary" style="margin-bottom:20px">${ic("check")} Sesión guardada</div><button class="btn" style="width:min(100%,330px)" onclick="closeWorkout()">Ver mi progreso ${ic("right")}</button></div>`;
  render();
}
function exitWorkout() {
  if (
    Q.active &&
    !Q.finished &&
    !confirm("¿Salir de la rutina? El día no se marcará como completado.")
  )
    return;
  closeWorkout();
}
function closeWorkout() {
  Q.run = false;
  Q.active = false;
  if (!Q.finished) checkpoint();
  try {
    speechSynthesis.cancel();
  } catch (e) {}
  try {
    wake?.release();
  } catch (e) {}
  $("overlay").innerHTML = "";
  document.body.style.overflow = "";
  setTab(Q.finished ? "progress" : "home");
}
setInterval(() => {
  if (!Q.active || Q.finished || !Q.run) return;
  const now = Date.now();
  Q.activeMs += Math.max(0, Math.min(now - Q.lastTick, 1000));
  Q.lastTick = now;
  Q.remaining = Math.max(0, Q.end - now);
  if (now - lastCheckpoint >= 5000 && !storageError) checkpoint();
  const sec = Math.ceil(Q.remaining / 1000);
  if (sec > 0 && sec <= 3 && sec !== Q.lastBeep) {
    Q.lastBeep = sec;
    beep(620, 0.12);
  }
  if (Q.remaining <= 0) goStep(Q.idx + 1);
  else updatePlayerClock();
}, 180);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && Q.active && Q.run) {
    Q.remaining = Math.max(0, Q.end - Date.now());
    Q.run = false;
    try {
      speechSynthesis.cancel();
    } catch {}
    checkpoint();
    drawPlayer();
  }
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if ($("exerciseOverlay")) closeExercise();
    else if (Q.active) exitWorkout();
  }
});
if (
  "serviceWorker" in navigator &&
  (location.protocol === "https:" || location.hostname === "localhost")
)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
current = todayIndex();
themeNow();
lastBadges = MEDALS.filter((x) => x[3](stats())).map((x) => x[1]);
render();
restoreSession();
