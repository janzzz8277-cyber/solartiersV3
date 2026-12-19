// SolarTiers: Help & FAQ page (replaces the Staff page)
// Load AFTER retired-mobile.js:  <script src="faq.js"></script>
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const all=(s,r=document)=>[...r.querySelectorAll(s)];
const EASE="cubic-bezier(.22,1,.36,1)";
const DISCORD=q('a[href*="discord.gg/"]')?.href||"https://discord.gg/YrVdF6rdMa";

/* ---------- remove the old Staff page (does nothing if it is already gone) ---------- */
q('.links [data-page="staff"]')?.remove();
q("#staff")?.remove();
q(".staff-admin")?.remove();

/* =====================================================================
   CONTENT: edit the texts here
   ===================================================================== */
const STEPS=[
  ["STEP 1","Join the Discord","Open our Discord server and read the info channels."],
  ["STEP 2","Request a test","Tell us which mode you want to be tested in and wait for a tester."],
  ["STEP 3","Fight and get ranked","Your result is a tier in that mode, and it shows up on the leaderboard."]
];
const CATS=["Getting tested","Tiers & points","Using the site"];

const chips=items=>`<div class="gchips" style="margin-top:12px">${items.join("")}</div>`;
const tierChips=tierOrder.filter(t=>t!=="UR").map(t=>`<span class="gchip" style="--c:${tierColor[tierNum(t)]}"><b>${t}</b>${pts[t]} pts</span>`);
const titleChips=[...titles].reverse().map(([n,name])=>`<span class="gchip" style="--c:#facc15"><b>${name}</b>${n}+ pts</span>`);
const colorNames={1:"Gold",2:"Silver",3:"Orange",4:"Purple",5:"Green"};
const colorChips=[1,2,3,4,5].map(n=>`<span class="gchip" style="--c:${tierColor[n]}"><b>Tier ${n}</b>${colorNames[n]}</span>`);
const maxScore=gm.length*pts.HT1;

const FAQ=[
  [0,"How do I get tested?",
   `Join our Discord and ask for a tier test in the mode you play. A tester will arrange a match, and the result decides your tier in that mode.<br><a class="btn primary" href="${DISCORD}" target="_blank" rel="noopener" style="display:inline-block;text-decoration:none;margin-top:14px">JOIN DISCORD</a>`],
  [0,"Can I be tested in more than one mode?",
   `Yes. Every mode has its own tier and every tier adds to your overall score. You can be ranked in a single mode or in all ${gm.length}.`],
  [0,"Why is my name not in the list?",
   "Only tested players appear on the leaderboard. If you have not been tested yet, ask for a test on Discord."],
  [0,"Can my tier change?",
   "Yes. A new test can move you up or down. The latest changes are listed under Recent Changes on the home page."],

  [1,"What do HT and LT mean?",
   "HT is High Tier and LT is Low Tier. Inside every tier number, HT sits above LT, so the full order is HT1, LT1, HT2, LT2 and so on down to LT5."],
  [1,"How are points calculated?",
   `Every tier is worth a fixed number of points, and your overall score is the sum of your tiers in all ${gm.length} modes. Use the calculator above to try it.${chips(tierChips)}`],
  [1,"What is the highest score possible?",
   `HT1 in every mode is worth ${pts.HT1} points each, so the maximum is ${gm.length} × ${pts.HT1} = ${maxScore} points.`],
  [1,"What are the combat titles?",
   `Titles depend on your total points. The more points you have, the higher the title.${chips(titleChips)}`],
  [1,"How is the leaderboard ordered?",
   "The Overall tab lists everyone by total points, highest first. Each mode tab groups players by tier, from Tier 1 to Tier 5."],
  [1,"What does UR mean?",
   "UR means Unranked. You have not been tested in that mode yet, so it gives 0 points."],
  [1,"What does the R in front of a tier mean?",
   "R means Retired. The player keeps that tier but no longer competes in that mode, so it is shown greyed out."],
  [1,"What do the tier colors mean?",
   `Each tier number has its own color, so you can read a leaderboard at a glance.${chips(colorChips)}`],

  [2,"How do I see only one mode?",
   "Open the Tiers page and click a mode icon at the top. Players are then grouped by tier for that mode."],
  [2,"How do I compare two players?",
   "On the Tiers page press Compare, pick two players and you will see their tiers side by side."],
  [2,"How do I share a player profile?",
   "Click a player to open the profile. The address of the page now ends with their name, so you can copy that link. You can also use Download card to save the profile as an image."],
  [2,"Can I copy a username or UUID?",
   "Yes. Right-click a player in the leaderboard and choose Copy Username, Copy UUID or Copy Tiers."]
];

/* ---------- styles ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.faq-intro{margin:-8px 0 20px;max-width:640px;color:#cbbce3;font-size:14px;line-height:1.7}

/* score calculator */
.calc{margin-bottom:22px}
.calc h2 small{margin-left:10px;color:#b4a3cf;font-size:11px;font-weight:800;letter-spacing:1.2px}
.calc-grid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:16px;align-items:start}
.calc-modes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.calc-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:#150c26}
.calc-ico{display:grid;place-items:center;flex:none;width:26px;height:26px}
.calc-ico img{width:100%;height:100%;object-fit:contain}
.calc-name{flex:1;min-width:0;font-size:13px;font-weight:800}
.calc-row select{width:132px;padding:8px 9px;border:1px solid #723fb8;border-radius:8px;background:#0e081a;color:#9b88ba;font-size:13px;font-weight:800;outline:none;cursor:pointer;transition:border-color .28s ${EASE},box-shadow .28s ${EASE}}
.calc-row select:focus{border-color:var(--get-started);box-shadow:0 0 0 2px #A855F733}
.calc-row option{background:#150c26;color:#faf5ff}
.calc-out{display:flex;flex-direction:column;gap:10px;padding:18px;border:1px solid #59308f;border-radius:12px;background:#180e2b}
.calc-label{color:#b4a3cf;font-size:11px;font-weight:800;letter-spacing:1.4px}
.calc-pts{font-size:56px;line-height:1;font-weight:900;letter-spacing:-2px;color:#fff}
.calc-title{display:flex;align-items:center;gap:8px;color:#facc15;font-size:15px;font-weight:800;transition:color .5s }
.calc-track{height:8px;border-radius:99px;background:#241340;overflow:hidden}
.calc-track i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#9333ea,#e9d5ff);transition:width .7s ${EASE}}
.calc-next{color:#cbbce3;font-size:12px;font-weight:700;line-height:1.5}
.calc-out .btn{align-self:flex-start;margin-top:4px;padding:8px 14px;font-size:12px}

/* toolbar */
.faq-tools{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.faq-tools .search-wrap{width:min(320px,100%)}
.faq-tabs{display:flex;gap:8px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.faq-tabs::-webkit-scrollbar{display:none}
.faq-tabs .rchip{flex:none}
.faq-tabs .rchip small{margin-left:6px;opacity:.6;font-weight:800}
.faq-tabs .rchip,.fq-q,.faq-toggle{-webkit-tap-highlight-color:transparent;font-family:inherit}
.faq-tabs .rchip,.faq-tabs .rchip:hover,.faq-tabs .rchip:focus,.faq-tabs .rchip:active{color:#cbbce3;background-color:#150c26;outline:none}
.faq-tabs .rchip:hover{color:#fff;background-color:#241340}
.faq-tabs .rchip.on,.faq-tabs .rchip.on:hover,.faq-tabs .rchip.on:focus,.faq-tabs .rchip.on:active{color:#fff;background-color:var(--get-started)}
.faq-list,.fq,.fq-a,.fq-in,.fq-body{color-scheme:dark}
.fq-q,.fq-q:hover,.fq-q:focus,.fq-q:active{color:#faf5ff;background:transparent}
.fq-body .btn.primary,.fq-body .btn.primary:visited,.fq-body .btn.primary:hover{color:#fff}
.faq-toggle{padding:8px 14px;font-size:12px;flex:none}

/* accordion */
.faq-list{display:grid;gap:10px;margin-bottom:22px}
.fq{border:1px solid #59308f;border-radius:12px;background:#180e2b;transition:border-color .45s ${EASE},background-color .45s ${EASE}}
.fq:hover,.fq.open{border-color:#7e47c7}
.fq.open{background:#1c1033}
.fq h3{margin:0}
.fq-q{display:flex;align-items:center;gap:12px;width:100%;padding:16px 18px;border:0;border-radius:12px;background:transparent;color:#faf5ff;font-size:15px;font-weight:800;text-align:left;cursor:pointer}
.fq-q:focus-visible{outline:2px solid #c084fc;outline-offset:2px}
.fq-chev{flex:none;width:9px;height:9px;margin-left:auto;border-right:2px solid #c084fc;border-bottom:2px solid #c084fc;rotate:45deg;translate:0 -2px;transition:rotate .4s ${EASE},translate .4s ${EASE}}
.fq.open .fq-chev{rotate:-135deg;translate:0 2px}
.fq-a{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .45s ${EASE},visibility 0s .45s}
.fq.open .fq-a{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .45s ${EASE},visibility 0s}
.fq-in{overflow:hidden}
.fq-body{padding:0 18px 18px;color:#cbbce3;font-size:14px;line-height:1.7}
.faq-empty{margin-bottom:22px;padding:26px 18px;border:1px dashed #59308f;border-radius:12px;text-align:center;color:#b4a3cf;font-size:14px}
.faq-empty[hidden]{display:none}
.faq-empty a{color:#e9d5ff;font-weight:800}

.faq-more{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.faq-more h2{margin:0 0 6px}
.faq-more p{margin:0;color:#cbbce3;font-size:13px;line-height:1.6}

.fq-body{opacity:0;translate:0 -8px;transition:opacity .55s  .05s,translate .55s }
.fq.open .fq-body{opacity:1;translate:0 0}
.fq-a{transition:grid-template-rows .6s ,visibility 0s .6s}
.fq.open .fq-a{transition:grid-template-rows .6s ,visibility 0s}
.fq-chev{transition:rotate .55s ,translate .55s }
.calc-track i{transition:width .9s }
.calc-row select,.faq-tabs .rchip,.faq-toggle,.fq{will-change:auto}
@media(max-width:900px){.calc-grid{grid-template-columns:minmax(0,1fr)}}
@media(max-width:720px){
 .calc-modes{grid-template-columns:minmax(0,1fr)}
 .calc-pts{font-size:46px}
 .faq-tools .search-wrap{width:100%}
 .faq-tabs{flex:1 1 100%;order:2;margin-right:-4px}
 .faq-toggle{order:3;flex:1 1 100%;width:100%;padding:11px 14px}
 .fq-q{padding:14px;font-size:14px}
 .fq-body{padding:0 14px 16px;font-size:13px}
}
`}));

/* ---------- page ---------- */
const calcRows=gm.map(m=>`<label class="calc-row"><span class="calc-ico">${icon(m)}</span><span class="calc-name">${m}</span><select data-calc="${m}" aria-label="${m} tier">${tierOrder.map(t=>`<option value="${t}"${t==="UR"?" selected":""}>${t==="UR"?"UR · unranked":`${t} · ${pts[t]} pts`}</option>`).join("")}</select></label>`).join("");

const items=FAQ.map(([cat,question,answer],i)=>`<div class="fq" data-cat="${CATS[cat]}"><h3><button type="button" class="fq-q" id="fq-q${i}" aria-expanded="false" aria-controls="fq-a${i}">${question}<span class="fq-chev"></span></button></h3><div class="fq-a" id="fq-a${i}" role="region" aria-labelledby="fq-q${i}"><div class="fq-in"><div class="fq-body">${answer}</div></div></div></div>`).join("");

const page=Object.assign(document.createElement("section"),{className:"page",id:"faq"});
page.innerHTML=`
  <div class="heading"><h1>HELP <span>&amp; FAQ</span></h1></div>
  <p class="faq-intro">Everything about tiers, points and how to get ranked.</p>
  <div class="home-grid">${STEPS.map(([k,h,p])=>`<div class="home-card"><span class="kicker">${k}</span><h2>${h}</h2><p>${p}</p></div>`).join("")}</div>

  <div class="panel calc">
    <h2>SCORE CALCULATOR<small>PICK A TIER FOR EACH MODE</small></h2>
    <div class="calc-grid">
      <div class="calc-modes">${calcRows}</div>
      <div class="calc-out">
        <span class="calc-label">TOTAL POINTS</span>
        <b class="calc-pts">0</b>
        <span class="calc-title"></span>
        <div class="calc-track"><i></i></div>
        <span class="calc-next"></span>
        <button class="btn" type="button" data-reset>Reset</button>
      </div>
    </div>
  </div>

  <div class="faq-tools">
    <label class="search-wrap"><img src="search.png" class="search-icon" alt=""><input class="search" id="faqSearch" placeholder="Search questions..." autocomplete="off"></label>
    <div class="faq-tabs" id="faqTabs">${["All",...CATS].map((c,i)=>`<button type="button" class="rchip${i?"":" on"}" data-cat="${c}">${c}<small>${i?FAQ.filter(f=>CATS[f[0]]===c).length:FAQ.length}</small></button>`).join("")}</div>
    <button type="button" class="btn faq-toggle" id="faqToggle">Expand all</button>
  </div>
  <div class="faq-list" id="faqList">${items}</div>
  <div class="faq-empty" id="faqEmpty" hidden>No answers found. <a href="${DISCORD}" target="_blank" rel="noopener">Ask on Discord</a> and someone will help you.</div>

  <div class="panel faq-more">
    <div><h2>Still have questions?</h2><p>Ask in our Discord and someone will help you.</p></div>
    <a class="btn primary" href="${DISCORD}" target="_blank" rel="noopener" style="text-decoration:none">JOIN DISCORD</a>
  </div>`;
q("main").append(page);

/* ---------- calculator ---------- */
const selects=all("[data-calc]",page);
const out={pts:q(".calc-pts",page),title:q(".calc-title",page),fill:q(".calc-track i",page),next:q(".calc-next",page)};
let shownPts=0,ptsAnim=0;
function countTo(el,to){
  cancelAnimationFrame(ptsAnim);
  const from=shownPts,t0=performance.now(),d=550;
  (function f(t){
    const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);
    shownPts=Math.round(from+(to-from)*e);
    el.textContent=shownPts;
    if(k<1)ptsAnim=requestAnimationFrame(f);
  })(t0);
}
function calc(){
  let total=0;
  selects.forEach(s=>{
    total+=pts[s.value]||0;
    s.style.color=s.value==="UR"?"#9b88ba":tierColor[tierNum(s.value)];
  });
  const [min,name]=titleEntryFor(total);
  const next=[...titles].reverse().find(([m])=>m>total);
  countTo(out.pts,total);
  out.title.innerHTML=(window.rankIcon?rankIcon(name,20):"")+"<span>"+name+"</span>";
  if(window.rankColor)out.title.style.color=rankColor(name);
  if(next){
    out.fill.style.width=Math.round((total-min)/(next[0]-min)*100)+"%";
    out.next.textContent=`${next[0]-total} more points to reach ${next[1]}`;
  }else{
    out.fill.style.width="100%";
    out.next.textContent="Highest title reached";
  }
}
selects.forEach(s=>s.onchange=calc);
q("[data-reset]",page).onclick=()=>{selects.forEach(s=>s.value="UR");calc()};
calc();

/* ---------- accordion, search and tabs ---------- */
const list=q("#faqList"),empty=q("#faqEmpty"),toggle=q("#faqToggle");
const cards=all(".fq",list);
cards.forEach(c=>c.dataset.text=c.textContent.toLowerCase());
let cat="All",term="";

const setOpen=(card,open)=>{
  card.classList.toggle("open",open);
  q(".fq-q",card).setAttribute("aria-expanded",open);
};
const visible=()=>cards.filter(c=>!c.hidden);
function syncToggle(){
  const v=visible();
  toggle.textContent=v.length&&v.every(c=>c.classList.contains("open"))?"Collapse all":"Expand all";
  toggle.style.display=v.length?"":"none";
}
function apply(){
  const t=term.trim().toLowerCase();
  cards.forEach(c=>{
    const ok=(cat==="All"||c.dataset.cat===cat)&&(!t||c.dataset.text.includes(t));
    c.hidden=!ok;
    if(ok&&t.length>1)setOpen(c,true);
  });
  empty.hidden=visible().length>0;
  syncToggle();
}
list.addEventListener("click",e=>{
  const b=e.target.closest(".fq-q");
  if(!b)return;
  const card=b.closest(".fq");
  setOpen(card,!card.classList.contains("open"));
  syncToggle();
});
q("#faqSearch").addEventListener("input",e=>{term=e.target.value;apply()});
q("#faqTabs").addEventListener("click",e=>{
  const b=e.target.closest(".rchip");
  if(!b)return;
  cat=b.dataset.cat;
  all(".rchip",q("#faqTabs")).forEach(x=>x.classList.toggle("on",x===b));
  apply();
  const first=visible()[0];
  if(first&&!all(".fq.open",list).some(c=>!c.hidden))setOpen(first,true);
  b.blur();
  visible().forEach((c,i)=>c.animate([{opacity:0,translate:"0 16px"},{opacity:1,translate:"0 0"}],{duration:600,delay:Math.min(i,8)*45,easing:EASE,fill:"backwards"}));
  const tb=q(".faq-tools",page).getBoundingClientRect();
  if(tb.top<0||tb.top>innerHeight*.6)scrollTo({top:scrollY+tb.top-90,behavior:"smooth"});
});
toggle.onclick=()=>{
  const v=visible(),open=!v.every(c=>c.classList.contains("open"));
  v.forEach(c=>setOpen(c,open));
  syncToggle();
};
setOpen(cards[0],true);
syncToggle();

/* ---------- smooth reveal ---------- */
if("IntersectionObserver"in window&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
  const targets=[...all(".faq-intro,.home-card,.calc,.faq-tools,.fq,.faq-more",page)];
  targets.forEach(el=>el.style.opacity="0");
  const io=new IntersectionObserver(entries=>{
    let k=0;
    entries.filter(e=>e.isIntersecting).forEach(e=>{
      const el=e.target;io.unobserve(el);
      const a=el.animate([{opacity:0,translate:"0 26px"},{opacity:1,translate:"0 0"}],{duration:800,delay:Math.min(k++,6)*80,easing:EASE,fill:"both"});
      a.onfinish=()=>{el.style.opacity="";a.cancel()};
    });
  },{threshold:.05,rootMargin:"0px 0px -30px 0px"});
  targets.forEach(el=>io.observe(el));
}

/* features.js may load after this file: refresh the rank logos once everything is loaded */
addEventListener("load",()=>{calc();window.decorateRanks?.()});

/* ---------- menu button ---------- */
const link=document.createElement("button");
link.dataset.page="faq";
link.innerHTML='<img class="nav-page-icon" src="faq.png" alt="" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{textContent:\'❓\'}))">FAQ';
link.onclick=()=>nav("faq");
q(".links").append(link);

/* ---------- browser tab title ---------- */
const baseShow=showPage;
showPage=id=>{
  baseShow(id);
  if(id==="faq")document.title="FAQ — SolarTiers";
};
})();
