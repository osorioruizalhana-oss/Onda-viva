(() => {
"use strict";
const STORAGE_KEY = "ondaviva_bitacora_studio_v2";
const MAX_LEGAL_DAILY_HOURS = 12; 
let state = { presenters: [], programs: [], relevos: [], novedades: [] };
let schedUI = { viewMode: "semana", shiftFilter: "todos", refDate: toISODate(new Date()) };

function toISODate(d) {
return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function parseDate(iso) {
const [y, m, d] = iso.split("-").map(Number);
return new Date(y, m - 1, d);
}
function addDays(iso, days) {
const d = parseDate(iso);
d.setDate(d.getDate() + days);
return toISODate(d);
}
function fmtDate(iso) {
return iso ? parseDate(iso).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" }) : "";
}
function fmtDateNum(iso) {
if (!iso) return "";
const [y, m, d] = iso.split("-");
return `${d}/${m}/${y}`;
}
function fmtDayShort(iso) {
if (!iso) return "";
const names = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
return names[weekdayNum(iso)];
}
function toMins(hhmm) {
if (!hhmm || !hhmm.includes(":")) return 0;
const [h, m] = hhmm.split(":").map(Number);
if (h === 23 && m === 59) return 1440;
return h * 60 + m;
}
function fmt12(hhmm) {
if (!hhmm) return "";
const [h, m] = hhmm.split(":").map(Number);
return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "p. m." : "a. m."}`;
}
function durHours(ini, fin) {
const diff = toMins(fin) - toMins(ini);
return diff > 0 ? diff / 60 : 0;
}
function weekStart(iso) {
const d = parseDate(iso);
const day = d.getDay();
d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
return toISODate(d);
}
function weekdayNum(iso) { return parseDate(iso).getDay(); }
function shiftOf(ini) { const m = toMins(ini); return m >= 360 && m < 1080 ? "Diurno" : "Nocturno"; }
function uid(p) { return `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`; }
function esc(s) {
return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function initials(name) {
const p = String(name || "?").trim().split(/\s+/);
return ((p[0]?.[0] || "") + (p[1]?.[0] || "")).toUpperCase();
}
function toast(msg) {
const wrap = document.getElementById("toast-wrap");
const el = document.createElement("div");
el.className = "toast";
el.textContent = msg;
wrap.appendChild(el);
setTimeout(() => el.remove(), 3400);
}

function updateStudioClock() {
const now = new Date();
const mins = now.getHours() * 60 + now.getMinutes();
const turno = mins >= 360 && mins < 1080 ? "Turno Diurno (6am–6pm)" : "Turno Nocturno (6pm–6am)";
const dateStr = now.toLocaleDateString("es-CO", { weekday: "short", day: "numeric", month: "short" });
const timeStr = now.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
document.getElementById("live-studio-clock").textContent = `${dateStr} · ${timeStr} · ${turno}`;
}

function buildDemo() {
const names = [
"Laura Gómez", "Andrés Pinto", "Camila Restrepo", "Sebastián Morales",
"Valentina Rojas", "Mateo Ospina", "Sofía Castaño", "Daniel Herrera",
"Mariana Vargas", "Nicolás Mendoza", "Isabella Duarte", "Alejandro Ruiz",
"Lucía Fernández", "Tomás Navarro", "Paula Jiménez", "Julián Castro",
"Gabriela Silva", "Samuel Medina", "Antonia León", "David Cárdenas",
"Valeria Peña", "Felipe Torres", "Natalia Romero", "Esteban Ramírez",
"Sara Córdoba", "Juan Pablo Vega", "Manuela Ortiz", "Cristian Salazar",
"Elena Serrano", "Martín Acosta", "Diana Molina", "Kevin Paredes",
"Catalina Quintero", "Óscar Benítez"
];
const presenters = names.map((nombre, i) => ({
id: `p_${i + 1}`,
nombre,
telefono: `31${i % 9} ${String(210 + i * 17).padStart(3, "0")} ${String(4100 + i * 37).padStart(4, "0")}`,
documento: `CC 10${String(145000 + i * 3217)}`,
jornada: i < 18 ? "Diurno" : i < 30 ? "Nocturno" : "Mixto",
estado: "Activo"
}));
const d = [1, 2, 3, 4, 5, 6, 0];
const programs = [
{ id: "pr_1", nombre: "Madrugada Viva", inicio: "00:00", fin: "03:00", titularId: "p_19", dias: d },
{ id: "pr_2", nombre: "Alborada Musical", inicio: "03:00", fin: "06:00", titularId: "p_20", dias: d },
{ id: "pr_3", nombre: "Despierta Onda", inicio: "06:00", fin: "08:00", titularId: "p_1", dias: d },
{ id: "pr_4", nombre: "Mañanas de Estudio", inicio: "08:00", fin: "10:00", titularId: "p_3", dias: d },
{ id: "pr_5", nombre: "Pulso Juvenil", inicio: "10:00", fin: "12:00", titularId: "p_5", dias: d },
{ id: "pr_6", nombre: "Meridiano Informativo", inicio: "12:00", fin: "14:00", titularId: "p_7", dias: d },
{ id: "pr_7", nombre: "Conexión Tarde", inicio: "14:00", fin: "16:00", titularId: "p_9", dias: d },
{ id: "pr_8", nombre: "Ritmo y Ciudad", inicio: "16:00", fin: "18:00", titularId: "p_11", dias: d },
{ id: "pr_9", nombre: "Atardecer Urbano", inicio: "18:00", fin: "20:00", titularId: "p_21", dias: d },
{ id: "pr_10", nombre: "Noche de Cabina", inicio: "20:00", fin: "22:00", titularId: "p_23", dias: d },
{ id: "pr_11", nombre: "Frecuencia Nocturna", inicio: "22:00", fin: "23:59", titularId: "p_25", dias: d }
];
const today = toISODate(new Date());
const tomorrow = addDays(today, 1);
const yest = addDays(today, -1);
const d2 = addDays(today, -2);
const d3 = addDays(today, -3);
const relevos = [
{ id: "r_1", fecha: tomorrow, programaId: "pr_3", inicio: "06:00", fin: "08:00", titularId: "p_1", relevoId: "", motivo: "Permiso", estado: "Pendiente", observaciones: "Permiso autorizado para mañana" },
{ id: "r_2", fecha: today, programaId: "pr_6", inicio: "12:00", fin: "14:00", titularId: "p_7", relevoId: "", motivo: "Cita médica", estado: "Pendiente", observaciones: "Avisó a las 6:30 a. m." },
{ id: "r_3", fecha: today, programaId: "pr_9", inicio: "18:00", fin: "20:00", titularId: "p_21", relevoId: "p_2", motivo: "Enfermedad", estado: "Cubierto", observaciones: "Confirmado por Andrés Pinto" },
{ id: "r_4", fecha: yest, programaId: "pr_4", inicio: "08:00", fin: "10:00", titularId: "p_3", relevoId: "p_2", motivo: "Excusado", estado: "Cubierto", observaciones: "Excusa estudiantil" },
{ id: "r_5", fecha: d2, programaId: "pr_10", inicio: "20:00", fin: "22:00", titularId: "p_23", relevoId: "p_4", motivo: "Vacaciones", estado: "Cubierto", observaciones: "Turno cubierto sin novedad" },
{ id: "r_6", fecha: d3, programaId: "pr_2", inicio: "03:00", fin: "06:00", titularId: "p_20", relevoId: "", motivo: "Calamidad", estado: "Sin cubrir", observaciones: "No hubo relevo de madrugada" }
];
const novedades = [
{ id: "n_1", presentadorId: "p_23", tipo: "Vacaciones", fechaInicio: d2, fechaFin: addDays(today, 3), jornada: "Nocturno", detalle: "Vacaciones aprobadas" },
{ id: "n_2", presentadorId: "p_1", tipo: "Permiso", fechaInicio: tomorrow, fechaFin: tomorrow, jornada: "Diurno", detalle: "Permiso personal" },
{ id: "n_3", presentadorId: "p_3", tipo: "Excusado", fechaInicio: yest, fechaFin: yest, jornada: "Diurno", detalle: "Excusa institucional" }
];
return { presenters, programs, relevos, novedades };
}

function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function load() {
const raw = localStorage.getItem(STORAGE_KEY);
if (!raw) { state = buildDemo(); save(); return; }
try {
const p = JSON.parse(raw);
state = { presenters: p.presenters || [], programs: p.programs || [], relevos: p.relevos || [], novedades: p.novedades || [] };
} catch { state = buildDemo(); save(); }
}

const pObj = (id) => state.presenters.find((p) => p.id === id) || null;
const pName = (id) => (id ? (pObj(id)?.nombre || "Eliminado") : "Sin asignar");
const prObj = (id) => state.programs.find((p) => p.id === id) || null;
const prName = (id) => prObj(id)?.nombre || "Programa eliminado";
const overlap = (a1, a2, b1, b2) => toMins(a1) < toMins(b2) && toMins(b1) < toMins(a2);
function activeNovedad(presId, iso, shift = null) {
return state.novedades.find((n) =>
n.presentadorId === presId && iso >= n.fechaInicio && iso <= n.fechaFin &&
(!shift || n.jornada === "Completa" || n.jornada === shift)
) || null;
}
function getWorkBlocksForDate(presId, iso, excludeRelId = null, excludeProgId = null) {
const blocks = [];
const wd = weekdayNum(iso);
state.programs.forEach((pr) => {
if (excludeProgId && pr.id === excludeProgId) return;
const dias = Array.isArray(pr.dias) ? pr.dias : [];
if (pr.titularId !== presId || !dias.includes(wd)) return;
const hasRelevoThatSlot = state.relevos.some((r) => r.id !== excludeRelId && r.fecha === iso && r.programaId === pr.id);
const hasNov = Boolean(activeNovedad(presId, iso, shiftOf(pr.inicio)));
if (!hasRelevoThatSlot && !hasNov) {
blocks.push({ start: toMins(pr.inicio), end: toMins(pr.fin) });
}
});
state.relevos.forEach((r) => {
if (excludeRelId && r.id === excludeRelId) return;
if (r.relevoId === presId && r.estado !== "Sin cubrir" && r.fecha === iso) {
blocks.push({ start: toMins(r.inicio), end: toMins(r.fin) });
}
});
return blocks;
}
function checkLegal12h(presId, iso, extraStartHHMM = null, extraEndHHMM = null, excludeRelId = null, excludeProgId = null) {
const dayBefore = addDays(iso, -1);
const dayAfter = addDays(iso, 1);
const prevBlocks = getWorkBlocksForDate(presId, dayBefore, excludeRelId, excludeProgId).map((b) => ({ s: b.start - 1440, e: b.end - 1440 }));
const currBlocks = getWorkBlocksForDate(presId, iso, excludeRelId, excludeProgId).map((b) => ({ s: b.start, e: b.end }));
const nextBlocks = getWorkBlocksForDate(presId, dayAfter, excludeRelId, excludeProgId).map((b) => ({ s: b.start + 1440, e: b.end + 1440 }));
if (extraStartHHMM && extraEndHHMM) {
currBlocks.push({ s: toMins(extraStartHHMM), e: toMins(extraEndHHMM) });
}
const dailyHours = currBlocks.reduce((acc, b) => acc + Math.max(0, b.e - b.s), 0) / 60;
const all = [...prevBlocks, ...currBlocks, ...nextBlocks].sort((a, b) => a.s - b.s);
let maxContinuousMins = 0;
if (all.length > 0) {
let curStart = all[0].s;
let curEnd = all[0].e;
maxContinuousMins = curEnd - curStart;
for (let i = 1; i < all.length; i++) {
const b = all[i];
if (b.s <= curEnd + 30) {
curEnd = Math.max(curEnd, b.e);
maxContinuousMins = Math.max(maxContinuousMins, curEnd - curStart);
} else {
curStart = b.s;
curEnd = b.e;
maxContinuousMins = Math.max(maxContinuousMins, curEnd - curStart);
}
}
}
const continuousHours = maxContinuousMins / 60;
const maxHours = Math.max(dailyHours, continuousHours);
return {
ok: dailyHours <= MAX_LEGAL_DAILY_HOURS && continuousHours <= MAX_LEGAL_DAILY_HOURS,
dailyHours,
continuousHours,
maxHours
};
}
function detectOverloadsForDates(datesArr) {
const map = {};
datesArr.forEach((iso) => {
state.presenters.forEach((p) => {
const chk = checkLegal12h(p.id, iso);
if (chk.dailyHours > 0 || !chk.ok) {
if (!map[p.id] || chk.maxHours > map[p.id].maxHours) {
map[p.id] = { presenter: p, date: iso, ...chk };
}
}
});
});
return Object.values(map).sort((a, b) => b.maxHours - a.maxHours);
}
function countWeek(presId, iso, excl = null) {
if (!presId || !iso) return 0;
const wk = weekStart(iso);
return state.relevos.filter((r) => r.id !== excl && r.relevoId === presId && r.estado !== "Sin cubrir" && weekStart(r.fecha) === wk).length;
}
function detectClashes() {
const list = state.relevos.filter((r) => r.relevoId && r.estado !== "Sin cubrir");
const out = [];
for (let i = 0; i < list.length; i++) {
for (let j = i + 1; j < list.length; j++) {
const a = list[i], b = list[j];
if (a.relevoId === b.relevoId && a.fecha === b.fecha && overlap(a.inicio, a.fin, b.inicio, b.fin)) {
out.push({ presenterId: a.relevoId, fecha: a.fecha, a, b });
}
}
}
return out;
}
function statsByPresenter() {
const currWk = weekStart(toISODate(new Date()));
const map = {};
state.presenters.forEach((p) => { map[p.id] = { ...p, semana: 0, hechos: 0, relevado: 0, horas: 0, equidad: 0 }; });
state.relevos.forEach((r) => {
if (r.titularId && map[r.titularId]) map[r.titularId].relevado++;
if (r.relevoId && map[r.relevoId] && r.estado !== "Sin cubrir") {
if (weekStart(r.fecha) === currWk) map[r.relevoId].semana++;
if (r.estado === "Cubierto") {
map[r.relevoId].hechos++;
map[r.relevoId].horas += durHours(r.inicio, r.fin);
}
}
});
Object.values(map).forEach((s) => { s.equidad = s.hechos - s.relevado; });
return map;
}
function suggestCandidates(fecha, inicio, fin, titularId, excl = null) {
const stMap = statsByPresenter();
const sh = shiftOf(inicio);
const wd = weekdayNum(fecha);
return state.presenters
.filter((p) => p.estado === "Activo" && p.id !== titularId)
.map((p) => {
const wk = countWeek(p.id, fecha, excl);
const nov = Boolean(activeNovedad(p.id, fecha, sh));
const clashRel = state.relevos.some((r) => r.id !== excl && r.relevoId === p.id && r.estado !== "Sin cubrir" && r.fecha === fecha && overlap(inicio, fin, r.inicio, r.fin));
const clashProg = state.programs.some((pr) => pr.titularId === p.id && Array.isArray(pr.dias) && pr.dias.includes(wd) && overlap(inicio, fin, pr.inicio, pr.fin));
const legal = checkLegal12h(p.id, fecha, inicio, fin, excl);
const st = stMap[p.id];
return {
presenter: p,
wk,
dailyHrsAfter: legal.dailyHours,
horas: st ? st.horas : 0,
equidad: st ? st.equidad : 0,
ok: wk < 3 && !nov && !clashRel && !clashProg && legal.ok
};
})
.filter((c) => c.ok)
.sort((a, b) => a.wk - b.wk || a.dailyHrsAfter - b.dailyHrsAfter || a.equidad - b.equidad || a.horas - b.horas);
}
function updateLiveRelevoHint() {
const hint = document.getElementById("relevo-live-hint");
const relId = document.getElementById("relevo-asignado").value;
const fecha = document.getElementById("relevo-fecha").value;
const inicio = document.getElementById("relevo-inicio").value;
const fin = document.getElementById("relevo-fin").value;
const titularId = document.getElementById("relevo-titular").value;
const editId = document.getElementById("relevo-edit-id").value || null;
if (!relId || !fecha) { hint.textContent = ""; hint.className = "live-hint"; return; }
if (relId === titularId) {
hint.textContent = "No puede ser la misma persona que el titular.";
hint.className = "live-hint warn"; return;
}
const wk = countWeek(relId, fecha, editId);
if (wk >= 3) {
hint.textContent = `Tope alcanzado: ${wk}/3 relevos en esa semana.`;
hint.className = "live-hint warn"; return;
}
if (inicio && fin && state.relevos.some((r) => r.id !== editId && r.relevoId === relId && r.estado !== "Sin cubrir" && r.fecha === fecha && overlap(inicio, fin, r.inicio, r.fin))) {
hint.textContent = "Advertencia: choque de horario con otro relevo ese día.";
hint.className = "live-hint warn"; return;
}
const nov = inicio ? activeNovedad(relId, fecha, shiftOf(inicio)) : null;
if (nov) {
hint.textContent = `Advertencia: tiene novedad (${nov.tipo}) en esa fecha.`;
hint.className = "live-hint warn"; return;
}
if (inicio && fin && toMins(fin) > toMins(inicio)) {
const legal = checkLegal12h(relId, fecha, inicio, fin, editId);
if (!legal.ok) {
hint.textContent = `Bloqueado (Ley Colombia): sumaría ${legal.maxHours.toFixed(1)}h (máx. 12h seguidas).`;
hint.className = "live-hint warn"; return;
}
hint.textContent = `Disponible · ${wk}/3 relevos sem · ${legal.dailyHours.toFixed(1)}h/12h ese día`;
hint.className = "live-hint ok"; return;
}
hint.textContent = `Disponible · ${wk}/3 relevos esa semana`;
hint.className = "live-hint ok";
}

const openM = (id) => document.getElementById(id).classList.remove("hidden");
const closeM = (id) => document.getElementById(id).classList.add("hidden");
function askConfirm(title, html, btns) {
document.getElementById("confirm-title").textContent = title;
document.getElementById("confirm-body").innerHTML = html;
const foot = document.getElementById("confirm-foot");
foot.innerHTML = "";
btns.forEach((b) => {
const el = document.createElement("button");
el.type = "button";
el.className = b.cls || "btn btn-secondary";
el.textContent = b.label;
el.addEventListener("click", () => { closeM("confirm-modal"); if (b.fn) b.fn(); });
foot.appendChild(el);
});
openM("confirm-modal");
}
function openSuggest(relId) {
const r = state.relevos.find((x) => x.id === relId);
if (!r) return;
const cands = suggestCandidates(r.fecha, r.inicio, r.fin, r.titularId, r.id);
const body = document.getElementById("suggest-modal-body");
let html = `<p><strong>${esc(prName(r.programaId))}</strong> · ${fmtDate(r.fecha)} (${fmt12(r.inicio)}–${fmt12(r.fin)})</p>
<p class="muted" style="margin-bottom:12px;">Titular ausente: ${esc(pName(r.titularId))}</p>`;
if (!cands.length) {
html += `<p class="feedback error">No hay presentadores disponibles sin choques, por debajo de 3 relevos/semana o dentro del límite legal de 12 horas.</p>`;
} else {
cands.slice(0, 5).forEach((c) => {
html += `<div class="suggest-row">
<div><strong>${esc(c.presenter.nombre)}</strong>${c.presenter.telefono ? ` · <small>${esc(c.presenter.telefono)}</small>` : ""}<br><small class="muted">Semana: ${c.wk}/3 · Jornada ese día: ${c.dailyHrsAfter.toFixed(1)}h/12h · Saldo: ${c.equidad}</small></div>
<button type="button" class="btn btn-primary btn-sm pick-cand" data-rel="${r.id}" data-pres="${c.presenter.id}">Asignar</button>
</div>`;
});
}
body.innerHTML = html;
body.querySelectorAll(".pick-cand").forEach((b) => b.addEventListener("click", () => {
const target = state.relevos.find((x) => x.id === b.dataset.rel);
if (target) {
target.relevoId = b.dataset.pres;
target.estado = "Cubierto";
save(); closeM("suggest-modal"); renderAll(); toast(`Cubierto por ${pName(b.dataset.pres)}`);
}
}));
openM("suggest-modal");
}

function fillSelects() {
const act = state.presenters.filter((p) => p.estado === "Activo");
const keep = (id, first, opts) => {
const el = document.getElementById(id);
const v = el.value;
el.innerHTML = first + opts;
if (v) el.value = v;
};
const progOpts = state.programs.map((p) => `<option value="${p.id}">${esc(p.nombre)} (${fmt12(p.inicio)}–${fmt12(p.fin)})</option>`).join("");
const actOpts = act.map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join("");
const allOpts = state.presenters.map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join("");
keep("relevo-programa", `<option value="">-- Selecciona programa --</option>`, progOpts);
keep("filter-programa", `<option value="">Todos</option>`, state.programs.map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join(""));
keep("relevo-titular", `<option value="">-- Titular --</option>`, actOpts);
keep("relevo-asignado", `<option value="">-- Sin asignar aún --</option>`, actOpts);
keep("filter-presentador", `<option value="">Todos</option>`, allOpts);
keep("novedad-presentador", `<option value="">-- Selecciona --</option>`, actOpts);
keep("prog-titular", `<option value="">-- Selecciona --</option>`, actOpts);
}
function renderAlerts() {
const zone = document.getElementById("alerts-zone");
const today = toISODate(new Date()), tom = addDays(today, 1);
const urgent = state.relevos.filter((r) => r.estado === "Pendiente" && (r.fecha === today || r.fecha === tom));
const clashes = detectClashes();
const overloads = detectOverloadsForDates([today, tom]).filter((x) => !x.ok);
let html = "";
if (urgent.length) {
html += `<div class="alert-box urgent">
<div><strong>Pendientes de Hoy y Mañana (${urgent.length}):</strong>
${urgent.map((r) => `<span class="pill st-Pendiente">${r.fecha === today ? "HOY" : "MAÑANA"} · ${esc(prName(r.programaId))}</span>`).join(" ")}
</div>
<button type="button" class="btn btn-primary btn-sm" id="btn-solve-urgent" style="background:#0c0e12;color:#fff;">Asignar sugerido</button>
</div>`;
}
if (clashes.length) {
html += `<div class="alert-box clash">
<div><strong>Choques de Horario (${clashes.length}):</strong>
${clashes.map((c) => `${esc(pName(c.presenterId))} el ${fmtDate(c.fecha)} (${esc(prName(c.a.programaId))} vs ${esc(prName(c.b.programaId))})`).join(" · ")}
</div>
</div>`;
}
if (overloads.length) {
html += `<div class="alert-box clash">
<div><strong>Alerta Ley Laboral (Más de 12h seguidas):</strong>
${overloads.map((o) => `${esc(o.presenter.nombre)} el ${fmtDate(o.date)} (${o.maxHours.toFixed(1)}h)`).join(" · ")}
</div>
</div>`;
}
zone.innerHTML = html;
document.getElementById("btn-solve-urgent")?.addEventListener("click", () => openSuggest(urgent[0].id));
}

function filteredRelevos() {
const q = document.getElementById("filter-search").value.trim().toLowerCase();
const pres = document.getElementById("filter-presentador").value;
const prog = document.getElementById("filter-programa").value;
const est = document.getElementById("filter-estado").value;
const d1 = document.getElementById("filter-desde").value;
const d2 = document.getElementById("filter-hasta").value;
return state.relevos
.filter((r) => {
if (pres && r.titularId !== pres && r.relevoId !== pres) return false;
if (prog && r.programaId !== prog) return false;
if (est && r.estado !== est) return false;
if (d1 && r.fecha < d1) return false;
if (d2 && r.fecha > d2) return false;
if (q && ![prName(r.programaId), pName(r.titularId), pName(r.relevoId), r.motivo, r.observaciones].join(" ").toLowerCase().includes(q)) return false;
return true;
})
.sort((a, b) => (a.fecha !== b.fecha ? b.fecha.localeCompare(a.fecha) : b.inicio.localeCompare(a.inicio)));
}
function renderBitacora() {
const tot = state.relevos.length;
const cub = state.relevos.filter((r) => r.estado === "Cubierto").length;
const pen = state.relevos.filter((r) => r.estado === "Pendiente").length;
const sin = state.relevos.filter((r) => r.estado === "Sin cubrir").length;
document.getElementById("bitacora-kpis").innerHTML = `
<div class="kpi-card dark"><div class="kpi-label">Total Relevos</div><div class="kpi-num">${tot}</div></div>
<div class="kpi-card"><div class="kpi-label">Cubiertos</div><div class="kpi-num">${cub}</div></div>
<div class="kpi-card"><div class="kpi-label">Pendientes</div><div class="kpi-num">${pen}</div></div>
<div class="kpi-card"><div class="kpi-label">Sin Cubrir</div><div class="kpi-num">${sin}</div></div>
`;
const list = filteredRelevos();
document.getElementById("relevos-count-label").textContent = list.length;
const tb = document.getElementById("relevos-tbody");
if (!list.length) { tb.innerHTML = `<tr><td colspan="8" class="muted">No hay registros para mostrar.</td></tr>`; return; }
tb.innerHTML = list.map((r) => `
<tr>
<td><strong>${fmtDayShort(r.fecha)} · ${fmtDate(r.fecha)}</strong><br><span class="muted">${fmt12(r.inicio)} – ${fmt12(r.fin)}</span></td>
<td><strong>${esc(prName(r.programaId))}</strong></td>
<td><div class="person-cell"><span class="avatar">${initials(pName(r.titularId))}</span><span>${esc(pName(r.titularId))}</span></div></td>
<td>${r.relevoId ? `<div class="person-cell"><span class="avatar gray">${initials(pName(r.relevoId))}</span><span>${esc(pName(r.relevoId))}</span></div>` : `<span class="muted">Sin asignar</span>`}</td>
<td><span class="pill st-${esc(r.motivo).replace(/\s+/g, "-")}">${esc(r.motivo)}</span></td>
<td><span class="pill st-${r.estado.replace(/\s+/g, "-")}">${esc(r.estado)}</span></td>
<td>${esc(r.observaciones || "—")}</td>
<td class="no-print"><div class="actions-row">
<button type="button" class="btn btn-secondary btn-sm r-sug" data-id="${r.id}">Sugerir</button>
<button type="button" class="btn btn-secondary btn-sm r-edit" data-id="${r.id}">Editar</button>
<button type="button" class="btn btn-ghost btn-sm r-del" data-id="${r.id}">Borrar</button>
</div></td>
</tr>
`).join("");
tb.querySelectorAll(".r-sug").forEach((b) => b.addEventListener("click", () => openSuggest(b.dataset.id)));
tb.querySelectorAll(".r-edit").forEach((b) => b.addEventListener("click", () => {
const r = state.relevos.find((x) => x.id === b.dataset.id);
if (!r) return;
document.getElementById("relevo-edit-id").value = r.id;
document.getElementById("relevo-fecha").value = r.fecha;
document.getElementById("relevo-programa").value = r.programaId;
document.getElementById("relevo-inicio").value = r.inicio;
document.getElementById("relevo-fin").value = r.fin;
document.getElementById("relevo-titular").value = r.titularId;
document.getElementById("relevo-asignado").value = r.relevoId || "";
document.getElementById("relevo-motivo").value = r.motivo;
document.getElementById("relevo-estado").value = r.estado;
document.getElementById("relevo-obs").value = r.observaciones || "";
document.getElementById("relevo-form-title").textContent = "Editar Relevo";
document.getElementById("btn-save-relevo").textContent = "Actualizar Relevo";
document.getElementById("btn-cancel-relevo-edit").classList.remove("hidden");
updateLiveRelevoHint();
document.getElementById("relevo-form-card").scrollIntoView({ behavior: "smooth" });
}));
tb.querySelectorAll(".r-del").forEach((b) => b.addEventListener("click", () => {
const r = state.relevos.find((x) => x.id === b.dataset.id);
if (!r) return;
askConfirm("Borrar relevo", `<p>¿Confirmas borrar el relevo de <strong>${esc(prName(r.programaId))}</strong> (${fmtDate(r.fecha)})?</p>`, [
{ label: "Cancelar", cls: "btn btn-ghost" },
{ label: "Sí, borrar", cls: "btn btn-primary", fn: () => { state.relevos = state.relevos.filter((x) => x.id !== r.id); save(); renderAll(); toast("Relevo eliminado"); } }
]);
}));
}
function resetRelevoForm() {
document.getElementById("relevo-form").reset();
document.getElementById("relevo-edit-id").value = "";
document.getElementById("relevo-fecha").value = toISODate(new Date());
document.getElementById("relevo-form-title").textContent = "Registrar Nuevo Relevo";
document.getElementById("btn-save-relevo").textContent = "Guardar Relevo";
document.getElementById("btn-cancel-relevo-edit").classList.add("hidden");
document.getElementById("relevo-form-feedback").textContent = "";
updateLiveRelevoHint();
}
function quickReportSlot(progId, isoDate) {
const p = prObj(progId);
if (!p) return;
document.querySelector('.tab-btn[data-tab="bitacora"]').click();
resetRelevoForm();
document.getElementById("relevo-fecha").value = isoDate;
document.getElementById("relevo-programa").value = p.id;
document.getElementById("relevo-inicio").value = p.inicio;
document.getElementById("relevo-fin").value = p.fin;
document.getElementById("relevo-titular").value = p.titularId;
document.getElementById("relevo-estado").value = "Pendiente";
updateLiveRelevoHint();
document.getElementById("relevo-form-card").scrollIntoView({ behavior: "smooth" });
toast(`Formulario listo para ${p.nombre}`);
}

function resolveSlot(prog, iso) {
const rel = state.relevos.find((r) => r.programaId === prog.id && r.fecha === iso);
if (rel) {
if (rel.estado === "Cubierto") return { cls: "st-Cubierto", main: `Cubre: ${pName(rel.relevoId)}`, sub: `Falta: ${pName(rel.titularId)} (${rel.motivo})`, relId: rel.id, pend: false, normal: false };
if (rel.estado === "Pendiente") return { cls: "st-Pendiente", main: "Pendiente de relevo", sub: `Falta: ${pName(rel.titularId)} (${rel.motivo})`, relId: rel.id, pend: true, normal: false };
return { cls: "st-Sin-cubrir", main: "Sin cubrir (no salió)", sub: `Faltó: ${pName(rel.titularId)}`, relId: rel.id, pend: false, normal: false };
}
const nov = activeNovedad(prog.titularId, iso, shiftOf(prog.inicio));
if (nov) return { cls: `st-${nov.tipo}`, main: `${nov.tipo}: ${pName(prog.titularId)}`, sub: "Novedad activa", relId: null, pend: false, normal: false };
return { cls: "st-Normal", main: pName(prog.titularId), sub: "Al aire · Turno regular", relId: null, pend: false, normal: true };
}
function renderLegalWorkloadBar() {
const bar = document.getElementById("legal-workload-bar");
let datesToCheck = [schedUI.refDate];
let scopeLabel = `Día ${fmtDayShort(schedUI.refDate)} ${fmtDate(schedUI.refDate)}`;
if (schedUI.viewMode === "semana") {
const ini = weekStart(schedUI.refDate);
datesToCheck = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(ini, i));
scopeLabel = `Semana Lun–Dom (${fmtDate(datesToCheck[0])} – ${fmtDate(datesToCheck[6])})`;
}
const loads = detectOverloadsForDates(datesToCheck);
const violations = loads.filter((l) => !l.ok);
bar.innerHTML = `
<div class="legal-bar-head">
<div>
<strong>Control Legal de Jornada (Ley Colombia · Máx. 12 horas seguidas por trabajador)</strong>
<span class="muted"> · ${scopeLabel}</span>
</div>
<span class="pill ${violations.length ? "st-Sin-cubrir" : "st-Cubierto"}">
${violations.length ? `Alerta: ${violations.length} trabajador(es) > 12h` : "Cumplimiento 100% (≤ 12h máximas)"}
</span>
</div>
<div class="legal-chips">
${loads.length
? loads.map((l) => `<span class="pill ${l.ok ? "pill-mono" : "st-Sin-cubrir"}" title="Máximo diario/continuo registrado">${esc(l.presenter.nombre)}: ${l.maxHours.toFixed(1)}h / 12h</span>`).join("")
: `<span class="muted">Sin turnos activos en el rango seleccionado.</span>`}
</div>
`;
}
function renderSchedule() {
const area = document.getElementById("schedule-render-area");
document.getElementById("schedule-ref-date").value = schedUI.refDate;
renderLegalWorkloadBar();
let progs = [...state.programs].sort((a, b) => a.inicio.localeCompare(b.inicio));
if (schedUI.shiftFilter === "diurno") progs = progs.filter((p) => shiftOf(p.inicio) === "Diurno");
if (schedUI.shiftFilter === "nocturno") progs = progs.filter((p) => shiftOf(p.inicio) === "Nocturno");
if (schedUI.viewMode === "dia") {
const wd = weekdayNum(schedUI.refDate);
const dp = progs.filter((p) => Array.isArray(p.dias) && p.dias.includes(wd));
if (!dp.length) {
area.innerHTML = `<h3>Horarios del ${fmtDayShort(schedUI.refDate)} ${fmtDate(schedUI.refDate)}</h3><p class="muted">No hay programas configurados para este día (${fmtDayShort(schedUI.refDate)}). Puedes activarlo en la pestaña Programas.</p>`;
return;
}
const diu = dp.filter((p) => shiftOf(p.inicio) === "Diurno");
const noc = dp.filter((p) => shiftOf(p.inicio) === "Nocturno");
const mk = (t, arr) => !arr.length ? "" : `
<div class="shift-banner"><span>${t}</span><span>${arr.length} franjas</span></div>
<div class="slots-grid">${arr.map((p) => {
const i = resolveSlot(p, schedUI.refDate);
return `<div class="slot-card ${i.cls}">
<div>
<div style="font-size:.77rem;font-weight:700;">${fmt12(p.inicio)} – ${fmt12(p.fin)}</div>
<div style="font-size:.96rem;font-weight:700;margin:3px 0;">${esc(p.nombre)}</div>
<div><strong>${esc(i.main)}</strong></div>
<div class="muted">${esc(i.sub)}</div>
</div>
<div>
${i.pend ? `<button type="button" class="btn btn-primary btn-xs slot-asig" data-rel="${i.relId}">Asignar relevo</button>` : ""}
${i.normal ? `<button type="button" class="btn btn-secondary btn-xs slot-report" data-prog="${p.id}" data-date="${schedUI.refDate}">Reportar relevo</button>` : ""}
</div>
</div>`;
}).join("")}</div>`;
area.innerHTML = `<h3>Horarios del ${fmtDayShort(schedUI.refDate)} ${fmtDate(schedUI.refDate)}</h3>` + mk("Jornada Diurna · 6:00 a. m. a 6:00 p. m.", diu) + mk("Jornada Nocturna · 6:00 p. m. a 6:00 a. m.", noc);
area.querySelectorAll(".slot-asig").forEach((b) => b.addEventListener("click", () => openSuggest(b.dataset.rel)));
area.querySelectorAll(".slot-report").forEach((b) => b.addEventListener("click", () => quickReportSlot(b.dataset.prog, b.dataset.date)));
return;
}
if (schedUI.viewMode === "semana") {
const ini = weekStart(schedUI.refDate);
const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(ini, i));
const dn = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
let html = `<h3>Semana (Lunes a Domingo) · ${fmtDate(days[0])} al ${fmtDate(days[6])}</h3><div class="table-wrap"><table class="week-table"><thead><tr><th>Programa</th>`;
days.forEach((d, idx) => { html += `<th>${dn[idx]}<br><span class="muted">${fmtDate(d)}</span></th>`; });
html += `</tr></thead><tbody>`;
progs.forEach((p) => {
const dias = Array.isArray(p.dias) ? p.dias : [];
html += `<tr><td><strong>${esc(p.nombre)}</strong><br><span class="muted">${fmt12(p.inicio)}–${fmt12(p.fin)}</span><br><span class="pill pill-mono">${shiftOf(p.inicio) === "Diurno" ? "6am–6pm" : "6pm–6am"}</span></td>`;
days.forEach((d) => {
if (!dias.includes(weekdayNum(d))) html += `<td class="muted">Sin emisión</td>`;
else {
const i = resolveSlot(p, d);
html += `<td><div class="week-pill ${i.cls}">
<strong>${esc(i.main)}</strong><br><small>${esc(i.sub)}</small>
${i.pend ? `<div style="margin-top:4px;"><button type="button" class="btn btn-primary btn-xs wk-asig" data-rel="${i.relId}">Asignar</button></div>` : ""}
</div></td>`;
}
});
html += `</tr>`;
});
area.innerHTML = html + `</tbody></table></div>`;
area.querySelectorAll(".wk-asig").forEach((b) => b.addEventListener("click", () => openSuggest(b.dataset.rel)));
return;
}
if (schedUI.viewMode === "mes") {
const ref = parseDate(schedUI.refDate);
const y = ref.getFullYear(), m = ref.getMonth();
const first = new Date(y, m, 1), tot = new Date(y, m + 1, 0).getDate();
let off = first.getDay() - 1; if (off < 0) off = 6;
let html = `<h3 style="text-transform:capitalize;">${first.toLocaleDateString("es-CO", { month: "long", year: "numeric" })} (Clic en cualquier día para ver sus franjas)</h3><div class="cal-grid">`;
["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].forEach((x) => { html += `<div class="cal-head">${x}</div>`; });
for (let i = 0; i < off; i++) html += `<div class="cal-day empty"></div>`;
for (let d = 1; d <= tot; d++) {
const iso = toISODate(new Date(y, m, d));
const rels = state.relevos.filter((r) => r.fecha === iso);
const novs = state.novedades.filter((n) => iso >= n.fechaInicio && iso <= n.fechaFin);
html += `<div class="cal-day" data-day="${iso}"><div class="cal-num"><span>${d}</span><span class="muted">${fmtDayShort(iso)}</span></div>`;
rels.forEach((r) => { html += `<span class="cal-tag st-${r.estado.replace(/\s+/g, "-")}">${esc(prName(r.programaId))}</span>`; });
novs.forEach((n) => { html += `<span class="cal-tag st-${esc(n.tipo)}">${esc(n.tipo)}: ${esc(pName(n.presentadorId))}</span>`; });
html += `</div>`;
}
area.innerHTML = html + `</div>`;
area.querySelectorAll(".cal-day[data-day]").forEach((c) => c.addEventListener("click", () => {
schedUI.refDate = c.dataset.day; schedUI.viewMode = "dia";
document.querySelectorAll("#schedule-view-mode .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === "dia"));
renderSchedule();
}));
return;
}
const yr = parseDate(schedUI.refDate).getFullYear();
let html = `<h3>Resumen Anual ${yr}</h3><div class="year-grid">`;
for (let m = 0; m < 12; m++) {
const pref = `${yr}-${String(m + 1).padStart(2, "0")}`;
const lbl = new Date(yr, m, 1).toLocaleDateString("es-CO", { month: "long" });
const list = state.relevos.filter((r) => r.fecha.startsWith(pref));
html += `<div class="year-card" data-m="${pref}-01">
<h4>${lbl}</h4>
<div style="margin-bottom:6px;">Total relevos: <strong>${list.length}</strong></div>
<span class="pill st-Cubierto">Cubiertos: ${list.filter((r) => r.estado === "Cubierto").length}</span>
<span class="pill st-Pendiente">Pendientes: ${list.filter((r) => r.estado === "Pendiente").length}</span>
<span class="pill st-Sin-cubrir">Sin cubrir: ${list.filter((r) => r.estado === "Sin cubrir").length}</span>
</div>`;
}
area.innerHTML = html + `</div>`;
area.querySelectorAll(".year-card").forEach((c) => c.addEventListener("click", () => {
schedUI.refDate = c.dataset.m; schedUI.viewMode = "mes";
document.querySelectorAll("#schedule-view-mode .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === "mes"));
renderSchedule();
}));
}

function renderNovedades() {
const tb = document.getElementById("novedades-tbody");
const list = [...state.novedades].sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio));
if (!list.length) { tb.innerHTML = `<tr><td colspan="6" class="muted">No hay novedades registradas.</td></tr>`; return; }
tb.innerHTML = list.map((n) => `
<tr>
<td><strong>${esc(pName(n.presentadorId))}</strong></td>
<td><span class="pill st-${esc(n.tipo)}">${esc(n.tipo)}</span></td>
<td>${fmtDate(n.fechaInicio)} → ${fmtDate(n.fechaFin)}</td>
<td>${esc(n.jornada)}</td>
<td>${esc(n.detalle || "—")}</td>
<td class="no-print"><div class="actions-row">
<button type="button" class="btn btn-secondary btn-sm n-ed" data-id="${n.id}">Editar</button>
<button type="button" class="btn btn-ghost btn-sm n-dl" data-id="${n.id}">Borrar</button>
</div></td>
</tr>
`).join("");
tb.querySelectorAll(".n-ed").forEach((b) => b.addEventListener("click", () => {
const n = state.novedades.find((x) => x.id === b.dataset.id);
if (!n) return;
document.getElementById("novedad-edit-id").value = n.id;
document.getElementById("novedad-presentador").value = n.presentadorId;
document.getElementById("novedad-tipo").value = n.tipo;
document.getElementById("novedad-jornada").value = n.jornada;
document.getElementById("novedad-inicio").value = n.fechaInicio;
document.getElementById("novedad-fin").value = n.fechaFin;
document.getElementById("novedad-detalle").value = n.detalle || "";
document.getElementById("novedad-form-title").textContent = "Editar Novedad";
document.getElementById("btn-cancel-novedad-edit").classList.remove("hidden");
}));
tb.querySelectorAll(".n-dl").forEach((b) => b.addEventListener("click", () => {
askConfirm("Borrar novedad", "<p>¿Confirmas eliminar esta novedad?</p>", [
{ label: "Cancelar", cls: "btn btn-ghost" },
{ label: "Sí, borrar", cls: "btn btn-primary", fn: () => { state.novedades = state.novedades.filter((x) => x.id !== b.dataset.id); save(); renderAll(); toast("Novedad eliminada"); } }
]);
}));
}
function renderPresenters() {
const q = document.getElementById("pres-search").value.trim().toLowerCase();
const sh = document.getElementById("pres-filter-shift").value;
const list = Object.values(statsByPresenter())
.filter((p) => (!q || p.nombre.toLowerCase().includes(q) || (p.telefono || "").toLowerCase().includes(q) || (p.documento || "").toLowerCase().includes(q)) && (!sh || p.jornada === sh))
.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
document.getElementById("pres-total-count").textContent = state.presenters.length;
const tb = document.getElementById("pres-tbody");
if (!list.length) { tb.innerHTML = `<tr><td colspan="9" class="muted">Sin presentadores encontrados.</td></tr>`; return; }
tb.innerHTML = list.map((p) => {
const pct = Math.min(100, (p.semana / 3) * 100);
const contacto = [p.telefono, p.documento].filter(Boolean).map(esc).join("<br>");
return `<tr>
<td><div class="person-cell"><span class="avatar">${initials(p.nombre)}</span><strong>${esc(p.nombre)}</strong>${p.estado === "Inactivo" ? ` <span class="pill pill-mono">Inactivo</span>` : ""}</div></td>
<td><span class="muted">${contacto || "—"}</span></td>
<td>${esc(p.jornada)}</td>
<td>
<div class="load-bar-wrap">
<div class="load-bar"><div class="load-fill ${p.semana >= 3 ? "full" : ""}" style="width:${pct}%"></div></div>
<span><strong>${p.semana}/3</strong></span>
</div>
</td>
<td><strong>${p.hechos}</strong></td>
<td>${p.relevado}</td>
<td>${p.horas.toFixed(1)} h</td>
<td><span class="pill ${p.equidad >= 0 ? "st-Cubierto" : "st-Pendiente"}">${p.equidad > 0 ? "+" : ""}${p.equidad}</span></td>
<td class="no-print"><div class="actions-row">
<button type="button" class="btn btn-secondary btn-sm p-ed" data-id="${p.id}">Editar</button>
<button type="button" class="btn btn-ghost btn-sm p-dl" data-id="${p.id}">Borrar</button>
</div></td>
</tr>`;
}).join("");
tb.querySelectorAll(".p-ed").forEach((b) => b.addEventListener("click", () => {
const p = state.presenters.find((x) => x.id === b.dataset.id);
if (!p) return;
document.getElementById("pres-edit-id").value = p.id;
document.getElementById("pres-nombre").value = p.nombre;
document.getElementById("pres-telefono").value = p.telefono || "";
document.getElementById("pres-documento").value = p.documento || "";
document.getElementById("pres-jornada").value = p.jornada;
document.getElementById("pres-estado").value = p.estado;
document.getElementById("pres-form-title").textContent = "Editar Presentador";
document.getElementById("btn-save-pres").textContent = "Actualizar Datos";
document.getElementById("btn-cancel-pres-edit").classList.remove("hidden");
}));
tb.querySelectorAll(".p-dl").forEach((b) => b.addEventListener("click", () => {
const p = state.presenters.find((x) => x.id === b.dataset.id);
if (!p) return;
askConfirm("Borrar presentador", `<p>¿Confirmas eliminar a <strong>${esc(p.nombre)}</strong>?</p>`, [
{ label: "Cancelar", cls: "btn btn-ghost" },
{ label: "Sí, borrar", cls: "btn btn-primary", fn: () => { state.presenters = state.presenters.filter((x) => x.id !== p.id); save(); renderAll(); toast("Presentador eliminado"); } }
]);
}));
}
function renderPrograms() {
const dl = { 1: "Lun", 2: "Mar", 3: "Mié", 4: "Jue", 5: "Vie", 6: "Sáb", 0: "Dom" };
const order = [1, 2, 3, 4, 5, 6, 0];
const list = [...state.programs].sort((a, b) => a.inicio.localeCompare(b.inicio));
document.getElementById("prog-total-count").textContent = list.length;
const tb = document.getElementById("prog-tbody");
if (!list.length) { tb.innerHTML = `<tr><td colspan="6" class="muted">Sin programas configurados.</td></tr>`; return; }
tb.innerHTML = list.map((p) => {
const dias = Array.isArray(p.dias) ? p.dias : [];
const sortedDays = order.filter((d) => dias.includes(d));
return `
<tr>
<td><strong>${esc(p.nombre)}</strong></td>
<td>${fmt12(p.inicio)} – ${fmt12(p.fin)}</td>
<td><span class="pill pill-mono">${shiftOf(p.inicio) === "Diurno" ? "6am–6pm" : "6pm–6am"}</span></td>
<td>${sortedDays.map((d) => dl[d]).join(", ")}</td>
<td>${esc(pName(p.titularId))}</td>
<td class="no-print"><div class="actions-row">
<button type="button" class="btn btn-secondary btn-sm pr-ed" data-id="${p.id}">Editar</button>
<button type="button" class="btn btn-ghost btn-sm pr-dl" data-id="${p.id}">Borrar</button>
</div></td>
</tr>
`;
}).join("");
tb.querySelectorAll(".pr-ed").forEach((b) => b.addEventListener("click", () => {
const pr = state.programs.find((x) => x.id === b.dataset.id);
if (!pr) return;
const dias = Array.isArray(pr.dias) ? pr.dias : [];
document.getElementById("prog-edit-id").value = pr.id;
document.getElementById("prog-nombre").value = pr.nombre;
document.getElementById("prog-inicio").value = pr.inicio;
document.getElementById("prog-fin").value = pr.fin;
document.getElementById("prog-titular").value = pr.titularId;
document.querySelectorAll("#prog-days input").forEach((c) => { c.checked = dias.includes(Number(c.value)); });
document.getElementById("prog-form-title").textContent = "Editar Programa";
document.getElementById("btn-cancel-prog-edit").classList.remove("hidden");
}));
tb.querySelectorAll(".pr-dl").forEach((b) => b.addEventListener("click", () => {
const pr = state.programs.find((x) => x.id === b.dataset.id);
if (!pr) return;
askConfirm("Borrar programa", `<p>¿Confirmas eliminar el programa <strong>${esc(pr.nombre)}</strong>?</p>`, [
{ label: "Cancelar", cls: "btn btn-ghost" },
{ label: "Sí, borrar", cls: "btn btn-primary", fn: () => { state.programs = state.programs.filter((x) => x.id !== pr.id); save(); renderAll(); toast("Programa eliminado"); } }
]);
}));
}

function exportCleanCSV() {
const list = filteredRelevos();
const sep = ";"; 
const cell = (v) => {
const s = String(v ?? "").replace(/\r?\n/g, " ");
return (s.includes(sep) || s.includes('"')) ? `"${s.replace(/"/g, '""')}"` : s;
};
const headers = [
"Fecha", "Día", "Programa", "Jornada", "Hora Inicio", "Hora Fin",
"Horas", "Titular (Falta)", "Tel. Titular", "Relevo (Cubre)", "Tel. Relevo",
"Motivo", "Estado", "Observaciones"
];
const rows = list.map((r) => {
const tit = pObj(r.titularId);
const rel = pObj(r.relevoId);
return [
fmtDateNum(r.fecha),
fmtDayShort(r.fecha),
prName(r.programaId),
shiftOf(r.inicio) === "Diurno" ? "Diurno (6am-6pm)" : "Nocturno (6pm-6am)",
fmt12(r.inicio),
fmt12(r.fin),
durHours(r.inicio, r.fin).toFixed(1),
pName(r.titularId),
tit?.telefono || "",
r.relevoId ? pName(r.relevoId) : "Sin asignar",
rel?.telefono || "",
r.motivo,
r.estado,
r.observaciones || ""
].map(cell).join(sep);
});
const csv = "\uFEFF" + headers.map(cell).join(sep) + "\r\n" + rows.join("\r\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const a = document.createElement("a");
a.href = URL.createObjectURL(blob);
a.download = `ondaviva_relevos_${toISODate(new Date())}.csv`;
a.click();
URL.revokeObjectURL(a.href);
toast("CSV ordenado en columnas descargado");
}

function renderPrintSheet() {
const container = document.getElementById("print-control-sheet");
if (!container) return;
const scopeEl = document.getElementById("print-scope");
const weekRefEl = document.getElementById("print-week-ref");
const shiftEl = document.getElementById("print-shift-filter");
const scope = scopeEl ? scopeEl.value : "semana_pendientes";
const refDate = (weekRefEl && weekRefEl.value) ? weekRefEl.value : schedUI.refDate;
if (weekRefEl && !weekRefEl.value) weekRefEl.value = refDate;
const shiftFilter = shiftEl ? shiftEl.value : "todos";
const showPend = document.getElementById("chk-print-pendientes")?.checked ?? true;
const showCub = document.getElementById("chk-print-cubiertos")?.checked ?? true;
const showNov = document.getElementById("chk-print-novedades")?.checked ?? true;
const showPar = document.getElementById("chk-print-parrilla")?.checked ?? true;
const showEq = document.getElementById("chk-print-equidad")?.checked ?? true;
const wkIni = weekStart(refDate);
const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(wkIni, i));
const dn = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const ym = document.getElementById("report-month").value || refDate.slice(0, 7);
const matchShift = (ini) => shiftFilter === "todos" || shiftOf(ini).toLowerCase() === shiftFilter;
const allByShift = state.relevos.filter((r) => matchShift(r.inicio));
let scopedRelevos = [];
let scopeTitle = "";
if (scope === "semana_pendientes") {
scopedRelevos = allByShift.filter((r) => r.fecha >= days[0] && r.fecha <= days[6]);
scopeTitle = `Semana (Lunes a Domingo): ${fmtDate(days[0])} al ${fmtDate(days[6])}`;
} else if (scope === "mes") {
scopedRelevos = allByShift.filter((r) => r.fecha.startsWith(ym));
scopeTitle = `Mes completo: ${ym} · Parrilla semanal ${fmtDate(days[0])} al ${fmtDate(days[6])}`;
} else {
scopedRelevos = [...allByShift];
scopeTitle = `Historial completo · Parrilla semanal ${fmtDate(days[0])} al ${fmtDate(days[6])}`;
}
const pendientes = (scope === "semana_pendientes"
? allByShift.filter((r) => r.estado === "Pendiente")
: scopedRelevos.filter((r) => r.estado === "Pendiente")
).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.inicio.localeCompare(b.inicio));
const cubiertosYFallos = scopedRelevos
.filter((r) => r.estado === "Cubierto" || r.estado === "Sin cubrir")
.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.inicio.localeCompare(b.inicio));
const novs = state.novedades
.filter((n) => {
if (scope === "semana_pendientes") return n.fechaFin >= days[0] && n.fechaInicio <= days[6];
if (scope === "mes") return n.fechaFin >= `${ym}-01` && n.fechaInicio <= `${ym}-31`;
return true;
})
.sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));
const stMap = statsByPresenter();
const nowStr = new Date().toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
let html = `
<div class="print-doc-header">
<div>
<h3 class="print-doc-title">ONDA VIVA · HOJA DE CONTROL FÍSICO DE RELEVOS Y TURNOS</h3>
<div class="print-doc-meta">${esc(scopeTitle)} · Franja: ${shiftFilter === "todos" ? "24 Horas" : shiftFilter === "diurno" ? "Diurno (6am–6pm)" : "Nocturno (6pm–6am)"}</div>
</div>
<div style="text-align:right;font-size:0.76rem;">
<div><strong>Emitido:</strong> ${esc(nowStr)}</div>
<div><strong>Responsable de cabina:</strong> _______________________</div>
</div>
</div>
<div class="print-summary-strip">
<div class="print-stat-chip">Pendientes por cubrir: <strong>${pendientes.length}</strong></div>
<div class="print-stat-chip">Cubiertos en periodo: <strong>${cubiertosYFallos.filter((r) => r.estado === "Cubierto").length}</strong></div>
<div class="print-stat-chip">Sin cubrir en periodo: <strong>${cubiertosYFallos.filter((r) => r.estado === "Sin cubrir").length}</strong></div>
<div class="print-stat-chip">Novedades activas: <strong>${novs.length}</strong></div>
<div class="print-stat-chip">Límite legal Colombia: <strong>≤ 12h seguidas / 3 relevos sem.</strong></div>
</div>
`;
if (showPend) {
html += `
<div class="print-section">
<div class="print-section-title warn-head">
<span>1. RELEVOS PENDIENTES POR CUBRIR (CONTROL DE ASIGNACIÓN FÍSICA)</span>
<span>${pendientes.length} pendiente(s)</span>
</div>
<table class="print-table">
<thead>
<tr>
<th style="width:12%;">Fecha / Día</th>
<th style="width:12%;">Horario</th>
<th style="width:14%;">Programa</th>
<th style="width:15%;">Titular ausente y motivo</th>
<th style="width:22%;">Candidatos sugeridos disponibles (≤3/sem · ≤12h)</th>
<th style="width:15%;">Asignado en físico (Nombre)</th>
<th style="width:10%;">Verif. / Firma</th>
</tr>
</thead>
<tbody>
${pendientes.length ? pendientes.map((r) => {
const tit = pObj(r.titularId);
const cands = suggestCandidates(r.fecha, r.inicio, r.fin, r.titularId, r.id).slice(0, 2);
const candsHtml = cands.length
? cands.map((c) => `• <strong>${esc(c.presenter.nombre)}</strong> (${c.wk}/3 · ${c.dailyHrsAfter.toFixed(1)}h)${c.presenter.telefono ? `<br><span style="color:#4b5563;">Tel: ${esc(c.presenter.telefono)}</span>` : ""}`).join("<br>")
: `<span style="color:#b91c1c;">Sin candidatos automáticos disponibles</span>`;
return `
<tr>
<td><strong>${fmtDayShort(r.fecha)}</strong> ${fmtDate(r.fecha)}</td>
<td>${fmt12(r.inicio)} – ${fmt12(r.fin)}<br><small>(${durHours(r.inicio, r.fin).toFixed(1)} h)</small></td>
<td><strong>${esc(prName(r.programaId))}</strong>${r.observaciones ? `<br><small>${esc(r.observaciones)}</small>` : ""}</td>
<td><strong>${esc(pName(r.titularId))}</strong>${tit?.telefono ? `<br><small>Tel: ${esc(tit.telefono)}</small>` : ""}<br><span class="pill st-${esc(r.motivo).replace(/\s+/g, "-")}">${esc(r.motivo)}</span></td>
<td>${candsHtml}</td>
<td><span class="sign-line"></span></td>
<td><span class="check-box-phys"></span><span class="sign-line" style="min-width:55px;"></span></td>
</tr>
`;
}).join("") : `<tr><td colspan="7">No hay relevos pendientes por cubrir.</td></tr>`}
</tbody>
</table>
</div>
`;
}
if (showCub) {
html += `
<div class="print-section">
<div class="print-section-title">
<span>2. PERSONAL QUE CUBRE LOS RELEVOS (DATOS COMPLETOS Y CONTROL DE CUMPLIMIENTO)</span>
<span>${cubiertosYFallos.length} registro(s)</span>
</div>
<table class="print-table">
<thead>
<tr>
<th style="width:11%;">Fecha / Día</th>
<th style="width:12%;">Horario / Dur.</th>
<th style="width:13%;">Programa</th>
<th style="width:14%;">Titular (falta)</th>
<th style="width:15%;">Personal que cubre</th>
<th style="width:18%;">Datos del relevo (Contacto / Jornada / Carga)</th>
<th style="width:9%;">Estado</th>
<th style="width:8%;">Control físico</th>
</tr>
</thead>
<tbody>
${cubiertosYFallos.length ? cubiertosYFallos.map((r) => {
const rel = pObj(r.relevoId);
const wkCount = r.relevoId ? countWeek(r.relevoId, r.fecha) : 0;
const legalDay = r.relevoId ? checkLegal12h(r.relevoId, r.fecha) : null;
const eq = r.relevoId && stMap[r.relevoId] ? stMap[r.relevoId].equidad : 0;
const relDatos = rel ? [
rel.telefono ? `Tel: ${esc(rel.telefono)}` : "",
rel.documento ? `ID: ${esc(rel.documento)}` : "",
`Jornada: ${esc(rel.jornada)}`,
`Sem: ${wkCount}/3 · Día: ${legalDay ? legalDay.dailyHours.toFixed(1) : "0.0"}h/12h · Saldo: ${eq > 0 ? "+" : ""}${eq}`
].filter(Boolean).join("<br>") : "No se asignó relevo";
return `
<tr>
<td><strong>${fmtDayShort(r.fecha)}</strong> ${fmtDate(r.fecha)}</td>
<td>${fmt12(r.inicio)} – ${fmt12(r.fin)}<br><small>${durHours(r.inicio, r.fin).toFixed(1)} h</small></td>
<td><strong>${esc(prName(r.programaId))}</strong>${r.observaciones ? `<br><small>${esc(r.observaciones)}</small>` : ""}</td>
<td><strong>${esc(pName(r.titularId))}</strong><br><small>${esc(r.motivo)}</small></td>
<td>${rel ? `<strong>${esc(rel.nombre)}</strong>` : `<span style="color:#b91c1c;">Sin asignar</span>`}</td>
<td>${relDatos}</td>
<td><span class="pill st-${r.estado.replace(/\s+/g, "-")}">${esc(r.estado)}</span></td>
<td><span class="check-box-phys"></span>OK<br><span class="sign-line" style="min-width:50px;"></span></td>
</tr>
`;
}).join("") : `<tr><td colspan="8">No hay relevos cubiertos o sin cubrir en este rango.</td></tr>`}
</tbody>
</table>
</div>
`;
}
if (showNov) {
html += `
<div class="print-section">
<div class="print-section-title">
<span>3. NOVEDADES DE PERSONAL VIGENTES</span>
<span>${novs.length} novedad(es)</span>
</div>
<table class="print-table">
<thead>
<tr>
<th style="width:22%;">Presentador</th>
<th style="width:20%;">Contacto / Jornada</th>
<th style="width:14%;">Situación</th>
<th style="width:20%;">Vigencia</th>
<th style="width:10%;">Franja</th>
<th style="width:14%;">Detalle</th>
</tr>
</thead>
<tbody>
${novs.length ? novs.map((n) => {
const pr = pObj(n.presentadorId);
return `
<tr>
<td><strong>${esc(pName(n.presentadorId))}</strong></td>
<td>${pr ? `${pr.telefono ? esc(pr.telefono) + " · " : ""}${esc(pr.jornada)}` : "—"}</td>
<td><span class="pill st-${esc(n.tipo)}">${esc(n.tipo)}</span></td>
<td>${fmtDayShort(n.fechaInicio)} ${fmtDate(n.fechaInicio)} → ${fmtDayShort(n.fechaFin)} ${fmtDate(n.fechaFin)}</td>
<td>${esc(n.jornada)}</td>
<td>${esc(n.detalle || "—")}</td>
</tr>
`;
}).join("") : `<tr><td colspan="6">Sin novedades registradas para este periodo.</td></tr>`}
</tbody>
</table>
</div>
`;
}
if (showPar) {
const progs = [...state.programs]
.filter((p) => matchShift(p.inicio))
.sort((a, b) => a.inicio.localeCompare(b.inicio));
html += `
<div class="print-section">
<div class="print-section-title">
<span>4. PARRILLA SEMANAL COMPLETA DE LUNES A DOMINGO (${fmtDate(days[0])} AL ${fmtDate(days[6])})</span>
<span>7 días · ${progs.length} programas</span>
</div>
<table class="print-week-table">
<thead>
<tr>
<th class="prog-col">Programa / Horario</th>
${days.map((d, idx) => `<th>${dn[idx]}<br>${fmtDate(d)}</th>`).join("")}
</tr>
</thead>
<tbody>
${progs.length ? progs.map((p) => {
const dias = Array.isArray(p.dias) ? p.dias : [];
return `
<tr>
<td><strong>${esc(p.nombre)}</strong><br><small>${fmt12(p.inicio)}–${fmt12(p.fin)}</small><br><small>Tit: ${esc(pName(p.titularId))}</small></td>
${days.map((d) => {
if (!dias.includes(weekdayNum(d))) {
return `<td style="color:#6b7280;text-align:center;">Sin emisión</td>`;
}
const slot = resolveSlot(p, d);
return `<td><div class="print-cell-box ${slot.cls}"><strong>${esc(slot.main)}</strong><br><small>${esc(slot.sub)}</small></div></td>`;
}).join("")}
</tr>
`;
}).join("") : `<tr><td colspan="8">No hay programas configurados en esta franja.</td></tr>`}
</tbody>
</table>
</div>
`;
}
if (showEq) {
const activeStats = Object.values(stMap)
.filter((p) => p.hechos || p.relevado || p.semana)
.sort((a, b) => b.equidad - a.equidad || b.horas - a.horas);
html += `
<div class="print-section">
<div class="print-section-title">
<span>5. RESUMEN DE CARGA SEMANAL Y EQUIDAD DEL PERSONAL</span>
<span>${activeStats.length} presentadores con movimiento</span>
</div>
<table class="print-table">
<thead>
<tr>
<th>Presentador</th>
<th>Contacto</th>
<th>Jornada</th>
<th>Carga semana actual</th>
<th>Relevos hechos</th>
<th>Veces relevado</th>
<th>Horas cubiertas</th>
<th>Saldo equidad</th>
</tr>
</thead>
<tbody>
${activeStats.length ? activeStats.map((p) => `
<tr>
<td><strong>${esc(p.nombre)}</strong></td>
<td>${esc(p.telefono || "—")}</td>
<td>${esc(p.jornada)}</td>
<td><strong>${p.semana}/3</strong></td>
<td>${p.hechos}</td>
<td>${p.relevado}</td>
<td>${p.horas.toFixed(1)} h</td>
<td><strong>${p.equidad > 0 ? "+" : ""}${p.equidad}</strong></td>
</tr>
`).join("") : `<tr><td colspan="8">Sin movimientos registrados.</td></tr>`}
</tbody>
</table>
</div>
`;
}
html += `
<div class="print-signatures-grid">
<div class="print-sign-box">Elaboró / Coordinación de Cabina</div>
<div class="print-sign-box">Revisó / Dirección de Emisora</div>
<div class="print-sign-box">Fecha y Hora de Cierre Físico</div>
</div>
`;
container.innerHTML = html;
}

function drawChart(id, labels, values, unit) {
const c = document.getElementById(id);
const dpr = window.devicePixelRatio || 1;
const w = c.clientWidth || 480, h = 245;
c.width = w * dpr; c.height = h * dpr;
const ctx = c.getContext("2d");
ctx.scale(dpr, dpr);
ctx.clearRect(0, 0, w, h);
if (!labels.length) {
ctx.fillStyle = "#6b7280"; ctx.font = "13px sans-serif";
ctx.fillText("Sin datos suficientes en este mes.", 20, h / 2); return;
}
const pL = 36, pB = 34, pT = 26, pR = 16, cw = w - pL - pR, ch = h - pT - pB, maxV = Math.max(...values, 1);
ctx.strokeStyle = "#d1d5db"; ctx.beginPath(); ctx.moveTo(pL, pT); ctx.lineTo(pL, pT + ch); ctx.lineTo(pL + cw, pT + ch); ctx.stroke();
const gap = 14, bw = Math.max(20, cw / labels.length - gap);
labels.forEach((lbl, i) => {
const v = values[i], bh = (v / maxV) * (ch - 10), x = pL + gap / 2 + i * (bw + gap), y = pT + ch - bh;
ctx.fillStyle = i % 2 === 0 ? "#0c0e12" : "#4b5563";
ctx.fillRect(x, y, bw, bh);
ctx.fillStyle = "#0c0e12"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
ctx.fillText(`${v}${unit}`, x + bw / 2, y - 6);
ctx.fillStyle = "#4b5563"; ctx.font = "11px sans-serif";
ctx.fillText(lbl.length > 10 ? lbl.slice(0, 9) + "…" : lbl, x + bw / 2, pT + ch + 16);
});
}
function renderReports() {
const mi = document.getElementById("report-month");
if (!mi.value) mi.value = toISODate(new Date()).slice(0, 7);
const ym = mi.value;
const mr = state.relevos.filter((r) => r.fecha.startsWith(ym));
const cub = mr.filter((r) => r.estado === "Cubierto");
const pen = mr.filter((r) => r.estado === "Pendiente");
const sin = mr.filter((r) => r.estado === "Sin cubrir");
const hrs = cub.reduce((a, r) => a + durHours(r.inicio, r.fin), 0);
document.getElementById("report-kpis").innerHTML = `
<div class="kpi-card dark"><div class="kpi-label">Relevos del Mes</div><div class="kpi-num">${mr.length}</div></div>
<div class="kpi-card"><div class="kpi-label">Cubiertos</div><div class="kpi-num">${cub.length}</div></div>
<div class="kpi-card"><div class="kpi-label">Horas Cubiertas</div><div class="kpi-num">${hrs.toFixed(1)} h</div></div>
<div class="kpi-card"><div class="kpi-label">Pendientes / Sin cubrir</div><div class="kpi-num">${pen.length + sin.length}</div></div>
`;
const mHrs = {};
cub.forEach((r) => { if (r.relevoId) mHrs[r.relevoId] = (mHrs[r.relevoId] || 0) + durHours(r.inicio, r.fin); });
const st = Object.values(statsByPresenter()).sort((a, b) => b.equidad - a.equidad);
document.getElementById("equity-highlights").innerHTML = st.length
? `<span class="pill st-Cubierto">Más cubrió: ${esc(st[0].nombre)} (${st[0].equidad >= 0 ? "+" : ""}${st[0].equidad})</span>
<span class="pill st-Pendiente">Menos cubrió: ${esc(st[st.length - 1].nombre)} (${st[st.length - 1].equidad >= 0 ? "+" : ""}${st[st.length - 1].equidad})</span>`
: "";
document.getElementById("equity-tbody").innerHTML = st.filter((p) => p.hechos || p.relevado || mHrs[p.id]).map((p) => `
<tr><td><strong>${esc(p.nombre)}</strong></td><td>${p.hechos}</td><td>${p.relevado}</td>
<td><strong>${p.equidad > 0 ? "+" : ""}${p.equidad}</strong></td><td>${(mHrs[p.id] || 0).toFixed(1)} h</td></tr>
`).join("") || `<tr><td colspan="5" class="muted">Sin movimientos aún.</td></tr>`;
const iss = [...pen, ...sin].sort((a, b) => a.fecha.localeCompare(b.fecha));
document.getElementById("uncovered-tbody").innerHTML = iss.map((r) => `
<tr><td>${fmtDayShort(r.fecha)} ${fmtDate(r.fecha)}</td><td>${esc(prName(r.programaId))}</td><td>${esc(pName(r.titularId))}</td>
<td><span class="pill st-${r.estado.replace(/\s+/g, "-")}">${esc(r.estado)}</span></td></tr>
`).join("") || `<tr><td colspan="4" class="muted">Todos los programas cubiertos.</td></tr>`;
const wk = {};
mr.forEach((r) => { const k = weekStart(r.fecha); wk[k] = (wk[k] || 0) + 1; });
const wkKeys = Object.keys(wk).sort();
drawChart("chart-weekly", wkKeys.map((k) => `Sem ${k.slice(5)}`), wkKeys.map((k) => wk[k]), "");
const top = Object.entries(mHrs).sort((a, b) => b[1] - a[1]).slice(0, 6);
drawChart("chart-hours", top.map(([id]) => pName(id).split(" ")[0]), top.map(([, v]) => Number(v.toFixed(1))), "h");
renderPrintSheet();
}

function setupEvents() {
document.querySelectorAll(".tab-btn").forEach((b) => b.addEventListener("click", () => {
document.querySelectorAll(".tab-btn").forEach((x) => x.classList.remove("active"));
document.querySelectorAll(".tab-panel").forEach((x) => x.classList.remove("active"));
b.classList.add("active");
document.getElementById(`tab-${b.dataset.tab}`).classList.add("active");
if (b.dataset.tab === "horarios") renderSchedule();
if (b.dataset.tab === "reportes") renderReports();
}));
document.getElementById("relevo-programa").addEventListener("change", (e) => {
const p = prObj(e.target.value);
if (p) {
document.getElementById("relevo-inicio").value = p.inicio;
document.getElementById("relevo-fin").value = p.fin;
document.getElementById("relevo-titular").value = p.titularId;
updateLiveRelevoHint();
}
});
["relevo-fecha", "relevo-inicio", "relevo-fin", "relevo-titular", "relevo-asignado"]
.forEach((id) => document.getElementById(id).addEventListener("change", updateLiveRelevoHint));
document.getElementById("btn-auto-suggest-form").addEventListener("click", () => {
const f = document.getElementById("relevo-fecha").value;
const i = document.getElementById("relevo-inicio").value;
const fn = document.getElementById("relevo-fin").value;
const t = document.getElementById("relevo-titular").value;
const ed = document.getElementById("relevo-edit-id").value || null;
const fb = document.getElementById("relevo-form-feedback");
if (!f || !i || !fn || !t) { fb.className = "feedback error"; fb.textContent = "Completa fecha, horario y titular primero."; return; }
const list = suggestCandidates(f, i, fn, t, ed);
if (!list.length) { fb.className = "feedback error"; fb.textContent = "Sin candidatos disponibles (choques, tope 3/sem o límite legal de 12h)."; return; }
document.getElementById("relevo-asignado").value = list[0].presenter.id;
document.getElementById("relevo-estado").value = "Cubierto";
updateLiveRelevoHint();
fb.className = "feedback success";
fb.textContent = `Sugerido: ${list[0].presenter.nombre} (${list[0].wk}/3 sem · ${list[0].dailyHrsAfter.toFixed(1)}h/12h ese día).`;
});
document.getElementById("relevo-form").addEventListener("submit", (e) => {
e.preventDefault();
const id = document.getElementById("relevo-edit-id").value;
const fecha = document.getElementById("relevo-fecha").value;
const programaId = document.getElementById("relevo-programa").value;
const inicio = document.getElementById("relevo-inicio").value;
const fin = document.getElementById("relevo-fin").value;
const titularId = document.getElementById("relevo-titular").value;
const relevoId = document.getElementById("relevo-asignado").value;
const motivo = document.getElementById("relevo-motivo").value;
const estado = document.getElementById("relevo-estado").value;
const observaciones = document.getElementById("relevo-obs").value.trim();
const fb = document.getElementById("relevo-form-feedback");
if (!fecha || !programaId || !titularId || !estado || !inicio || !fin) {
fb.className = "feedback error"; fb.textContent = "Fecha, programa, horario, titular y estado son obligatorios."; return;
}
if (toMins(fin) <= toMins(inicio)) {
fb.className = "feedback error"; fb.textContent = "La hora de fin debe ser posterior a la de inicio."; return;
}
if (durHours(inicio, fin) > MAX_LEGAL_DAILY_HOURS) {
fb.className = "feedback error"; fb.textContent = "Bloqueado (Ley Colombia): un turno no puede exceder 12 horas seguidas."; return;
}
if (relevoId && relevoId === titularId) {
fb.className = "feedback error"; fb.textContent = "Titular y relevo no pueden ser la misma persona."; return;
}
if (estado === "Cubierto" && !relevoId) {
fb.className = "feedback error"; fb.textContent = "Si está 'Cubierto', selecciona quién hace el relevo."; return;
}
if (relevoId && estado !== "Sin cubrir") {
if (countWeek(relevoId, fecha, id || null) >= 3) {
fb.className = "feedback error"; fb.textContent = `${pName(relevoId)} ya tiene 3 relevos esa semana (máximo permitido).`; return;
}
const legal = checkLegal12h(relevoId, fecha, inicio, fin, id || null);
if (!legal.ok) {
fb.className = "feedback error";
fb.textContent = `Bloqueado (Ley Colombia): ${pName(relevoId)} sumaría ${legal.maxHours.toFixed(1)} horas seguidas/diarias (máximo legal: 12h).`;
return;
}
}
const obj = { id: id || uid("r"), fecha, programaId, inicio, fin, titularId, relevoId: estado === "Sin cubrir" ? "" : relevoId, motivo, estado, observaciones };
if (id) {
const idx = state.relevos.findIndex((x) => x.id === id);
if (idx !== -1) state.relevos[idx] = obj;
} else state.relevos.push(obj);
save(); resetRelevoForm(); renderAll(); toast("Relevo guardado");
});
document.getElementById("btn-cancel-relevo-edit").addEventListener("click", resetRelevoForm);
["filter-search", "filter-presentador", "filter-programa", "filter-estado", "filter-desde", "filter-hasta"]
.forEach((id) => {
document.getElementById(id).addEventListener("input", renderBitacora);
document.getElementById(id).addEventListener("change", renderBitacora);
});
document.getElementById("btn-clear-filters").addEventListener("click", () => {
["filter-search", "filter-presentador", "filter-programa", "filter-estado", "filter-desde", "filter-hasta"]
.forEach((id) => { document.getElementById(id).value = ""; });
renderBitacora();
});
document.querySelectorAll("#schedule-view-mode .seg-btn").forEach((b) => b.addEventListener("click", () => {
document.querySelectorAll("#schedule-view-mode .seg-btn").forEach((x) => x.classList.remove("active"));
b.classList.add("active"); schedUI.viewMode = b.dataset.view; renderSchedule();
}));
document.querySelectorAll("#schedule-shift-filter .seg-btn").forEach((b) => b.addEventListener("click", () => {
document.querySelectorAll("#schedule-shift-filter .seg-btn").forEach((x) => x.classList.remove("active"));
b.classList.add("active"); schedUI.shiftFilter = b.dataset.shift; renderSchedule();
}));
document.getElementById("schedule-ref-date").addEventListener("change", (e) => {
if (e.target.value) {
schedUI.refDate = e.target.value;
document.getElementById("print-week-ref").value = e.target.value;
renderSchedule();
renderPrintSheet();
}
});
document.getElementById("btn-sched-today").addEventListener("click", () => {
schedUI.refDate = toISODate(new Date());
document.getElementById("print-week-ref").value = schedUI.refDate;
renderSchedule();
renderPrintSheet();
});
const step = (dir) => {
const d = parseDate(schedUI.refDate);
if (schedUI.viewMode === "dia") d.setDate(d.getDate() + dir);
else if (schedUI.viewMode === "semana") d.setDate(d.getDate() + dir * 7);
else if (schedUI.viewMode === "mes") d.setMonth(d.getMonth() + dir);
else d.setFullYear(d.getFullYear() + dir);
schedUI.refDate = toISODate(d);
document.getElementById("print-week-ref").value = schedUI.refDate;
renderSchedule();
renderPrintSheet();
};
document.getElementById("btn-sched-prev").addEventListener("click", () => step(-1));
document.getElementById("btn-sched-next").addEventListener("click", () => step(1));
document.getElementById("btn-print-week-from-sched").addEventListener("click", () => {
document.getElementById("print-scope").value = "semana_pendientes";
document.getElementById("print-week-ref").value = schedUI.refDate;
document.getElementById("print-shift-filter").value = schedUI.shiftFilter;
document.querySelector('.tab-btn[data-tab="reportes"]').click();
renderPrintSheet();
setTimeout(() => window.print(), 150);
});
document.getElementById("novedad-form").addEventListener("submit", (e) => {
e.preventDefault();
const id = document.getElementById("novedad-edit-id").value;
const presentadorId = document.getElementById("novedad-presentador").value;
const tipo = document.getElementById("novedad-tipo").value;
const jornada = document.getElementById("novedad-jornada").value;
const fechaInicio = document.getElementById("novedad-inicio").value;
const fechaFin = document.getElementById("novedad-fin").value;
const detalle = document.getElementById("novedad-detalle").value.trim();
const auto = document.getElementById("novedad-auto-relevos").checked;
const fb = document.getElementById("novedad-form-feedback");
if (!presentadorId || !fechaInicio || !fechaFin || fechaFin < fechaInicio) {
fb.className = "feedback error"; fb.textContent = "Verifica presentador y fechas."; return;
}
const nov = { id: id || uid("n"), presentadorId, tipo, jornada, fechaInicio, fechaFin, detalle };
if (id) {
const idx = state.novedades.findIndex((x) => x.id === id);
if (idx !== -1) state.novedades[idx] = nov;
} else state.novedades.push(nov);
let created = 0;
if (auto && !id) {
let cur = fechaInicio, g = 0;
while (cur <= fechaFin && g < 60) {
const wd = weekdayNum(cur);
state.programs.forEach((pr) => {
const dias = Array.isArray(pr.dias) ? pr.dias : [];
if (pr.titularId === presentadorId && dias.includes(wd) && (jornada === "Completa" || jornada === shiftOf(pr.inicio))) {
if (!state.relevos.some((r) => r.fecha === cur && r.programaId === pr.id)) {
state.relevos.push({
id: uid("r"), fecha: cur, programaId: pr.id, inicio: pr.inicio, fin: pr.fin,
titularId: presentadorId, relevoId: "", motivo: tipo, estado: "Pendiente",
observaciones: detalle ? `Novedad: ${detalle}` : "Generado desde novedad"
});
created++;
}
}
});
cur = addDays(cur, 1); g++;
}
}
save(); document.getElementById("novedad-form").reset(); document.getElementById("novedad-edit-id").value = "";
document.getElementById("btn-cancel-novedad-edit").classList.add("hidden");
document.getElementById("novedad-form-title").textContent = "Registrar Novedad de Personal";
renderAll(); toast(created ? `Novedad guardada y ${created} relevo(s) creado(s)` : "Novedad guardada");
});
document.getElementById("btn-cancel-novedad-edit").addEventListener("click", () => {
document.getElementById("novedad-form").reset(); document.getElementById("novedad-edit-id").value = "";
document.getElementById("btn-cancel-novedad-edit").classList.add("hidden");
document.getElementById("novedad-form-title").textContent = "Registrar Novedad de Personal";
});
document.getElementById("pres-form").addEventListener("submit", (e) => {
e.preventDefault();
const id = document.getElementById("pres-edit-id").value;
const nombre = document.getElementById("pres-nombre").value.trim();
const telefono = document.getElementById("pres-telefono").value.trim();
const documento = document.getElementById("pres-documento").value.trim();
const jornada = document.getElementById("pres-jornada").value;
const estado = document.getElementById("pres-estado").value;
const fb = document.getElementById("pres-form-feedback");
if (!nombre) { fb.className = "feedback error"; fb.textContent = "El nombre es obligatorio."; return; }
if (id) {
const idx = state.presenters.findIndex((x) => x.id === id);
if (idx !== -1) state.presenters[idx] = { id, nombre, telefono, documento, jornada, estado };
} else state.presenters.push({ id: uid("p"), nombre, telefono, documento, jornada, estado });
save(); document.getElementById("pres-form").reset(); document.getElementById("pres-edit-id").value = "";
document.getElementById("pres-form-title").textContent = "Agregar o Editar Presentador";
document.getElementById("btn-save-pres").textContent = "Guardar Presentador";
document.getElementById("btn-cancel-pres-edit").classList.add("hidden");
fb.textContent = "";
renderAll(); toast("Presentador guardado");
});
document.getElementById("btn-cancel-pres-edit").addEventListener("click", () => {
document.getElementById("pres-form").reset(); document.getElementById("pres-edit-id").value = "";
document.getElementById("pres-form-title").textContent = "Agregar o Editar Presentador";
document.getElementById("btn-save-pres").textContent = "Guardar Presentador";
document.getElementById("btn-cancel-pres-edit").classList.add("hidden");
});
document.getElementById("pres-search").addEventListener("input", renderPresenters);
document.getElementById("pres-filter-shift").addEventListener("change", renderPresenters);
document.getElementById("prog-form").addEventListener("submit", (e) => {
e.preventDefault();
const id = document.getElementById("prog-edit-id").value;
const nombre = document.getElementById("prog-nombre").value.trim();
const inicio = document.getElementById("prog-inicio").value;
const fin = document.getElementById("prog-fin").value;
const titularId = document.getElementById("prog-titular").value;
const dias = Array.from(document.querySelectorAll("#prog-days input:checked")).map((c) => Number(c.value));
const fb = document.getElementById("prog-form-feedback");
if (!nombre || !inicio || !fin || !titularId || !dias.length) { fb.className = "feedback error"; fb.textContent = "Completa todos los campos y días."; return; }
if (toMins(fin) <= toMins(inicio)) { fb.className = "feedback error"; fb.textContent = "La hora de fin debe ser posterior a la de inicio."; return; }
if (durHours(inicio, fin) > MAX_LEGAL_DAILY_HOURS) {
fb.className = "feedback error"; fb.textContent = "Bloqueado (Ley Colombia): ningún programa puede durar más de 12 horas seguidas."; return;
}
const baseWeek = weekStart(toISODate(new Date()));
for (const wd of dias) {
const sampleDate = addDays(baseWeek, wd === 0 ? 6 : wd - 1);
const legal = checkLegal12h(titularId, sampleDate, inicio, fin, null, id || null);
if (!legal.ok) {
fb.className = "feedback error";
fb.textContent = `Bloqueado (Ley Colombia): ${pName(titularId)} superaría las 12h seguidas/diarias (${legal.maxHours.toFixed(1)}h).`;
return;
}
}
const obj = { id: id || uid("pr"), nombre, inicio, fin, titularId, dias };
if (id) {
const idx = state.programs.findIndex((x) => x.id === id);
if (idx !== -1) state.programs[idx] = obj;
} else state.programs.push(obj);
save(); document.getElementById("prog-form").reset(); document.getElementById("prog-edit-id").value = "";
document.getElementById("prog-form-title").textContent = "Agregar o Editar Programa";
document.getElementById("btn-cancel-prog-edit").classList.add("hidden");
fb.textContent = "";
renderAll(); toast("Programa guardado");
});
document.getElementById("btn-cancel-prog-edit").addEventListener("click", () => {
document.getElementById("prog-form").reset(); document.getElementById("prog-edit-id").value = "";
document.getElementById("prog-form-title").textContent = "Agregar o Editar Programa";
document.getElementById("btn-cancel-prog-edit").classList.add("hidden");
});
document.getElementById("btn-export-csv").addEventListener("click", exportCleanCSV);
document.getElementById("report-month").addEventListener("change", renderReports);
["print-scope", "print-week-ref", "print-shift-filter", "chk-print-pendientes", "chk-print-cubiertos", "chk-print-novedades", "chk-print-parrilla", "chk-print-equidad"]
.forEach((id) => document.getElementById(id).addEventListener("change", renderPrintSheet));
document.getElementById("btn-print-report").addEventListener("click", () => {
document.querySelector('.tab-btn[data-tab="reportes"]').click();
renderPrintSheet();
setTimeout(() => window.print(), 150);
});
document.getElementById("btn-print-report-2").addEventListener("click", () => {
renderPrintSheet();
setTimeout(() => window.print(), 80);
});
window.addEventListener("beforeprint", renderPrintSheet);
document.getElementById("btn-load-demo").addEventListener("click", () => {
askConfirm("Cargar datos de ejemplo", "<p>Se restaurarán los 34 presentadores, programas (Lunes a Domingo) y registros ficticios.</p>", [
{ label: "Cancelar", cls: "btn btn-ghost" },
{ label: "Cargar ejemplo", cls: "btn btn-primary", fn: () => { state = buildDemo(); save(); renderAll(); toast("Ejemplo cargado"); } }
]);
});
document.getElementById("btn-reset-all").addEventListener("click", () => {
askConfirm("Empezar de cero", "<p>Elige qué deseas borrar:</p>", [
{ label: "Cancelar", cls: "btn btn-ghost" },
{ label: "Solo relevos y novedades", cls: "btn btn-secondary", fn: () => { state.relevos = []; state.novedades = []; save(); renderAll(); toast("Relevos y novedades borrados"); } },
{ label: "Borrar absolutamente todo", cls: "btn btn-primary", fn: () => { state = { presenters: [], programs: [], relevos: [], novedades: [] }; save(); renderAll(); toast("Bitácora en blanco"); } }
]);
});
document.querySelectorAll("[data-close-modal]").forEach((b) => b.addEventListener("click", () => closeM(b.dataset.closeModal)));
document.querySelectorAll(".modal-bg").forEach((bg) => bg.addEventListener("click", () => bg.closest(".modal").classList.add("hidden")));
}
function renderAll() {
fillSelects();
renderAlerts();
renderBitacora();
renderSchedule();
renderNovedades();
renderPresenters();
renderPrograms();
renderReports();
updateLiveRelevoHint();
}
document.addEventListener("DOMContentLoaded", () => {
load();
updateStudioClock();
setInterval(updateStudioClock, 30000);
const todayISO = toISODate(new Date());
document.getElementById("relevo-fecha").value = todayISO;
document.getElementById("novedad-inicio").value = todayISO;
document.getElementById("novedad-fin").value = todayISO;
document.getElementById("print-week-ref").value = todayISO;
setupEvents();
renderAll();
});
})();