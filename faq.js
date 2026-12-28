// SolarTiers: Help & Guides page (sidebar guide, breadcrumb, shareable section links)
// Load AFTER retired-mobile.js:  <script src="faq.js"></script>
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const all=(s,r=document)=>[...r.querySelectorAll(s)];
const EASE="cubic-bezier(.22,1,.36,1)";
const DISCORD=q('a[href*="discord.gg/"]')?.href||"https://discord.gg/W3CZ8RdwPU";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

// the old Staff page is gone
q('.links [data-page="staff"]')?.remove();q("#staff")?.remove();q(".staff-admin")?.remove();

const ic=p=>`<svg class="gi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I={
 book:ic('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>'),
 ticket:ic('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M9 6v12"/>'),
 star:ic('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
 trophy:ic('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.500A3.500 3.500 0 0 0 7.500 11M17 6h3v1.500a3.500 3.500 0 0 1-3.500 3.500M12 14v4M8 21h8M10 18h4"/>'),
 layers:ic('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
 grid:ic('<rect x="3" y="3" width="7.500" height="7.500" rx="2"/><rect x="13.500" y="3" width="7.500" height="7.500" rx="2"/><rect x="3" y="13.500" width="7.500" height="7.500" rx="2"/><rect x="13.500" y="13.500" width="7.500" height="7.500" rx="2"/>'),
 user:ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),
 undo:ic('<path d="M20 11a8 8 0 1 0-2.300 5.700M20 4v7h-7"/>'),
 globe:ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
 help:ic('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 1-1 1.700M12 17h.01"/>'),
 link:ic('<path d="M10 13a5 5 0 0 0 7.070 0l3-3a5 5 0 0 0-7.070-7.070l-1.700 1.700M14 11a5 5 0 0 0-7.070 0l-3 3a5 5 0 0 0 7.070 7.070l1.700-1.700"/>'),
 out:ic('<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>'),
 dl:ic('<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19h14"/>'),
 cube:ic('<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9z"/><path d="m4 7.500 8 4.500 8-4.500M12 12v9"/>'),
 x:ic('<path d="M6 6l12 12M18 6 6 18"/>'),
 shield:ic('<path d="M12 3 4 6v6c0 5 3.500 8 8 9 4.500-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
 check:ic('<path d="m5 12.5 4.5 4.5L19 7"/>')
};

/* ===== texts: edit here ===== */
const STEPS=[
 ["Join the Discord","Open our Discord server and read the info channels."],
 ["Request a test","Tell us which mode you want to be tested in and wait for a tester."],
 ["Fight and get ranked","The result is a tier in that mode, and it appears on the leaderboard."]
];
const FAQ=[
 ["How do I get tested?",`Join our Discord and ask for a tier test in the mode you play. A tester will arrange a match, and the result decides your tier in that mode.`],
 ["Why is my name not in the list?","Only tested players appear on the leaderboard. If you have not been tested yet, ask for a test on Discord."],
 ["Can I be tested in more than one mode?",`Yes. Every mode has its own tier and every tier adds to your overall score. You can be ranked in one mode or in all ${gm.length}.`],
 ["Can my tier change?","Yes. A new test can move you up or down."],
 ["How do I compare two players?","On the Tiers page press Compare, pick two players and you will see their tiers side by side."],
 ["How do I share a player profile?","Open the profile and press Copy profile link. Download card saves the profile as an image."],
 ["Can I copy a username or UUID?","Yes. Right-click a player in the leaderboard and choose Copy Username, Copy UUID or Copy Tiers."]
];
const MOD_BASE="https://github.com/janzzz8277-cyber/SolarTagger/releases/download/v4/";
const MOD=[["26.2","SolarTagger-1.4.1-mc26.2.jar",1],["26.1","SolarTagger-1.4.1-mc26.1.jar",0],["1.21.11","SolarTagger-1.4.1-mc1.21.11.jar",0]];
const esc=v=>String(v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let TESTERS=null;
const testersHTML=()=>{
 if(TESTERS===null)return '<p class="g-mut">Loading testers...</p>';
 if(!TESTERS.length)return `<p class="g-mut">No testers are listed yet. Ask on Discord.</p>`;
 return `<div class="g-testers">${TESTERS.map(t=>`<div class="g-tester"><img src="https://mc-heads.net/avatar/${encodeURIComponent(t.uuid||t.name)}/64" alt="" width="52" height="52" loading="lazy" onerror="this.style.visibility='hidden'"><div><b>${esc(t.name)}</b>${t.region?` ${regBadge(t.region)}`:""}<div class="tm">${(t.modes||[]).map(m=>`<span title="${esc(m)}">${icon(m)}</span>`).join("")}</div></div></div>`).join("")}</div>`;
};
window.__renderTesters=list=>{if(list)TESTERS=list;const el=document.getElementById("gTesters");if(el)el.innerHTML=testersHTML()};
const dchips=a=>`<div class="dchips">${a.join("")}</div>`;
const names={1:"Gold",2:"Silver",3:"Orange",4:"Purple",5:"Green"};
const tierChips=tierOrder.filter(t=>t!=="UR").map(t=>`<span class="dchip" style="--c:${tierColor[tierNum(t)]}"><b>${t}</b>${pts[t]} pts</span>`);
const colorChips=[1,2,3,4,5].map(n=>`<span class="dchip" style="--c:${tierColor[n]}"><b>Tier ${n}</b>${names[n]}</span>`);
const ladder=tierOrder.filter(t=>t!=="UR").map(t=>`<span style="color:${tierColor[tierNum(t)]}">${t}</span>`).join(" › ");
const discordBtn=`<a class="gbtn g-discord" href="${DISCORD}" target="_blank" rel="noopener"><img class="gdi" src="discord.png" alt="" onerror="this.remove()"><span>Join Discord</span></a>`;

const SECTIONS=[
 {id:"overview",group:"GUIDES & INFO",title:"Overview",icon:"book",html:()=>`
  <div class="g-hero">
   <div class="g-hero-copy">
    <span class="g-pill">SOLARTIERS · MINECRAFT PVP TIER LIST</span>
    <h2>Welcome to SolarTiers!</h2>
    <p>A Minecraft PvP tier list with ${gm.length} modes, verified tiers and a live leaderboard.</p>
    <div class="g-actions">${discordBtn}<button type="button" class="gbtn primary" data-go="testing">${I.ticket}How to get tested</button></div>
   </div>
   <div class="g-busts" id="gBusts"></div>
  </div>
  <div class="g-cards">
   <button type="button" class="g-card" data-go="modes"><i class="g-ci">${I.grid}</i><b>PvP Gamemodes</b><span class="g-cd">${gm.join(", ")}, each with its own ladder.</span></button>
   <button type="button" class="g-card" data-go="points"><i class="g-ci">${I.star}</i><b>Points &amp; Titles</b><span class="g-cd">Tiers from HT1 to LT5 add up to a total score and a combat title.</span></button>
   <button type="button" class="g-card" data-go="profiles"><i class="g-ci">${I.user}</i><b>Player Profiles</b><span class="g-cd">Open any player to see tiers, rank and points. Share it or download a card.</span></button>
   <button type="button" class="g-card" data-go="faq"><i class="g-ci">${I.help}</i><b>FAQ</b><span class="g-cd">Quick answers about tests, tiers and the leaderboard.</span></button>
  </div>`},
 {id:"testing",group:"GUIDES & INFO",title:"Getting tested",icon:"ticket",html:()=>`
  <p>Your tiers come from tests with our testers. This is how it works:</p>
  <ol class="g-steps">${STEPS.map(([h,p])=>`<li><div><b>${h}</b><span>${p}</span></div></li>`).join("")}</ol>${discordBtn}`},
 {id:"points",group:"GUIDES & INFO",title:"Points",icon:"star",html:()=>`
  <p>Every tier is worth a fixed number of points. Your overall score is the sum of your tiers in all ${gm.length} modes, so the highest score possible is ${gm.length} × ${pts.HT1} = ${gm.length*pts.HT1} points.</p>
  ${dchips(tierChips)}
  <p>UR means unranked: you have not been tested in that mode, so it gives 0 points. Try the calculator.</p>
  <div class="g-box calc"><div class="calc-modes">${gm.map(m=>`<label class="calc-row"><span class="calc-ico">${icon(m)}</span><span class="calc-name">${m}</span><select data-calc="${m}" aria-label="${m} tier">${tierOrder.map(t=>`<option value="${t}"${t==="UR"?" selected":""}>${t==="UR"?"UR · unranked":`${t} · ${pts[t]} pts`}</option>`).join("")}</select></label>`).join("")}</div>
   <div class="calc-out"><span class="calc-label">TOTAL POINTS</span><b class="calc-pts">0</b><span class="calc-title"></span><div class="calc-track"><i></i></div><span class="calc-next"></span><button class="gbtn" type="button" data-reset>Reset</button></div></div>`},
 {id:"titles",group:"GUIDES & INFO",title:"Titles",icon:"trophy",html:()=>`
  <p>Your combat title depends on your total points and updates by itself.</p>
  <div class="g-table">${[...titles].reverse().map(([n,name])=>`<div data-title="${name}"><b>${name}</b><span>${n?`${n}+ points`:"Where everyone starts"}</span></div>`).join("")}</div>`},
 {id:"tiers",group:"GUIDES & INFO",title:"Tiers: HT and LT",icon:"layers",html:()=>`
  <p>HT is High Tier and LT is Low Tier. Inside each tier number HT sits above LT, so from best to lowest the order is:</p>
  <p class="ladder">${ladder}</p><p>Each tier number has its own color:</p>${dchips(colorChips)}
  <p>The <b>Overall</b> tab lists every player by total points. A <b>mode</b> tab shows only players who have a tier in that mode, grouped in columns from Tier 1 to Tier 5.</p>`},
 {id:"modes",group:"GUIDES & INFO",title:"Modes",icon:"grid",html:()=>`
  <p>SolarTiers ranks ${gm.length} PvP modes. Click a mode to open its ladder.</p>
  <div class="g-modes">${gm.map(m=>`<button class="g-mode" type="button" data-jump-mode="${m}"><span class="m-ico">${icon(m)}</span><span><strong>${m}</strong><small>${modeDesc[m]||"PvP ladder"}</small></span></button>`).join("")}</div>`},
 {id:"profiles",group:"GUIDES & INFO",title:"Profiles & sharing",icon:"user",html:()=>`
  <p>Click any player to open their profile: region, overall rank, total points, combat title and the tier in every mode.</p>
  <p><b>Copy profile link</b> gives a link that opens the profile directly, and in Discord it shows a card with the name, points and rank. <b>Download card</b> saves the profile as an image.</p>
  <p>Press <b>Compare</b> on the Tiers page to put two players side by side. Right-click a player to copy their username, UUID or tiers.</p>`},
 {id:"testers",group:"GUIDES & INFO",title:"Testers",icon:"shield",html:()=>`
  <p>Testers run the tier tests. Message one of them on Discord, tell them the mode and your region, and they will arrange your match.</p>
  <div id="gTesters">${testersHTML()}</div>${discordBtn}`},
 {id:"mod",group:"GUIDES & INFO",title:"SolarTagger mod",icon:"cube",html:()=>`
  <p><b>SolarTagger</b> is our Fabric mod. It shows a player's SolarTiers tier next to their name in game. Pick the file for your Minecraft version:</p>
  <div class="g-shots">${[["mod-1.jpg","In game: tier and mode icon above the player's head"],["mod-2.jpg","Mod settings menu: turn the mod, mode, tier text, name tag and tab list on or off"]].map(([f,c])=>`<figure><a href="${f}" class="g-zoom" data-zoom="${f}" aria-label="Open photo"><img src="${f}" alt="${c}" loading="lazy" decoding="async"></a><figcaption>${c}</figcaption></figure>`).join("")}</div>
  <div class="g-dl">${MOD.map(([v,f,l])=>`<div class="g-dlrow"><div><b>MC ${v}${l?'<em class="g-latest">LATEST</em>':""}</b><span>v1.4.1 · Fabric</span></div><a class="gdlbtn${l?" pri":""}" href="${MOD_BASE}${f}" download rel="noopener">${I.dl}<span>.jar</span></a></div>`).join("")}</div>
  <ol class="g-steps">${[["Install Fabric","Install Fabric Loader and Fabric API for your Minecraft version."],["Download the .jar","Use the button above that matches your version."],["Drop it in mods","Put the file into your .minecraft/mods folder and start the game."]].map(([h,p])=>`<li><div><b>${h}</b><span>${p}</span></div></li>`).join("")}</ol>`},
 {id:"retired",group:"MORE",title:"Retired tiers",icon:"undo",html:()=>`
  <p>An <b>R</b> in front of a tier, like RLT3, means the player is retired in that mode. The tier is kept and still counts towards their points, but it is greyed out because they no longer compete there.</p>`},
 {id:"regions",group:"MORE",title:"Regions",icon:"globe",html:()=>`
  <p>Every player has a small region badge next to their name: ${regions.filter(r=>r!=="Other").map(r=>`${r} (${regionFull[r]})`).join(", ")}. It shows where the player usually plays and does not change their points.</p>`},
 {id:"faq",group:"MORE",title:"FAQ",icon:"help",html:()=>`
  <div class="faq-tools"><label class="search-wrap"><img src="search.png" class="search-icon" alt=""><input class="search" id="faqSearch" placeholder="Search questions..." autocomplete="off"></label><button type="button" class="gbtn" id="faqToggle">Expand all</button></div>
  <div class="faq-list" id="faqList">${FAQ.map(([a,b],i)=>`<div class="fq"><h3><button type="button" class="fq-q" aria-expanded="false" aria-controls="fq-a${i}">${a}<span class="fq-chev"></span></button></h3><div class="fq-a" id="fq-a${i}"><div class="fq-in"><div class="fq-body">${b}</div></div></div></div>`).join("")}</div>
  <div class="faq-empty" id="faqEmpty" hidden>No answers found. <a href="${DISCORD}" target="_blank" rel="noopener">Ask on Discord</a>.</div>`}
];

/* ===== styles ===== */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#faq .guide{--ga:#a855f7;--ga2:#c084fc;--ga3:#e9d5ff;--gl:rgb(63 38 105);--gl2:rgb(95 56 168);--gline:rgb(110 64 190);--gbg:#0b0813;--gcard:#100a1c;--gcard2:#150e25;--gmut:#b4a8c8;--gdim:#8a7ba3;--gtext:#faf5ff;--gsoft:#cbbce3}
.guide{display:grid;grid-template-columns:260px minmax(0,1fr);gap:22px;align-items:start}
.gside,.gmain{border:1px solid var(--gline);border-radius:18px;background:var(--gbg)}
.gside{position:sticky;top:calc(var(--hh,72px) + 16px);max-height:calc(100vh - var(--hh,72px) - 32px);overflow-y:auto;overflow-x:hidden;padding:16px 12px;background:linear-gradient(180deg,#0e0919,#0a0711);scrollbar-width:thin;scrollbar-color:#3a2a55 transparent}
.gside h4{margin:14px 10px 8px;color:var(--gdim);font-size:11px;font-weight:800;letter-spacing:2px}
.gside h4:first-of-type{margin-top:4px}
.gside .sep{height:1px;margin:12px 8px;background:linear-gradient(90deg,transparent,var(--gl2),transparent)}
.gnav{display:flex;flex-direction:column;gap:2px}
.gnav button{position:relative;z-index:1;display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid transparent;border-radius:10px;background:transparent;color:#cfc6dd;font:inherit;font-size:14px;font-weight:700;text-align:left;cursor:pointer;transition:color .35s ${EASE},translate .45s ${EASE},background-color .35s ${EASE}}
.gnav button:hover{color:#fff;translate:3px 0;background:#ffffff08}
.gnav button:focus-visible,.gbtn:focus-visible,.g-card:focus-visible,.g-mode:focus-visible,.g-pager button:focus-visible,.fq-q:focus-visible,.gjoin:focus-visible{outline:2px solid var(--ga2);outline-offset:2px}
.gnav .gi{width:17px;height:17px;flex:none;color:var(--gdim);transition:color .35s,scale .45s ${EASE}}
.gnav button:hover .gi{color:var(--ga3);scale:1.12}
.gnav button.on{color:#fff;background:transparent;border-color:transparent}
.gnav button.on .gi{color:var(--ga2)}
.gpill{position:absolute;left:12px;right:12px;top:0;height:0;z-index:0;border:1px solid #a855f7b3;border-radius:10px;background:linear-gradient(90deg,#a855f733,#a855f712);box-shadow:0 0 26px #a855f730,inset 0 0 18px #a855f71a;pointer-events:none;transition:top .55s ${EASE},height .55s ${EASE}}
.gpill:before{content:"";position:absolute;left:-1px;top:22%;bottom:22%;width:3px;border-radius:3px;background:var(--ga2);box-shadow:0 0 12px var(--ga)}
.gjoin{display:flex;align-items:center;justify-content:center;gap:9px;margin-top:8px;padding:12px;border:1px solid var(--gl2);border-radius:10px;color:#fff;font-weight:800;font-size:14px;text-decoration:none;transition:border-color .35s,background-color .35s,translate .4s ${EASE}}
.gjoin:hover{border-color:var(--ga);background:#a855f71a;translate:0 -2px}
.gmain{--gp:clamp(16px,3vw,28px);position:relative;padding:var(--gp);min-width:0;background:linear-gradient(180deg,#0d0817,#0a0711)}
.gmain:before{content:"";position:absolute;left:24px;right:24px;top:-1px;height:1px;background:linear-gradient(90deg,transparent,var(--ga),transparent);opacity:.7}
.gcrumb{position:relative;z-index:8;display:flex;align-items:center;justify-content:flex-start;gap:12px;margin-bottom:20px}
.gcrumb>span{display:flex;align-items:baseline;gap:8px;min-width:0;color:var(--gdim);font-size:13px;font-weight:800;letter-spacing:1.5px}
.gcrumb b{color:var(--ga2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gcrumb small{padding:2px 8px;border:1px solid var(--gl);border-radius:99px;color:var(--gdim);font-size:10px;font-weight:800;letter-spacing:1px}
.gbtn{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:10px 16px;border:1px solid var(--gl2);border-radius:10px;background:#ffffff08;color:#fff;font:inherit;font-size:13px;font-weight:800;text-decoration:none;cursor:pointer;transition:background-color .35s ${EASE},border-color .35s ${EASE},translate .4s ${EASE},filter .3s}
.gbtn:hover{background:#a855f71f;border-color:var(--ga);translate:0 -2px}
.gbtn:active{translate:0 0;scale:.97}
.gbtn.primary{background:linear-gradient(180deg,#b26bff,#8b3df0);border-color:#c084fc;box-shadow:0 8px 24px #8b3df044}
.gbtn.primary:hover{filter:brightness(1.1);background:linear-gradient(180deg,#b26bff,#8b3df0)}
.gbtn .gi{width:16px;height:16px;flex:none}
.gbtn.done{border-color:#4ade80aa;color:#bbf7d0;background:#4ade8014}
.gicon{position:relative;flex:none;display:grid;place-items:center;width:34px;height:34px;padding:0;border:1px solid var(--gl2);border-radius:50%;background:#ffffff08;color:var(--ga3);cursor:pointer;transition:background-color .3s,border-color .3s,color .3s,translate .4s ${EASE}}
.gicon .gi{width:16px;height:16px}
.gicon:hover{background:#a855f722;border-color:var(--ga);translate:0 -2px}
.gicon:active{translate:0 0;scale:.94}
.gicon:after{content:attr(data-label);position:absolute;left:0;top:calc(100% + 10px);translate:0 -4px;padding:6px 11px;border:1px solid var(--gl2);border-radius:8px;background:#0e0a18;color:#fff;font-size:12px;font-weight:800;letter-spacing:0;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .2s,translate .35s ${EASE};z-index:20;box-shadow:0 8px 24px #000a}
.gicon:hover:after,.gicon:focus-visible:after,.gicon.done:after{opacity:1;translate:0 0}
.gicon.done{border-color:#4ade80aa;color:#bbf7d0;background:#4ade8014}
.g-discord{position:relative;overflow:hidden;padding:11px 20px;color:#fff;border:2px solid transparent;background:linear-gradient(#0d0914,#0d0914) padding-box,linear-gradient(110deg,#a855f7,#f3e8ff,#7c3aed,#a855f7) border-box;background-size:100% 100%,300% 100%;box-shadow:0 10px 30px #a855f730;animation:gFlow 4s linear infinite}
.g-discord:before{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,#a855f744 50%,transparent 65%);translate:-120% 0;animation:gShine 3.2s ease-in-out infinite}
.g-discord:hover{background:linear-gradient(#1a1128,#1a1128) padding-box,linear-gradient(110deg,#a855f7,#f3e8ff,#7c3aed,#a855f7) border-box;background-size:100% 100%,300% 100%;box-shadow:0 12px 40px #a855f755}
.g-discord .gdi{position:relative;width:20px;height:20px;object-fit:contain;filter:brightness(0) invert(1);animation:gWig 3.6s ease-in-out infinite}
.g-discord span{position:relative}
@keyframes gFlow{to{background-position:-300% 0}}
@keyframes gShine{0%,55%{translate:-120% 0}100%{translate:120% 0}}
@keyframes gWig{0%,86%,100%{rotate:0deg}90%{rotate:-14deg}94%{rotate:12deg}98%{rotate:-6deg}}
@keyframes gOrb{to{translate:-90px 70px;scale:1.25}}
@keyframes gFloat{50%{translate:0 -9px}}
@keyframes gDot{50%{opacity:.35;scale:.7}}
.gsec[hidden]{display:none}
.gmain:after{content:"";position:absolute;left:24px;right:24px;bottom:-1px;height:1px;background:linear-gradient(90deg,transparent,var(--ga),transparent);opacity:.45;pointer-events:none}
.gsec h2.gt{margin:0 0 16px;font-size:clamp(22px,3vw,28px);font-weight:900;letter-spacing:-.6px}
.gsec p{margin:0 0 14px;color:var(--gsoft);font-size:15px;line-height:1.75}
.gsec p b{color:var(--gtext)}
.ladder{font-weight:900;line-height:2}
.dchips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}
.dchip{padding:8px 12px;border:1px solid var(--c);border-radius:9px;background:#150f22;font-size:13px;font-weight:800;transition:background-color .35s,translate .4s ${EASE}}
.dchip:hover{translate:0 -2px;background:color-mix(in srgb,var(--c) 12%,#150f22)}
.dchip b{margin-right:6px;color:var(--c)}
.g-hero{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:10px;align-items:center;margin-bottom:16px;padding:clamp(20px,3.4vw,34px);border:1px solid var(--gl2);border-radius:18px;background:radial-gradient(60% 90% at 85% 50%,#a855f726,transparent 70%),linear-gradient(135deg,#120a22,#0c0716)}
.g-hero:before{content:"";position:absolute;right:-60px;top:-90px;width:380px;height:380px;border-radius:50%;background:radial-gradient(circle,#a855f755,transparent 70%);animation:gOrb 9s ease-in-out infinite alternate;pointer-events:none}
.g-hero:after{content:"";position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:radial-gradient(70% 90% at 25% 30%,#000,transparent);mask-image:radial-gradient(70% 90% at 25% 30%,#000,transparent);pointer-events:none}
.g-hero>*{position:relative;z-index:1}
.g-pill{display:inline-flex;align-items:center;gap:9px;margin-bottom:16px;padding:7px 14px;border:1px solid #a855f766;border-radius:99px;background:#a855f71a;font-size:11px;font-weight:900;letter-spacing:1.5px;color:var(--ga3)}
.g-pill:before{content:"";width:7px;height:7px;border-radius:50%;background:var(--ga2);box-shadow:0 0 10px var(--ga2);animation:gDot 2s ease-in-out infinite}
.g-hero h2{margin:0 0 12px;font-size:clamp(28px,4vw,40px);font-weight:900;letter-spacing:-1.2px;line-height:1.05}
.g-hero p{margin:0 0 20px;color:var(--gsoft);font-size:15px;line-height:1.7}
.g-actions{display:flex;flex-wrap:wrap;gap:10px}
.g-busts{display:flex;align-items:flex-end;justify-content:center;min-height:200px;transform:translate(calc(var(--px,0)*-12px),calc(var(--py,0)*-6px));transition:transform .5s ease-out}
.g-busts img{width:140px;height:160px;object-fit:contain;margin:0 -14px;filter:drop-shadow(0 12px 20px #000a);animation:gFloat 5s ease-in-out infinite}
.g-busts img:nth-child(2){width:190px;height:220px;z-index:1;animation-delay:-1.6s}
.g-busts img:nth-child(3){animation-delay:-3.2s}
.g-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.g-card{position:relative;overflow:hidden;isolation:isolate;display:grid;grid-template-columns:44px minmax(0,1fr);column-gap:14px;align-items:start;align-content:start;padding:18px 20px;border:1px solid var(--gl);border-radius:14px;background:var(--gcard);color:#fff;font:inherit;text-align:left;cursor:pointer;transition:border-color .45s ${EASE},background-color .45s ${EASE},translate .5s ${EASE},box-shadow .5s ${EASE}}
.g-card:hover{border-color:#a855f799;background:#a855f710;translate:0 -3px;box-shadow:0 14px 34px #0008,0 0 26px #a855f722}
.g-card:active{translate:0 0;scale:.99}
.g-card:after,.g-mode:after{content:"";position:absolute;inset:0;z-index:-1;opacity:0;transition:opacity .6s ${EASE};background:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),#a855f730,transparent 70%)}
.g-card:hover:after,.g-mode:hover:after{opacity:1}
.g-ci{grid-row:1/3;display:grid;place-items:center;width:44px;height:44px;border:1px solid #a855f755;border-radius:12px;background:linear-gradient(145deg,#a855f733,#7c3aed1a);color:var(--ga3);transition:box-shadow .45s,scale .45s ${EASE}}
.g-ci .gi{width:20px;height:20px}
.g-card:hover .g-ci{box-shadow:0 0 22px #a855f766;scale:1.06}
.g-card b{align-self:start;padding-top:2px;font-size:17px}
.g-cd{display:block;margin-top:6px;color:#b4a8c8;font-size:14px;line-height:1.6}
.g-card:before{content:"→";position:absolute;right:16px;top:16px;color:var(--ga2);font-weight:900;opacity:0;translate:-8px 0;transition:opacity .4s,translate .5s ${EASE}}
.g-card:hover:before{opacity:1;translate:0 0}
.g-testers{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin:0 0 18px}
.g-tester{display:flex;align-items:center;gap:14px;padding:14px;border:1px solid var(--gline);border-radius:14px;background:var(--gcard);transition:border-color .4s,translate .45s ${EASE}}
.g-tester:hover{border-color:var(--ga2);translate:0 -3px}
.g-tester img{flex:none;width:52px;height:52px;border-radius:10px;image-rendering:pixelated;background:var(--gcard2)}
.g-tester b{font-size:16px}.g-tester .reg{margin-left:8px;vertical-align:middle}
.g-tester .tm{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.g-tester .tm span{display:grid;place-items:center;width:26px;height:26px;border-radius:7px;background:var(--gcard2);border:1px solid var(--gl)}
.g-tester .tm img{width:18px;height:18px;border-radius:0;background:none}
.g-mut{color:var(--gdim)}
.g-shots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0 0 18px}
.g-shots figure{margin:0;border:1px solid var(--gline);border-radius:14px;background:var(--gcard);overflow:hidden;transition:border-color .4s,box-shadow .45s,translate .45s ${EASE}}
.g-shots figure:hover{border-color:var(--ga2);box-shadow:0 0 24px #a855f744;translate:0 -3px}
.g-shots a{display:block;overflow:hidden;aspect-ratio:16/9;background:var(--gbg)}
.g-shots img{display:block;width:100%;height:100%;object-fit:cover;transition:scale .6s ${EASE}}
.g-shots figure:hover img{scale:1.04}
.g-shots figcaption{padding:10px 14px;border-top:1px solid var(--gl);color:var(--gsoft);font-size:13px;line-height:1.5}
@media(max-width:700px){.g-shots{grid-template-columns:1fr}}
.g-lb{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:24px;background:rgb(6 3 12/.88);backdrop-filter:blur(6px);opacity:0;transition:opacity .3s}
.g-lb.on{opacity:1}
.g-lb img{max-width:min(1200px,100%);max-height:100%;border:0;border-radius:14px;box-shadow:none;scale:.94;transition:scale .4s cubic-bezier(.22,1,.36,1)}
.g-lb.on img{scale:1}
.g-lb button{position:absolute;top:18px;right:18px;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;border:0;background:#100a1c;color:#fff;cursor:pointer;transition:background .25s,rotate .35s}
.g-lb button:hover{background:#7c3aed;rotate:90deg}
.g-lb button .gi{width:18px;height:18px}
.g-shots a{cursor:zoom-in}
.g-dl{display:grid;margin:0 0 20px;border:1px solid var(--gline);border-radius:14px;background:var(--gcard);overflow:hidden}
.g-dlrow{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 18px;transition:background .35s}
.g-dlrow+.g-dlrow{border-top:1px solid var(--gl)}.g-dlrow:hover{background:var(--gcard2)}
.g-dlrow b{display:flex;align-items:center;gap:10px;font-size:17px}.g-dlrow span{display:block;margin-top:3px;color:var(--gdim);font-size:13px}
.g-latest{font-style:normal;padding:3px 8px;border-radius:6px;background:#a855f726;border:1px solid #a855f766;color:var(--ga3);font-size:10px;font-weight:900;letter-spacing:.08em}
.gdlbtn{flex:none;display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border:1px solid var(--gline);border-radius:10px;background:var(--gcard2);color:var(--gtext);font-weight:800;font-size:14px;text-decoration:none;transition:background .3s,border-color .3s,box-shadow .4s,translate .4s ${EASE}}
.gdlbtn .gi{width:16px;height:16px}.gdlbtn span{margin:0;color:inherit;font-size:14px}
.gdlbtn:hover{border-color:var(--ga2);box-shadow:0 0 20px #a855f755;translate:0 -2px}
.gdlbtn.pri{background:linear-gradient(145deg,#b26bff,#7c3aed);border-color:#c084fc}
@media(max-width:560px){.g-dlrow{padding:12px 14px}.g-dlrow b{font-size:15px}.gdlbtn{padding:9px 14px}}
.g-steps{position:relative;margin:0 0 18px;padding:0;list-style:none;counter-reset:s;display:grid;gap:10px}
.g-steps li{position:relative;counter-increment:s;display:flex;gap:14px;padding:14px 16px;border:1px solid var(--gl);border-radius:12px;background:var(--gcard);transition:border-color .4s,translate .45s ${EASE}}
.g-steps li:hover{border-color:#a855f799;translate:4px 0}
.g-steps li:before{content:counter(s);flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:linear-gradient(145deg,#b26bff,#7c3aed);box-shadow:0 0 16px #a855f755;font-size:13px;font-weight:900}
.g-steps li:not(:last-child):after{content:"";position:absolute;left:30px;top:100%;height:10px;width:2px;background:linear-gradient(#a855f799,transparent)}
.g-steps li>div{min-width:0;padding-top:2px}.g-steps b{display:block;margin-bottom:3px}.g-steps span{display:block;color:var(--gsoft);font-size:14px;line-height:1.6}
.g-table{border:1px solid var(--gl);border-radius:12px;overflow:hidden}
.g-table div{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--gl);border-left:3px solid transparent;background:var(--gcard);transition:background-color .35s,border-left-color .35s,padding-left .4s ${EASE}}
.g-table div:hover{background:var(--gcard2);border-left-color:var(--tc,var(--ga));padding-left:20px}
.g-table div:last-child{border-bottom:0}
.g-table b{display:inline-flex;align-items:center;gap:8px}.g-table span{color:#b4a3cf;font-size:13px;font-weight:700;text-align:right}
.g-modes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.g-mode{position:relative;overflow:hidden;isolation:isolate;display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--gl);border-radius:12px;background:var(--gcard);color:#fff;font:inherit;text-align:left;cursor:pointer;transition:border-color .4s,background-color .4s,translate .45s ${EASE}}
.g-mode:hover{border-color:var(--ga);background:#a855f712;translate:0 -2px}
.g-mode .m-ico{width:28px;height:28px;display:grid;place-items:center;flex:none}.g-mode .m-ico img{width:100%;height:100%;object-fit:contain}
.g-mode small{display:block;color:#b4a3cf;font-size:11px;font-weight:600}
.g-box{padding:16px;border:1px solid var(--gl);border-radius:14px;background:var(--gcard);display:grid;gap:14px}
.calc-modes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.calc-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid transparent;border-radius:10px;background:#150f22;transition:border-color .35s}
.calc-row:hover,.calc-row:focus-within{border-color:#a855f755}
.calc-ico{display:grid;place-items:center;flex:none;width:26px;height:26px}.calc-ico img{width:100%;height:100%;object-fit:contain}
.calc-name{flex:1;min-width:0;font-size:13px;font-weight:800}
.calc-row select{width:140px;max-width:58%;padding:8px 9px;border:1px solid #3a2a55;border-radius:8px;background:#0b0813;color:#9b88ba;font-size:13px;font-weight:800;outline:none;cursor:pointer;transition:border-color .3s}
.calc-row select:focus{border-color:var(--ga)}.calc-row option{background:#150f22;color:var(--gtext)}
.calc-out{display:flex;flex-direction:column;gap:10px;padding:18px;border:1px solid var(--gl);border-radius:12px;background:linear-gradient(135deg,#150d26,#0f0a1b)}
.calc-label{color:#b4a3cf;font-size:11px;font-weight:800;letter-spacing:1.4px}
.calc-pts{font-size:clamp(40px,7vw,54px);line-height:1;font-weight:900;letter-spacing:-2px;background:linear-gradient(180deg,#fff,#d8b4fe);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.calc-title{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:800}
.calc-track{height:8px;border-radius:99px;background:#241a35;overflow:hidden}
.calc-track i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#7c3aed,#e9d5ff);box-shadow:0 0 14px #a855f799;transition:width .8s ${EASE}}
.calc-next{color:var(--gsoft);font-size:12px;font-weight:700}.calc-out .gbtn{align-self:flex-start}
.faq-tools{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}.faq-tools .search-wrap{width:min(320px,100%)}
.faq-list{display:grid;gap:10px}
.fq{border:1px solid var(--gl);border-radius:12px;background:var(--gcard);transition:border-color .45s ${EASE},background-color .45s}
.fq:hover,.fq.open{border-color:#a855f799}.fq.open{background:var(--gcard2)}.fq h3{margin:0}
.fq-q{display:flex;align-items:center;gap:12px;width:100%;padding:16px 18px;border:0;border-radius:12px;background:transparent;color:var(--gtext);font:inherit;font-size:15px;font-weight:800;text-align:left;cursor:pointer}
.fq-chev{flex:none;width:9px;height:9px;margin-left:auto;border-right:2px solid var(--ga2);border-bottom:2px solid var(--ga2);rotate:45deg;translate:0 -2px;transition:rotate .5s ${EASE},translate .5s ${EASE}}
.fq.open .fq-chev{rotate:-135deg;translate:0 2px}
.fq-a{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .5s ${EASE},visibility 0s .5s}
.fq.open .fq-a{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .5s ${EASE},visibility 0s}
.fq-in{overflow:hidden}.fq-body{padding:0 18px 18px;color:var(--gsoft);font-size:14px;line-height:1.7}
.faq-empty{margin-top:10px;padding:24px;border:1px dashed #3a2a55;border-radius:12px;text-align:center;color:#b4a3cf}.faq-empty[hidden]{display:none}
.faq-empty a{color:var(--ga3);font-weight:800}
.g-pager{display:flex;justify-content:space-between;gap:12px;position:relative;margin-top:30px;padding-top:20px}.g-pager:before{content:"";position:absolute;left:calc(var(--gp)*-1);right:calc(var(--gp)*-1);top:0;height:1px;background:linear-gradient(90deg,var(--gline),rgb(168 85 247 / .9) 50%,var(--gline))}.g-pager>*{flex:1;min-width:0}
.g-pager button{padding:14px 18px;border:1px solid var(--gline);border-radius:12px;background:var(--gcard);color:#fff;font:inherit;text-align:left;cursor:pointer;transition:border-color .35s,background-color .35s,translate .45s ${EASE}}
.g-pager button:hover{border-color:var(--ga);background:#a855f710;translate:0 -2px}
.g-pager .next{text-align:right}
.g-pager small{display:block;margin-bottom:5px;color:var(--gdim);font-size:10px;font-weight:800;letter-spacing:1.5px}
.g-pager b{display:flex;align-items:center;gap:8px}.g-pager .next b{justify-content:flex-end}
.g-pager .arr{font-style:normal;color:var(--ga2);transition:translate .45s ${EASE}}
.g-pager .prev:hover .arr{translate:-5px 0}.g-pager .next:hover .arr{translate:5px 0}
@media(max-width:1180px){.guide{grid-template-columns:220px minmax(0,1fr);gap:16px}}
@media(max-width:1000px){
 .guide{grid-template-columns:minmax(0,1fr);gap:14px}
 .gpill{display:none}
 .gside{position:sticky;top:calc(var(--hh,72px) + 6px);z-index:6;display:flex;align-items:center;gap:8px;max-height:none;overflow-x:auto;overflow-y:hidden;padding:8px;border-radius:14px;background:#0b0813ec;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 28px),transparent)}
 .gside::-webkit-scrollbar{display:none}
 .gside h4,.gside .sep,.gjoin{display:none}
 .gnav{display:contents}
 .gnav button{flex:none;white-space:nowrap;padding:8px 14px;border:1px solid var(--gl);border-radius:99px;font-size:13px;scroll-snap-align:center}
 .gnav button:hover{translate:0 0}
 .gnav button.on{background:linear-gradient(90deg,#a855f733,#a855f71a);border-color:#a855f7b3}
 .g-hero{grid-template-columns:minmax(0,1fr)}.g-busts{min-height:170px;order:-1}
}
@media(max-width:720px){
 .gmain{border-radius:14px}
 .g-hero h2{letter-spacing:-.8px}
 .g-cards,.g-modes,.calc-modes{grid-template-columns:minmax(0,1fr)}
 .faq-tools .search-wrap{width:100%}.fq-q{padding:14px;font-size:14px}
 .g-busts img{width:110px;height:130px}.g-busts img:nth-child(2){width:150px;height:180px}
 .g-actions .gbtn{flex:1 1 150px}
 .g-table div{flex-wrap:wrap;gap:4px 12px}
}
@media(max-width:480px){
 .g-pager{flex-direction:column}
 .g-card{grid-template-columns:40px minmax(0,1fr);column-gap:12px;padding:16px}.g-ci{width:40px;height:40px}
 .calc-row select{width:132px}
 .gcrumb small{display:none}
}
@media(hover:none){
 .gnav button:hover,.g-card:hover,.g-mode:hover,.gdlbtn:hover,.g-steps li:hover,.gbtn:hover,.g-pager button:hover,.dchip:hover{translate:none}
 .g-card:hover:before{opacity:0}
}
@media(prefers-reduced-motion:reduce){
 .g-hero:before,.g-busts img,.g-discord,.g-discord:before,.g-discord .gdi,.g-pill:before{animation:none}
 .gpill,.g-busts{transition:none}
}
`}));

/* ===== page ===== */
const page=Object.assign(document.createElement("section"),{className:"page",id:"faq"});
const groups=[...new Set(SECTIONS.map(s=>s.group))];
page.innerHTML=`
 <div class="heading"><h1>HELP <span>&amp; GUIDES</span></h1></div>
 <div class="guide">
  <aside class="gside" aria-label="Guides">
   ${groups.map((g,k)=>`${k?'<div class="sep"></div>':""}<h4>${g}</h4><nav class="gnav">${SECTIONS.map((s,i)=>s.group===g?`<button type="button" data-i="${i}">${I[s.icon]}${s.title}</button>`:"").join("")}</nav>`).join("")}
   
  </aside>
  <div class="gmain">
   <div class="gcrumb"><span>GUIDES / <b id="gCrumb"></b><small id="gCount"></small></span><button type="button" class="gicon" id="gCopy" data-label="Copy guide link" aria-label="Copy guide link">${I.link}</button></div>
   ${SECTIONS.map(s=>`<section class="gsec" id="g-${s.id}" hidden>${s.id==="overview"?"":`<h2 class="gt">${s.title}</h2>`}${s.html()}</section>`).join("")}
  </div>
 </div>`;
q("main").append(page);

const gside=q(".gside",page);
const navBtns=all(".gnav button",page);
const secs=SECTIONS.map(s=>q("#g-"+s.id,page));
let cur=0;
secs.forEach((el,i)=>{
 const p=SECTIONS[i-1],n=SECTIONS[i+1];
 el.insertAdjacentHTML("beforeend",`<div class="g-pager">${p?`<button type="button" class="prev" data-go="${p.id}"><small>PREVIOUS</small><b><i class="arr">←</i>${p.title}</b></button>`:"<span></span>"}${n?`<button type="button" class="next" data-go="${n.id}"><small>NEXT</small><b>${n.title}<i class="arr">→</i></b></button>`:"<span></span>"}</div>`);
});

const slug=i=>"guide-"+SECTIONS[i].id;
const CONT=".g-cards,.g-testers,.g-steps,.g-shots,.g-dl,.g-modes,.g-table,.faq-list,.dchips,.calc-modes";
const stopAnims=el=>el.getAnimations({subtree:true}).forEach(a=>{if(a.animationName===undefined)a.cancel()});   // keep the CSS float/glow loops running
const gmain=q(".gmain",page);
function reveal(el,dir){
 el.animate([{opacity:0},{opacity:1}],{duration:380,easing:"ease-out"});
 const t=[];
 [...el.children].forEach(c=>c.matches(CONT)?t.push(...c.children):t.push(c));
 t.slice(0,18).forEach((c,k)=>c.animate([{opacity:0,translate:`${dir*12}px 10px`},{opacity:1,translate:"0 0"}],{duration:760,delay:30+k*36,easing:EASE,fill:"backwards"}));
}
/* the card grows or shrinks smoothly to the new section's height instead of jumping */
function morph(h0){
 gmain.getAnimations().forEach(a=>a.cancel());
 gmain.style.height="";gmain.style.clipPath="";
 const h1=gmain.offsetHeight;
 if(!h0||Math.abs(h1-h0)<4)return;
 gmain.style.clipPath="inset(-8px -8px 0 -8px)";
 const a=gmain.animate([{height:h0+"px"},{height:h1+"px"}],{duration:620,easing:EASE});
 const end=()=>{gmain.style.clipPath=""};
 a.onfinish=end;a.oncancel=end;
}
function centerChip(b){
 if(gside.scrollWidth<=gside.clientWidth+2)return;
 gside.scrollTo({left:b.offsetLeft-(gside.clientWidth-b.offsetWidth)/2,behavior:reduce?"auto":"smooth"});
}
let tk=0;
function show(i,{push=true,animate=true,scroll=true}={}){
 if(!(i>=0&&i<SECTIONS.length))return;
 const prev=cur,dir=i>=prev?1:-1,my=++tk,go=animate&&!reduce,h0=gmain.getBoundingClientRect().height;
 cur=i;
 navBtns.forEach((b,k)=>{b.classList.toggle("on",k===i);k===i?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")});
 const crumb=q("#gCrumb",page),label=SECTIONS[i].title.toUpperCase();
 if(crumb.textContent!==label){crumb.textContent=label;if(go)crumb.animate([{opacity:0,translate:"0 8px"},{opacity:1,translate:"0 0"}],{duration:420,easing:EASE})}
 q("#gCount",page).textContent=`${i+1} / ${SECTIONS.length}`;
 movePill();centerChip(navBtns[i]);
 const swap=()=>{
  if(my!==tk)return;
  secs.forEach(stopAnims);
  secs.forEach((el,k)=>el.hidden=k!==i);
  movePill();
  if(go){reveal(secs[i],dir);morph(h0)}
 };
 const old=secs[prev];
 if(go&&prev!==i&&old&&!old.hidden){
  stopAnims(old);
  old.animate([{opacity:1,translate:"0 0"},{opacity:0,translate:`${-dir*14}px 0`}],{duration:170,easing:"cubic-bezier(.4,0,.8,.6)",fill:"forwards"}).finished.then(swap,swap);
 }else swap();
 if(push)try{history.replaceState(null,"","#"+slug(i))}catch(e){}
 if(scroll){const t=q(".guide",page).getBoundingClientRect().top,hh=(parseInt(getComputedStyle(document.documentElement).getPropertyValue("--hh"))||72)+10;if(t<hh)scrollTo({top:scrollY+t-hh-10,behavior:reduce?"auto":"smooth"})}
}
const pill=Object.assign(document.createElement("div"),{className:"gpill"});
gside.prepend(pill);
function movePill(){
 const b=navBtns[cur];if(!b||!b.offsetHeight)return;
 const s=gside.getBoundingClientRect(),r=b.getBoundingClientRect();
 pill.style.top=r.top-s.top+gside.scrollTop+"px";pill.style.height=r.height+"px";
}
new ResizeObserver(movePill).observe(gside);
/* sticky offsets follow the real height of the site header */
const hd=q("header"),setHH=()=>document.documentElement.style.setProperty("--hh",(hd?hd.offsetHeight:72)+"px");
setHH();if(hd)new ResizeObserver(setHH).observe(hd);
/* arrow keys move through the guide list */
gside.addEventListener("keydown",e=>{
 const d=e.key==="ArrowDown"||e.key==="ArrowRight"?1:e.key==="ArrowUp"||e.key==="ArrowLeft"?-1:0;
 if(!d)return;
 const i=Math.max(0,Math.min(SECTIONS.length-1,cur+d));
 if(i===cur)return;
 e.preventDefault();show(i,{scroll:false});navBtns[i].focus({preventScroll:true});
});
document.addEventListener("pointermove",e=>{
 const c=e.target.closest?.(".g-card,.g-mode");if(!c)return;
 const r=c.getBoundingClientRect();c.style.setProperty("--mx",e.clientX-r.left+"px");c.style.setProperty("--my",e.clientY-r.top+"px");
},{passive:true});
const go=id=>show(SECTIONS.findIndex(s=>s.id===id));
navBtns.forEach(b=>b.onclick=()=>show(+b.dataset.i));
page.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)go(b.dataset.go)});
all("[data-jump-mode]",page).forEach(b=>b.onclick=()=>{nav("tiers");selectMode(b.dataset.jumpMode)});
q("#gCopy",page).onclick=async()=>{
 const b=q("#gCopy",page);
 await copyToClipboard(location.href.split("#")[0]+"#"+slug(cur));
 showToast("Guide link copied");
 b.classList.add("done");b.dataset.label="Copied!";b.innerHTML=I.check;
 clearTimeout(b._t);b._t=setTimeout(()=>{b.classList.remove("done");b.dataset.label="Copy guide link";b.innerHTML=I.link},1600);
};
show(0,{push:false,animate:false,scroll:false});
const heroEl=q(".g-hero",page);
if(heroEl&&!reduce&&matchMedia("(hover:hover)").matches){
 heroEl.addEventListener("pointermove",e=>{const r=heroEl.getBoundingClientRect();heroEl.style.setProperty("--px",((e.clientX-r.left)/r.width-.5).toFixed(3));heroEl.style.setProperty("--py",((e.clientY-r.top)/r.height-.5).toFixed(3))});
 heroEl.addEventListener("pointerleave",()=>{heroEl.style.setProperty("--px",0);heroEl.style.setProperty("--py",0)});
}

/* top players in the Overview picture */
let bustKey="";
setInterval(()=>{
 if(typeof players==="undefined"||!players.length)return;
 const top=[...players].sort((a,b)=>score(b)-score(a)).slice(0,3);
 const key=top.map(p=>p.username).join();
 if(key===bustKey)return;
 bustKey=key;
 const order=[1,0,2].filter(i=>top[i]).map(i=>top[i]);
 q("#gBusts",page).innerHTML=order.map(p=>`<img src="${bust(p.username)}" alt="${safe(p.username)}" onerror="fallback(this,this.alt)">`).join("");
},1000);

/* calculator */
const selects=all("[data-calc]",page);
const out={pts:q(".calc-pts",page),title:q(".calc-title",page),fill:q(".calc-track i",page),next:q(".calc-next",page)};
let shown=0,raf=0;
function count(to){
 cancelAnimationFrame(raf);
 const from=shown,t0=performance.now();
 (function f(t){const k=Math.min(1,(t-t0)/550);shown=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));out.pts.textContent=shown;if(k<1)raf=requestAnimationFrame(f)})(t0);
}
function calc(){
 let total=0;
 selects.forEach(s=>{total+=pts[s.value]||0;s.style.color=s.value==="UR"?"#9b88ba":tierColor[tierNum(s.value)]});
 const [min,name]=titleEntryFor(total),next=[...titles].reverse().find(([m])=>m>total);
 count(total);
 out.title.innerHTML=(window.rankIcon?rankIcon(name,20):"")+"<span>"+name+"</span>";
 if(window.rankColor)out.title.style.color=rankColor(name);
 out.fill.style.width=next?Math.round((total-min)/(next[0]-min)*100)+"%":"100%";
 out.next.textContent=next?`${next[0]-total} more points to reach ${next[1]}`:"Highest title reached";
}
selects.forEach(s=>s.onchange=calc);
q("[data-reset]",page).onclick=()=>{selects.forEach(s=>s.value="UR");calc()};
calc();
function paintTitles(){
 all(".g-table [data-title]",page).forEach(row=>{
  const name=row.dataset.title,b=q("b",row);
  if(window.rankColor){b.style.color=rankColor(name);row.style.setProperty("--tc",rankColor(name))}
  if(window.rankIcon&&!q(".ti",b))b.insertAdjacentHTML("afterbegin",rankIcon(name,18));
 });
}
paintTitles();
addEventListener("load",()=>{calc();paintTitles();window.decorateRanks?.()});

/* FAQ */
const list=q("#faqList"),empty=q("#faqEmpty"),toggle=q("#faqToggle"),cards=all(".fq",list);
cards.forEach(c=>c.dataset.text=c.textContent.toLowerCase());
const setOpen=(c,o)=>{c.classList.toggle("open",o);q(".fq-q",c).setAttribute("aria-expanded",o)};
const vis=()=>cards.filter(c=>!c.hidden);
const sync=()=>{const v=vis();toggle.textContent=v.length&&v.every(c=>c.classList.contains("open"))?"Collapse all":"Expand all";toggle.style.display=v.length?"":"none"};
list.addEventListener("click",e=>{const b=e.target.closest(".fq-q");if(!b)return;const c=b.closest(".fq");setOpen(c,!c.classList.contains("open"));sync()});
q("#faqSearch").addEventListener("input",e=>{
 const t=e.target.value.trim().toLowerCase();
 cards.forEach(c=>{const ok=!t||c.dataset.text.includes(t);c.hidden=!ok;if(ok&&t.length>1)setOpen(c,true)});
 empty.hidden=vis().length>0;sync();
});
toggle.onclick=()=>{const v=vis(),o=!v.every(c=>c.classList.contains("open"));v.forEach(c=>setOpen(c,o));sync()};
setOpen(cards[0],true);sync();

/* menu button + links like  site/#guide-points */
const link=document.createElement("button");
link.dataset.page="faq";
link.innerHTML='<img class="nav-page-icon" src="faq.png" alt="" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{textContent:\'❓\'}))">Guides';
link.onclick=()=>nav("faq");
q(".links").append(link);

const fromHash=()=>{
 const m=location.hash.match(/^#guide-(.+)$/),i=m?SECTIONS.findIndex(s=>s.id===m[1]):-1;
 if(i<0)return;
 nav("faq");show(i,{push:false,animate:false,scroll:false});
};
addEventListener("hashchange",fromHash);
fromHash();

const baseShow=showPage;
showPage=id=>{
 baseShow(id);
 if(id==="faq"){
  document.title="Guides — SolarTiers";
  requestAnimationFrame(movePill);
  if(!reduce){
   navBtns.forEach((b,k)=>b.animate([{opacity:0,translate:"-18px 0"},{opacity:1,translate:"0 0"}],{duration:600,delay:k*45,easing:EASE,fill:"backwards"}));
   q(".gcrumb",page).animate([{opacity:0,translate:"0 -10px"},{opacity:1,translate:"0 0"}],{duration:600,easing:EASE});
  }try{history.replaceState(null,"","#"+slug(cur))}catch(e){}}
 else if(location.hash.startsWith("#guide-"))try{history.replaceState(null,"",location.href.split("#")[0])}catch(e){}
};

/* ---------- loading screen: show the finished site, never the old one for a moment ---------- */
(()=>{
 const html=document.documentElement;
 if(!html.classList.contains("boot")||window.__bootManaged)return;     // the screen starts from boot-head.html in <head>
 const t0=performance.now();
 const done=()=>setTimeout(()=>{
  html.classList.add("boot-out");
  setTimeout(()=>html.classList.remove("boot","boot-out"),480);
 },Math.max(0,700-(performance.now()-t0)));
 if(document.readyState==="complete")done();else addEventListener("load",done,{once:true});
})();

/* photo viewer */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-zoom]");if(!a)return;e.preventDefault();
 const lb=document.createElement("div");lb.className="g-lb";lb.innerHTML=`<img src="${a.dataset.zoom}" alt=""><button type="button" aria-label="Close">${I.x}</button>`;
 const close=()=>{lb.classList.remove("on");document.removeEventListener("keydown",k,true);setTimeout(()=>lb.remove(),300)};
 const k=ev=>{if(ev.key==="Escape"){ev.stopPropagation();close()}};
 lb.addEventListener("click",ev=>{if(ev.target.tagName!=="IMG")close()});document.addEventListener("keydown",k,true);
 document.body.appendChild(lb);requestAnimationFrame(()=>lb.classList.add("on"))});

/* testers list from data/testers.json */
(async()=>{let list=[];
 for(const u of ["./data/testers.json","./SolarTiers/data/testers.json"]){try{const r=await fetch(u+"?t="+Math.floor(Date.now()/6e4),{cache:"no-store"});if(!r.ok)continue;const d=await r.json();const a=Array.isArray(d)?d:d.testers;if(Array.isArray(a)){list=a;break}}catch(e){}}
 window.__renderTesters(list)})();
})();
