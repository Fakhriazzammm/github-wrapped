// docs/data.json -> docs/cards/wrapped.svg (animasi CSS, otomatis berganti kartu; aman untuk README GitHub)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const d = JSON.parse(readFileSync("docs/data.json", "utf8"));
const n = (x) => x.toLocaleString("id-ID");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const W = 900, H = 500, SEC = 4;
const C = { lime: "#d4ff3a", pink: "#ff6bb5", blue: "#2a22ff", orange: "#ff6a1f", lilac: "#c7b5ff", ink: "#0b0b0c" };
const first = d.user.name.split(" ")[0];
const mx = Math.max(...d.months);

const txt = (x, y, s, size, fill, w = 900, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" ${extra}>${esc(s)}</text>`;
const kick = (s, fill) => txt(48, 84, s.toUpperCase(), 14, fill, 600, `letter-spacing="3" font-family="ui-monospace,Menlo,monospace" opacity=".75"`);

const slides = [
  { bg: C.ink, body: `
    <circle cx="740" cy="170" r="150" fill="${C.lime}"/><rect x="560" y="230" width="110" height="110" rx="26" fill="${C.blue}" transform="rotate(14 615 285)"/>
    ${kick(`GitHub Wrapped · @${d.user.login}`, "#fff")}
    ${txt(48, 200, `${first}'s`, 96, "#fff")}${txt(48, 296, String(d.year), 96, C.lime)}${txt(48, 392, "Wrapped", 96, "#fff")}` },
  { bg: C.lime, body: `${kick("Kontribusi", C.ink)}${txt(48, 250, n(d.total), 150, C.ink)}
    ${txt(48, 330, `${n(d.commits)} commit · ${n(d.prs)} PR · ${n(d.reviews)} review`, 26, C.ink, 700)}
    ${txt(48, 380, `Aktif di ${d.activeDays} hari berbeda`, 22, C.ink, 500)}` },
  { bg: C.pink, body: `${kick("Streak terpanjang", C.ink)}${txt(48, 250, String(d.longestStreak), 190, C.ink)}
    ${txt(48, 320, "hari berturut-turut", 40, C.ink, 800)}${txt(48, 375, `Streak saat ini: ${d.currentStreak} hari`, 22, C.ink, 500)}` },
  { bg: C.lilac, body: `${kick("Bulan terbaik", C.ink)}${txt(48, 200, d.bestMonth.name, 130, C.ink)}
    ${txt(48, 250, `${n(d.bestMonth.count)} kontribusi`, 26, C.ink, 700)}
    ${d.months.map((m, i) => { const h = Math.max(4, (m / mx) * 150); return `<rect x="${48 + i * 70}" y="${440 - h}" width="52" height="${h}" rx="4" fill="${m === mx ? "#fff" : C.ink}" ${m === mx ? `stroke="${C.ink}" stroke-width="3"` : ""}/>`; }).join("")}` },
  { bg: C.orange, body: `${kick("Hari terbaik", C.ink)}${txt(48, 250, d.bestDay.name, 140, C.ink)}${txt(48, 320, `${n(d.bestDay.count)} kontribusi di hari ${d.bestDay.name}`, 26, C.ink, 700)}` },
  { bg: C.blue, body: `${kick("Bahasa teratas", "#fff")}${txt(48, 170, d.languages[0].name, 80, "#fff")}
    ${d.languages.map((l, i) => `${txt(48, 240 + i * 46, l.name, 22, "#fff", 800)}${txt(852, 240 + i * 46, l.pct + "%", 22, "#fff", 800, 'text-anchor="end"')}
      <rect x="200" y="${224 + i * 46}" width="560" height="14" rx="7" fill="#fff" opacity=".2"/><rect x="200" y="${224 + i * 46}" width="${(560 * l.pct) / 100}" height="14" rx="7" fill="${l.color === "#3178c6" ? "#fff" : l.color}"/>`).join("")}` },
  { bg: C.ink, body: `${kick(`Persona kodingmu`, "#fff")}${txt(48, 230, d.persona.title, 96, C.lime)}${txt(48, 300, d.persona.desc, 28, "#fff", 600)}
    ${txt(48, 440, "Buka versi interaktif →", 22, C.pink, 800)}` },
];

const per = 100 / slides.length;
const css = slides.map((_, i) => {
  const a = (i * per).toFixed(2), b = ((i + 1) * per - 1).toFixed(2), e = ((i + 1) * per).toFixed(2);
  const pre = Math.max(0, i * per - 0.01).toFixed(2);
  return `@keyframes s${i}{${i === 0 ? "" : `0%,${pre}%{opacity:0}`}${a}%,${b}%{opacity:1}${e}%,100%{opacity:${i === slides.length - 1 ? 1 : 0}}}.s${i}{animation:s${i} ${SEC * slides.length}s infinite}
@keyframes p${i}{0%,${pre}%{width:0}${a}%{width:0}${e}%{width:${(W - 28 - (slides.length - 1) * 6) / slides.length}px}100%{width:${i === slides.length - 1 ? (W - 28 - (slides.length - 1) * 6) / slides.length : 0}px}}.p${i}{animation:p${i} ${SEC * slides.length}s infinite linear}`;
}).join("\n");

const segW = (W - 28 - (slides.length - 1) * 6) / slides.length;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Inter','Helvetica Neue',Arial,sans-serif">
<title>${esc(d.user.name)} ${d.year} GitHub Wrapped</title>
<style>${css}</style>
<clipPath id="r"><rect width="${W}" height="${H}" rx="22"/></clipPath>
<g clip-path="url(#r)">
${slides.map((s, i) => `<g class="s${i}" ${i === 0 ? "" : 'opacity="0"'}><rect width="${W}" height="${H}" fill="${s.bg}"/>${s.body}</g>`).join("\n")}
${slides.map((_, i) => `<rect x="${14 + i * (segW + 6)}" y="16" width="${segW}" height="4" rx="2" fill="#fff" opacity=".3"/><rect class="p${i}" x="${14 + i * (segW + 6)}" y="16" height="4" rx="2" fill="#fff" width="0"/>`).join("\n")}
</g></svg>`;
mkdirSync("docs/cards", { recursive: true });
writeFileSync("docs/cards/wrapped.svg", svg);
console.log("cards ok", svg.length);

// ---------- Kartu statis gaya "bento" untuk README: hero.svg + stats.svg ----------
{
  const CW = 640, P = 24;
  const mono = `font-family="ui-monospace,Menlo,monospace"`;
  const lab = (x, y, s, f) => txt(x, y, s.toUpperCase(), 12, f, 600, `letter-spacing="2" ${mono} opacity=".7"`);
  const topbar = (filled) => Array.from({ length: 2 }, (_, i) => {
    const w = (CW - 2 * P - 8) / 2, x = P + i * (w + 8);
    return `<rect x="${x}" y="18" width="${w}" height="4" rx="2" fill="#fff" opacity="${i < filled ? 1 : 0.28}"/>`;
  }).join("");
  const wrap = (h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW} ${h}" width="${CW}" height="${h}" font-family="'Inter','Helvetica Neue',Arial,sans-serif"><clipPath id="c"><rect width="${CW}" height="${h}" rx="26"/></clipPath><g clip-path="url(#c)"><rect width="${CW}" height="${h}" fill="${C.ink}"/>${body}</g></svg>`;
  const sparkle = (cx, cy, r, f) => `<path d="M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z" fill="${f}"/>`;

  const bioRaw = d.user.bio.split("•").slice(0, 2).map((x) => x.trim()).join(" · ").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, "").trim();
  const bio = bioRaw || `Developer · ${d.languages[0].name} · ${n(d.commits)} commit di ${d.year}`;
  const hero = wrap(520, `${topbar(1)}
    <circle cx="500" cy="150" r="104" fill="${C.lime}"/>
    <rect x="360" y="190" width="92" height="92" rx="22" fill="${C.blue}" transform="rotate(14 406 236)"/>
    <path d="M470 330Q470 232 566 232Q612 232 612 262L612 330Z" fill="${C.pink}" transform="translate(0 20)"/>
    ${sparkle(556, 210, 18, "#fff")}
    ${lab(P + 8, 72, `GitHub Wrapped · @${d.user.login}`, "#fff")}
    ${txt(P + 8, 190, `${first}'s`, 92, "#fff")}${txt(P + 8, 285, String(d.year), 92, C.lime)}${txt(P + 8, 380, "Wrapped", 92, "#fff")}
    ${txt(P + 8, 430, (bio.length > 56 ? bio.slice(0, 55).replace(/\s+\S*$/, "") + "…" : bio), 17, "#fff", 600)}
    ${txt(P + 8, 472, `GitHub · ${n(d.repos)} repo publik · ${n(d.user.followers)} pengikut`, 13, "#9aa4ff", 600, 'text-decoration="underline"')}`);

  const colW = 352, col2 = 224, g = 16;
  const barsW = 150, bx = P + colW - 14 - barsW;
  const bars = d.months.map((m, i) => { const h = Math.max(3, (m / mx) * 80); const w = barsW / 12 - 3; return `<rect x="${bx + i * (barsW / 12)}" y="${196 - h}" width="${w}" height="${h}" rx="2" fill="${C.ink}" opacity="${m === mx ? 1 : 0.55}"/>`; }).join("");
  const mlabels = d.monthNames.map((m, i) => `<text x="${bx + i * (barsW / 12) + (barsW / 12 - 3) / 2}" y="212" font-size="8" fill="${C.ink}" text-anchor="middle" ${mono} opacity=".6">${m[0]}</text>`).join("");
  const tw = (592 - 2 * g) / 3;
  const tile = (x, y, w, h, fill, color, l, big, bigSize, subt) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${fill}"/>${lab(x + 18, y + 30, l, color)}${txt(x + 18, y + h - 52, big, bigSize, color)}${txt(x + 18, y + h - 22, subt.toUpperCase(), 10, color, 600, `letter-spacing="1.5" ${mono} opacity=".7"`)}`;
  let lx = P; const total = d.languages.reduce((a, l) => a + l.pct, 0) || 1;
  const segs = d.languages.map((l) => { const w = (592 * l.pct) / total; const r = `<rect x="${lx}" y="536" width="${w}" height="16" fill="${l.color === "#3178c6" ? "#d4ff3a" : l.color}"/>`; lx += w; return r; }).join("");
  const legend = d.languages.slice(0, 4).map((l, i) => `${txt(P + i * 148, 590, `${l.name} ${l.pct}%`, 13, "#fff", 700)}`).join("");

  const stats = wrap(660, `${topbar(2)}
    <rect x="${P}" y="40" width="${colW}" height="236" rx="20" fill="${C.lime}"/>
    ${lab(P + 18, 70, "Contributions", C.ink)}${txt(P + 18, 150, n(d.total), 58, C.ink)}${txt(P + 18, 252, `${n(d.commits)} COMMIT`, 11, C.ink, 600, `letter-spacing="1.5" ${mono} opacity=".7"`)}
    <g transform="translate(0 36)">${bars}${mlabels}</g>
    <rect x="${P + colW + g}" y="40" width="${col2}" height="236" rx="20" fill="${C.pink}"/>
    ${lab(P + colW + g + 18, 70, "Longest streak", C.ink)}${txt(P + colW + g + 18, 170, String(d.longestStreak), 110, C.ink)}${txt(P + colW + g + 18, 208, "days in a row", 20, C.ink, 500)}${txt(P + colW + g + 18, 256, `CURRENT STREAK: ${d.currentStreak} DAYS`, 10, C.ink, 600, `letter-spacing="1.5" ${mono} opacity=".7"`)}
    ${tile(P, 292, tw, 200, C.lilac, C.ink, "Best month", d.bestMonth.name, 62, `${n(d.bestMonth.count)} contributions`)}
    ${tile(P + tw + g, 292, tw, 200, C.orange, C.ink, "Best day", d.bestDay.name, d.bestDay.name.length > 4 ? 50 : 62, `${n(d.bestDay.count)} on ${d.bestDay.name}`)}
    <rect x="${P + 2 * (tw + g)}" y="292" width="${tw}" height="200" rx="20" fill="${C.blue}"/>${sparkle(P + 2 * (tw + g) + tw - 30, 326, 14, C.lime)}
    ${lab(P + 2 * (tw + g) + 18, 322, "Pull requests", "#fff")}${txt(P + 2 * (tw + g) + 18, 440, n(d.prs), 62, "#fff")}${txt(P + 2 * (tw + g) + 18, 470, `${d.activeDays} ACTIVE DAYS`, 10, "#fff", 600, `letter-spacing="1.5" ${mono} opacity=".7"`)}
    ${lab(P, 520, "Top languages", "#fff")}${txt(P + 592, 524, d.languages[0].name, 26, "#fff", 900, 'text-anchor="end"')}
    <clipPath id="lb"><rect x="${P}" y="536" width="592" height="16" rx="8"/></clipPath><g clip-path="url(#lb)">${segs}</g>${legend}
    ${txt(P, 636, `Persona: ${d.persona.title}`, 14, C.lime, 700)}`);
  writeFileSync("docs/cards/hero.svg", hero);
  writeFileSync("docs/cards/stats.svg", stats);
  console.log("bento ok");
}
