// SolarTiers: makes one small page per player, so a shared link shows a preview card
// (title, points, rank and the player's picture) in Discord and other apps.
//
// Reads  data/players.json  (or SolarTiers/data/players.json)
// Writes p/<Username>/index.html   (the folder p/ is rebuilt every time)
//
// Run by GitHub Actions (see .github/workflows/player-pages.yml). No packages needed.
const fs=require("fs");
const path=require("path");

const CANDIDATES=[process.env.PLAYERS_FILE,"data/players.json","SolarTiers/data/players.json"].filter(Boolean);
const DATA=CANDIDATES.find(f=>fs.existsSync(f));
if(!DATA){console.error("players.json not found. Looked in: "+CANDIDATES.join(", "));process.exit(1)}
const OUT=process.env.OUT_DIR||"p";
const SITE=(process.env.SITE_URL||"https://janzzz8277-cyber.github.io/solartiersV3").replace(/\/+$/,"");

// same point table as the site
const PTS={HT1:60,LT1:45,HT2:30,LT2:20,HT3:10,LT3:6,HT4:4,LT4:3,HT5:2,LT5:1,UR:0};
const score=p=>Object.values(p.rankings||{}).reduce((a,t)=>a+(PTS[t]||0),0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const raw=JSON.parse(fs.readFileSync(DATA,"utf8"));
const players=Array.isArray(raw)?raw:raw.players;
if(!Array.isArray(players))throw new Error("players.json has no players list");

const ranked=[...players].sort((a,b)=>score(b)-score(a));   // stable, same order as the site
const rankOf=new Map(ranked.map((p,i)=>[p.username,i+1]));

fs.rmSync(OUT,{recursive:true,force:true});
fs.mkdirSync(OUT,{recursive:true});

let made=0;const skipped=[];const used=new Set();
for(const p of players){
  const name=String(p.username||"");
  // unusual names: no page. Also skip names that only differ by upper/lower case (they would clash on Windows/macOS)
  if(!/^[A-Za-z0-9_.-]{1,32}$/.test(name)||/^\.+$/.test(name)||used.has(name.toLowerCase())){skipped.push(name);continue}
  used.add(name.toLowerCase());

  const title=`${name} | ${score(p)} PTS | #${rankOf.get(name)}`;
  const desc=`View ${name}'s tiers on SolarTiers.`;
  const image=`https://render.crafty.gg/3d/bust/${encodeURIComponent(p.uuid||name)}`;
  const pageUrl=`${SITE}/p/${encodeURIComponent(name)}/`;
  const target=`${SITE}/#${encodeURIComponent(name)}`;

  const html=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#A855F7">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SolarTiers">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(pageUrl)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<meta http-equiv="refresh" content="1;url=${esc(target)}">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07050c;color:#faf5ff;font:16px system-ui,sans-serif}a{color:#c084fc}</style>
</head>
<body>
<p>Opening <a href="${esc(target)}">${esc(name)}'s profile</a>...</p>
<script>location.replace(${JSON.stringify(target)})</script>
</body>
</html>
`;
  const dir=path.join(OUT,name);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"index.html"),html);
  made++;
}
console.log(`Made ${made} player pages in ${OUT}/ for ${SITE} (data: ${DATA})`);
if(skipped.length)console.log("Skipped (unusual or duplicate names):",skipped.join(", "));
