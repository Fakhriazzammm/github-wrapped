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
