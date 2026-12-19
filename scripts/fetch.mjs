// Ambil statistik GitHub -> docs/data.json
const login = process.env.GH_LOGIN || "Fakhriazzammm";
const token = process.env.GH_TOKEN;
const year = Number(process.env.WRAPPED_YEAR || new Date().getUTCFullYear());
if (!token) throw new Error("GH_TOKEN belum di-set");

const query = `query($login:String!,$from:DateTime!,$to:DateTime!){
  user(login:$login){
    name login bio avatarUrl followers{totalCount} following{totalCount}
    repositories(ownerAffiliations:OWNER,isFork:false,first:100,privacy:PUBLIC){
      totalCount
      nodes{ name stargazerCount languages(first:6,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}} }
    }
    contributionsCollection(from:$from,to:$to){
      totalCommitContributions totalPullRequestContributions
      totalIssueContributions totalPullRequestReviewContributions
      contributionCalendar{ totalContributions weeks{contributionDays{date contributionCount}} }
      commitContributionsByRepository(maxRepositories:100){
        repository{ nameWithOwner isPrivate } contributions{ totalCount }
      }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { login, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` } }),
});
const json = await res.json();
if (json.errors || !json.data?.user) throw new Error(JSON.stringify(json.errors || json));
const u = json.data.user;
const cc = u.contributionsCollection;

const days = cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
const today = new Date().toISOString().slice(0, 10);
const past = days.filter((d) => d.date <= today);

// streak
let longest = 0, run = 0;
for (const d of past) { run = d.contributionCount > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
let current = 0;
for (let i = past.length - 1; i >= 0; i--) {
  if (past[i].contributionCount > 0) current++;
  else if (i === past.length - 1) continue; // hari ini boleh kosong
  else break;
}

const months = Array(12).fill(0);
const dow = Array(7).fill(0);
for (const d of past) {
  const dt = new Date(d.date + "T00:00:00Z");
  months[dt.getUTCMonth()] += d.contributionCount;
  dow[dt.getUTCDay()] += d.contributionCount;
}
const MONTHS = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
const DAYS = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
const mi = months.indexOf(Math.max(...months));
const di = dow.indexOf(Math.max(...dow));
const busiest = past.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a), past[0]);

// bahasa
const langMap = {};
let stars = 0;
for (const r of u.repositories.nodes) {
  stars += r.stargazerCount;
  for (const e of r.languages.edges) {
    const l = (langMap[e.node.name] ||= { name: e.node.name, color: e.node.color || "#888", size: 0 });
    l.size += e.size;
  }
}
const langTotal = Object.values(langMap).reduce((a, b) => a + b.size, 0) || 1;
const languages = Object.values(langMap).sort((a, b) => b.size - a.size).slice(0, 5)
  .map((l) => ({ name: l.name, color: l.color, pct: Math.round((l.size / langTotal) * 100) }));

const topRepos = cc.commitContributionsByRepository
  .map((r) => ({ name: r.repository.isPrivate ? "repo privat" : r.repository.nameWithOwner, commits: r.contributions.totalCount, private: r.repository.isPrivate }))
  .sort((a, b) => b.commits - a.commits).slice(0, 5);

// persona
const persona = (() => {
  const t = cc.totalCommitContributions, pr = cc.totalPullRequestContributions, rv = cc.totalPullRequestReviewContributions;
  if (rv > t && rv > 5) return { title: "The Reviewer", desc: "Kamu lebih suka menjaga kualitas kode orang lain." };
  if (pr > t / 2 && pr > 5) return { title: "The Collaborator", desc: "Pull request adalah bahasa utamamu." };
  if (longest >= 14) return { title: "The Marathoner", desc: "Konsistensi adalah kekuatanmu." };
  if (new Set(topRepos.map((r) => r.name)).size >= 4) return { title: "The Explorer", desc: "Kamu menyentuh banyak proyek sekaligus." };
  return { title: "The Builder", desc: "Kamu membangun, satu commit demi satu commit." };
})();

const data = {
  year, generatedAt: new Date().toISOString(),
  user: { login: u.login, bio: u.bio || "", name: u.name || u.login, avatar: u.avatarUrl, followers: u.followers.totalCount, following: u.following.totalCount },
  total: cc.contributionCalendar.totalContributions,
  commits: cc.totalCommitContributions, prs: cc.totalPullRequestContributions,
  issues: cc.totalIssueContributions, reviews: cc.totalPullRequestReviewContributions,
  longestStreak: longest, currentStreak: current,
  activeDays: past.filter((d) => d.contributionCount > 0).length,
  months, monthNames: MONTHS, bestMonth: { name: MONTHS[mi], count: months[mi] },
  bestDay: { name: DAYS[di], count: dow[di] },
  busiest: { date: busiest.date, count: busiest.contributionCount },
  repos: u.repositories.totalCount, stars, languages, topRepos, persona,
  calendar: past.map((d) => [d.date, d.contributionCount]),
};
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync("docs", { recursive: true });
writeFileSync("docs/data.json", JSON.stringify(data));
console.log(JSON.stringify({ ...data, calendar: undefined }, null, 1));
