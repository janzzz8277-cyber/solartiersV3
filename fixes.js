// SolarTiers fixes. Load LAST, right before </body>:  <script src="fixes.js"></script>
(()=>{
const EASE="cubic-bezier(.22,1,.36,1)";
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
/* no player photos on the Discord card and the Guides overview */
.g-busts{display:none!important}
.g-hero{grid-template-columns:minmax(0,1fr)!important}
/* the old, shorter Tiers animations are replaced below */
#content .overall-card,#content .col{animation:none!important}
/* small Previous / Next buttons in Guides */
.g-pager{flex-direction:row!important;flex-wrap:wrap}
.g-pager>*{flex:0 1 auto!important}
.g-pager button{padding:11px 16px;border-radius:10px}
.g-pager .next{margin-left:auto}
.g-pager small{display:none}
`}));

/* ===== Discord page: remove repeated cards ===== */
const discord=document.getElementById("discord");
function dedupe(){
  if(!discord)return;
  [discord,...discord.querySelectorAll("div,section,ul")].forEach(box=>{
    if(!discord.contains(box))return;
    const seen=new Set();
    [...box.children].forEach(el=>{
      const text=el.textContent.replace(/\s+/g," ").trim();
      if(text.length<25)return;
      seen.has(text)?el.remove():seen.add(text);
    });
  });
}
if(discord){
  new MutationObserver(dedupe).observe(discord,{childList:true,subtree:true});
  dedupe();
}

/* ===== Tiers: the same smooth animation as in Guides ===== */
const content=document.getElementById("content");
const label=document.getElementById("boardlabel");
const board=content?.closest(".board");
if(!content||!board||reduce)return;
let last="",height=0;
function reveal(){
  if(!content.offsetWidth)return;
  const key=label.textContent;
  if(key===last)return;          // typing in search does not replay it
  last=key;
  const items=content.querySelectorAll(".overall-card,.colhead,.pcard");
  [label,...[...items].slice(0,24)].forEach((el,k)=>el.animate(
    [{opacity:0,translate:"12px 10px"},{opacity:1,translate:"0 0"}],
    {duration:760,delay:30+k*36,easing:EASE,fill:"backwards"}));
  const h=board.offsetHeight;
  if(height&&Math.abs(h-height)>4){
    board.style.clipPath="inset(-8px -8px 0 -8px)";
    const a=board.animate([{height:height+"px"},{height:h+"px"}],{duration:620,easing:EASE});
    a.onfinish=a.oncancel=()=>{board.style.clipPath=""};
  }
  height=h;
}
new MutationObserver(reveal).observe(content,{childList:true});
new ResizeObserver(()=>{if(content.offsetWidth&&label.textContent===last&&!board.getAnimations().length)height=board.offsetHeight}).observe(board);
const base=showPage;
showPage=id=>{base(id);if(id==="tiers"){last="";height=0;requestAnimationFrame(reveal)}};
})();

// ===== slow, soft hover animations (change .8s to make them faster or slower) =====
(()=>{
const E=".8s cubic-bezier(.22,1,.36,1)";
const cards=".home-card,.home-mode-btn,.champ,.g-card,.g-mode,.fx-card";
const rows=".overall-card,.pcard,.rest-row,.g-table div,.fq";
const buttons=".btn,.login,.links button,.mode,.rchip,.dc-chip,.gbtn,.g-pager button";
const each=(list,s)=>list.split(",").map(x=>x+s).join(",");
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
@media(hover:hover){
${cards},${rows},${buttons}{transition:translate ${E},scale ${E},background-color ${E},border-color ${E},box-shadow ${E},color ${E},filter ${E}!important}
${each(cards,":hover")}{translate:0 -6px!important;border-color:#c084fc!important;box-shadow:0 18px 40px #0008,0 0 34px #a855f755!important}
${each(rows,":hover")}{translate:6px 0!important;filter:brightness(1.18)}
${each(buttons,":hover")}{translate:0 -3px!important;filter:brightness(1.12)}
.home-mode-btn .m-ico,.mode .ico,.champ .m,.g-ci,.nav-page-icon,.overall-avatar,.pskin,.step img{transition:scale ${E},rotate ${E}!important}
.home-mode-btn:hover .m-ico,.mode:hover .ico,.champ:hover .m,.g-card:hover .g-ci,.overall-card:hover .overall-avatar,.pcard:hover .pskin{scale:1.08}
}
@media(prefers-reduced-motion:reduce){${cards},${rows},${buttons}{transition:none!important}}
`}));
// the Discord feature cards get the same effect
document.querySelectorAll("#discord h2,#discord h3,#discord h4,#discord b,#discord strong").forEach(t=>{
  if(!t.closest(".dc-card,.visual-page"))t.parentElement.classList.add("fx-card");
});
})();

// ===== Guides: a proper Share button on the right =====
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.links button:hover .nav-page-icon{rotate:none!important;scale:1!important}
#faq .gcrumb{justify-content:space-between}
#faq #gCopy{width:auto;height:38px;display:inline-flex;align-items:center;gap:8px;padding:0 18px;border-radius:99px;border:1px solid #c084fc88;background:linear-gradient(135deg,#a855f733,#7c3aed1f);color:#fff;box-shadow:0 0 18px #a855f72e;transition:translate .6s cubic-bezier(.22,1,.36,1),box-shadow .6s,background-color .6s,border-color .6s}
#faq #gCopy:after{content:"Share";position:static;opacity:1;translate:none;padding:0;border:0;background:none;box-shadow:none;color:inherit;font-size:13px;font-weight:800}
#faq #gCopy:hover{translate:0 -2px;border-color:#e9d5ff;box-shadow:0 8px 26px #a855f766}
#faq #gCopy.done{border-color:#4ade80aa;background:#4ade801f;color:#bbf7d0}
#faq #gCopy.done:after{content:"Link copied"}
`}));

// ===== brand new Home: search first, then stats, modes, top 5, Discord =====
(()=>{
const home=document.getElementById("home");
if(!home)return;
const INVITE="https://discord.gg/W3CZ8RdwPU";
const E="cubic-bezier(.22,1,.36,1)";
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#home>:not(#nh){display:none!important}
#nh{max-width:980px;margin:0 auto}
.nh-hero{text-align:center;padding:clamp(34px,8vw,90px) 0 44px}
.nh-hero h1{font-size:clamp(44px,10vw,104px);letter-spacing:-.04em;line-height:.95;margin:0 0 18px}
#nh .nh-hero h1 span{background:linear-gradient(90deg,#fde047,#f97316);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none}
.nh-hero p{color:#cbbce3;font-size:16px;margin:0 0 30px}
.nh-find{position:relative;max-width:520px;margin:0 auto}
.nh-find input{width:100%;padding:18px 24px;border-radius:99px;border:1px solid #7e47c7;background:#120a21;color:#fff;font:700 15px Inter,sans-serif;outline:none;transition:box-shadow .6s,border-color .6s}
.nh-find input:focus{border-color:#fbbf24;box-shadow:0 0 34px #f59e0b44}
.nh-results{position:absolute;left:0;right:0;top:calc(100% + 8px);z-index:5;background:#120a21;border:1px solid #582d8c;border-radius:18px;overflow:hidden;text-align:left}
.nh-results:empty{display:none}
.nh-results button,.nh-row{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;border:0;background:none;color:#fff;font:700 14px Inter,sans-serif;text-align:left;cursor:pointer}
.nh-results button{padding:13px 22px}.nh-results button:hover{background:#2b174a}
.nh-stats{display:flex;justify-content:center;flex-wrap:wrap;gap:clamp(28px,8vw,90px);padding:22px 0;border-block:1px solid #381e5c;text-align:center}
.nh-stats b{display:block;font-size:34px;font-weight:900}.nh-stats small{color:#b4a3cf;font-weight:700}
#nh h2{font-size:20px;margin:46px 0 16px}
.nh-modes{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.nh-modes button{display:grid;justify-items:center;gap:12px;padding:24px 8px;border:1px solid #381e5c;border-radius:18px;background:#120a21;color:#fff;font:800 14px Inter,sans-serif;cursor:pointer}
.nh-modes img{width:44px;height:44px;object-fit:contain}
.nh-row{padding:16px 6px;border-bottom:1px solid #381e5c;transition:translate .8s ${E},background-color .8s}
.nh-row:hover{translate:8px 0;background:#ffffff08}
.nh-row i{width:34px;font-size:20px;font-weight:900;color:#fbbf24}.nh-row span{flex:1}.nh-row small{color:#b4a3cf}
.nh-join{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;margin-top:46px;padding:28px;border-radius:22px;background:linear-gradient(120deg,#3b1675,#1a0f30)}
.nh-join b{font-size:20px}
.nh-podium{display:flex;justify-content:center;align-items:flex-end;gap:14px;margin-bottom:18px}
.nh-place{flex:1;max-width:240px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0;border:0;background:none;color:#fff;font:800 15px Inter,sans-serif;cursor:pointer;min-width:0}
.nh-place img{height:200px;max-width:100%;object-fit:contain;filter:drop-shadow(0 14px 18px #000a);transition:translate .8s ${E},scale .8s ${E}}
.nh-place:hover img{translate:0 -10px;scale:1.05}
.nh-place strong{max-width:100%;overflow:hidden;text-overflow:ellipsis}.nh-place small{color:#b4a3cf}
.nh-place span{width:100%;height:70px;display:grid;place-items:center;border-radius:16px 16px 0 0;font-size:34px;font-weight:900;color:#160c26;background:linear-gradient(#cbd5e1,#47556955)}
.nh-place.p1 span{height:110px;background:linear-gradient(#fde047,#a1620755)}.nh-place.p3 span{height:48px;background:linear-gradient(#fb923c,#7c2d1255)}
@media(max-width:640px){.nh-place img{height:130px}.nh-modes{grid-template-columns:repeat(2,1fr)}}
`}));
const box=Object.assign(document.createElement("div"),{id:"nh"});
box.innerHTML=`
 <div class="nh-hero"><h1>SOLAR<span>TIERS</span></h1></div>
 <div class="nh-stats"></div>
 <h2>Choose a mode</h2>
 <div class="nh-modes">${gm.map(m=>`<button type="button" class="fx-card" data-m="${m}">${icon(m)}${m}</button>`).join("")}</div>
 <h2>Top players</h2><div class="nh-podium"></div><div class="nh-top"></div>
 <div class="nh-join"><b>Want a tier of your own? Get tested on Discord.</b><a class="btn primary" href="${INVITE}" target="_blank" rel="noopener">Join Discord</a></div>`;
home.prepend(box);
const q=s=>box.querySelector(s);
const ranked=()=>[...players].sort((a,b)=>score(b)-score(a));
box.addEventListener("click",e=>{
 const p=e.target.closest("[data-p]"),m=e.target.closest("[data-m]");
 if(p)openProfile(p.dataset.p);
 if(m){nav("tiers");selectMode(m.dataset.m)}
});
let key="";
function paint(){
 const list=ranked(),k=list.map(p=>p.username+score(p)).join();
 if(k===key)return;key=k;
 const tiers=list.reduce((n,p)=>n+Object.values(p.rankings||{}).filter(t=>t!=="UR").length,0);
 q(".nh-stats").innerHTML=[[list.length,"ranked players"],[tiers,"tiers earned"],[gm.length,"PvP modes"]].map(([n,l])=>`<div><b>${n}</b><small>${l}</small></div>`).join("");
 q(".nh-podium").innerHTML=[1,0,2].filter(i=>list[i]).map(i=>{const p=list[i];return `<button type="button" class="nh-place p${i+1}" data-p="${safe(p.username)}">
   <img src="${bust(p.username)}" alt="${safe(p.username)}" data-n="${safe(p.username)}" onerror="fallback(this,this.dataset.n)">
   <strong>${safe(p.username)}</strong><small>${score(p)} pts</small><span>${i+1}</span></button>`}).join("");
 q(".nh-top").innerHTML=list.slice(3,8).map((p,i)=>`<button type="button" class="nh-row" data-p="${safe(p.username)}"><i>${i+4}</i><span>${safe(p.username)}</span><small>${safe(titleOf(p))} · ${score(p)} pts</small></button>`).join("");
}
paint();setInterval(paint,1000);
[...box.children].forEach((el,i)=>el.animate([{opacity:0,translate:"0 18px"},{opacity:1,translate:"0 0"}],{duration:900,delay:700+i*90,easing:E,fill:"backwards"}));
})();

// ===== tier list info on Home: best in each mode + points per tier =====
(()=>{
const root=document.getElementById("nh");
if(!root)return;
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.nh-best{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.nh-best button{display:flex;align-items:center;gap:14px;padding:12px 16px;border:1px solid #381e5c;border-radius:16px;background:#120a21;color:#fff;font:800 14px Inter,sans-serif;text-align:left;cursor:pointer}
.nh-best .mi{width:30px;height:30px;flex:none}.nh-best .mi img{width:100%;height:100%;object-fit:contain}
.nh-best span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.nh-best small{display:block;color:#b4a3cf}
.nh-best .sk{width:48px;height:48px;object-fit:contain}
.nh-pts{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.nh-pts div{padding:12px;border:1px solid var(--c);border-radius:12px;background:#120a21;text-align:center;font-weight:700}
.nh-pts b{display:block;color:var(--c);font-size:18px}
@media(max-width:640px){.nh-best{grid-template-columns:1fr}}
`}));
const box=document.createElement("div");
box.innerHTML=`<h2>Best in each mode</h2><div class="nh-best"></div>
 <h2>Points per tier</h2><div class="nh-pts">${tierOrder.filter(t=>t!=="UR").map(t=>`<div style="--c:${tierColor[tierNum(t)]}"><b>${t}</b>${pts[t]} pts</div>`).join("")}</div>`;
root.insertBefore(box,root.querySelector(".nh-join"));
let key="";
function paint(){
 const k=JSON.stringify(players.map(p=>[p.username,p.rankings]));
 if(k===key)return;key=k;
 box.querySelector(".nh-best").innerHTML=gm.map(m=>{
  const p=players.filter(x=>tierNum(x.rankings?.[m])).sort((a,b)=>tierOrder.indexOf(a.rankings[m])-tierOrder.indexOf(b.rankings[m])||score(b)-score(a))[0];
  if(!p)return `<button type="button" data-m="${m}"><i class="mi">${icon(m)}</i><span>${m}<small>No ranked player yet</small></span></button>`;
  return `<button type="button" data-p="${safe(p.username)}"><i class="mi">${icon(m)}</i><span>${safe(p.username)}<small>${m} · ${p.rankings[m]}</small></span><img class="sk" src="${bust(p.username)}" alt="" data-n="${safe(p.username)}" onerror="fallback(this,this.dataset.n)"></button>`;
 }).join("");
}
paint();setInterval(paint,1000);
})();

// ===== no tilting anywhere + extra effects and sections =====
(()=>{
const E="cubic-bezier(.22,1,.36,1)";
const cards=".home-card,.champ,.g-card,.g-mode,.dc-card,.fx-card,.overall-card,.pcard,.board,.visual-page,.mode,.btn,.links button,.nh-best button,.nh-modes button";
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
body :not(#boot *):hover{rotate:none!important}
${cards}{transform:none!important;rotate:none!important}
body:after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(#a855f714 1px,transparent 1px),linear-gradient(90deg,#a855f714 1px,transparent 1px);background-size:48px 48px;mask-image:radial-gradient(70% 70% at 50% 40%,#000,transparent);-webkit-mask-image:radial-gradient(70% 70% at 50% 40%,#000,transparent);animation:xGrid 14s linear infinite}
body{isolation:isolate}
@keyframes xGrid{to{background-position:48px 48px}}
.x-bar{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:left;scale:0 1;z-index:60;background:linear-gradient(90deg,#7c3aed,#fbbf24)}
.x-up{position:fixed;right:20px;bottom:20px;z-index:40;width:46px;height:46px;border-radius:50%;border:1px solid #a855f7;background:#1a0f30;color:#fff;font-size:20px;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .5s}
.x-up.on{opacity:1;pointer-events:auto}
.x-run{overflow:hidden;margin-top:30px;mask-image:linear-gradient(90deg,transparent,#000 15%,#000 85%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 15%,#000 85%,transparent)}
.x-run div{display:flex;width:max-content;animation:xRun 24s linear infinite}
.x-run span{padding-right:44px;font-size:22px;font-weight:900;color:#7e63a8;text-transform:uppercase;white-space:nowrap}
@keyframes xRun{to{translate:-50% 0}}
.x-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.x-steps div{padding:22px;border:1px solid #381e5c;border-radius:18px;background:#120a21}
.x-steps i{display:block;font-size:34px;font-weight:900;color:#a855f7}
.x-steps p,.x-faq p{color:#cbbce3;line-height:1.6;margin:8px 0 0}
.x-faq details{padding:16px 20px;margin-bottom:8px;border:1px solid #381e5c;border-radius:14px;background:#120a21}
.x-faq summary{font-weight:800;cursor:pointer}
@media(max-width:700px){.x-steps{grid-template-columns:1fr}}
`}));

// scroll progress line and back-to-top button
const bar=Object.assign(document.createElement("div"),{className:"x-bar"});
const up=Object.assign(document.createElement("button"),{className:"x-up",type:"button",textContent:"↑"});
up.setAttribute("aria-label","Back to top");
up.onclick=()=>scrollTo({top:0,behavior:"smooth"});
document.body.append(bar,up);
addEventListener("scroll",()=>{
  const max=document.documentElement.scrollHeight-innerHeight;
  bar.style.scale=(max>0?scrollY/max:0)+" 1";
  up.classList.toggle("on",scrollY>400);
},{passive:true});

const root=document.getElementById("nh");
if(!root)return;

// moving line of mode names under the title
const run=Object.assign(document.createElement("div"),{className:"x-run"});
run.setAttribute("aria-hidden","true");
run.innerHTML=`<div>${[...gm,...gm].map(m=>`<span>${m}</span>`).join("")}</div>`;
root.querySelector(".nh-hero").append(run);

// how to get tested + short FAQ
const info=document.createElement("div");
info.innerHTML=`<h2>How to get tested</h2><div class="x-steps">
 <div><i>1</i><b>Join Discord</b><p>Open the server and read the info channels.</p></div>
 <div><i>2</i><b>Request a test</b><p>Choose your mode and wait for a tester.</p></div>
 <div><i>3</i><b>Get your tier</b><p>Play the match and appear on the leaderboard.</p></div></div>
 <h2>Questions</h2><div class="x-faq">
 <details><summary>Why am I not in the list?</summary><p>Only tested players appear on the leaderboard.</p></details>
 <details><summary>Can my tier change?</summary><p>Yes. A new test can move you up or down.</p></details>
 <details><summary>Can I be tested in several modes?</summary><p>Yes. Every tier adds to your total score.</p></details></div>`;
root.insertBefore(info,root.querySelector(".nh-join"));

// sections appear softly while scrolling
const watch=new IntersectionObserver(list=>list.forEach(x=>{
  if(!x.isIntersecting)return;
  watch.unobserve(x.target);
  x.target.animate([{opacity:0,translate:"0 30px"},{opacity:1,translate:"0 0"}],{duration:900,easing:E});
}),{threshold:.15});
root.querySelectorAll("h2,.x-steps,.x-faq,.nh-best,.nh-pts,.nh-modes,.nh-join").forEach(el=>watch.observe(el));
})();

// ===== soft hover on everything (change the 0.9s to adjust the speed) =====
(()=>{
const T="0.9s cubic-bezier(.22,1,.36,1)";
const boxes=".home-card,.champ,.g-card,.g-mode,.g-steps li,.g-table div,.fq,.fx-card,.overall-card,.pcard,.rest-row,.nh-modes button,.nh-best button,.nh-pts div,.x-steps div,.x-faq details,.nh-join,.nh-stats div,.profile-pos-bar,.profile-tier-item,.gnav button,.prow";
const small="button,.btn,.gbtn,.dc-chip,.dchip,.tier-chip,.reg,.brand,.nh-place,.overall-mode,.x-run span,h2";
const list=(s,x)=>s.split(",").map(i=>i+x).join(",");
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
${boxes},${small}{transition:translate ${T},scale ${T},filter ${T},background-color ${T},border-color ${T},box-shadow ${T},color ${T},opacity ${T}!important}
@media(hover:hover){
${list(boxes,":hover")}{translate:0 -4px!important;filter:brightness(1.16);box-shadow:0 14px 34px #0007,0 0 26px #a855f744!important}
${list(small,":hover")}{filter:brightness(1.22) drop-shadow(0 0 10px #a855f766)}
}
@media(prefers-reduced-motion:reduce){${boxes},${small}{transition:none!important}}
`}));
})();

// ===== bug fixes: Discord card stays in place, nothing tilts =====
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.dc-card,.dc-card:hover{translate:0 -50%!important;transform:none!important;scale:none!important}
@media(max-width:1000px){.dc-card,.dc-card:hover{translate:none!important}}
.discord-page,.discord-page:hover{translate:none!important;filter:none!important}
.brandmark,.brandmark *{animation:none!important;rotate:none!important;transform:none!important}
.overall-card,.overall-card *,.pcard,.pcard *,.mode,.mode *,.links *,.champ *,.g-card *,.nh-best *,.nh-modes *,.nh-place *,.profile-tier-item *{rotate:none!important}
.overall-card img,.pcard img,.mode img,.links img,.overall-avatar{transform:none!important}
`}));

// ===== no jitter, smooth player hover, shooting stars =====
(()=>{
const T=".9s cubic-bezier(.22,1,.36,1)";
// A box that moves away from the cursor flickers, so boxes stay still and only their content moves.
const still=".home-card,.champ,.g-card,.g-mode,.g-steps li,.g-table div,.fq,.fx-card,.overall-card,.pcard,.rest-row,.nh-row,.nh-modes button,.nh-best button,.nh-pts div,.x-steps div,.x-faq details,.nh-join,.nh-stats div,.profile-pos-bar,.profile-tier-item,.gnav button,.prow,.btn,.gbtn,.login,.links button,.mode,.rchip,.g-pager button,.overall-mode,.dchip";
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
${still.split(",").map(s=>s+":hover").join(",")}{translate:none!important;transform:none!important;scale:none!important}
.x-run{pointer-events:none}
.overall-card>*,.pcard>*{transition:translate ${T},transform ${T},filter ${T}!important}
@media(hover:hover){
.overall-card:hover>*,.pcard:hover>*{translate:10px 0}
.overall-card:hover .overall-avatar{transform:translateY(-6px) scale(1.14)!important;filter:drop-shadow(0 10px 18px #a855f7aa)}
.pcard:hover .pskin{transform:scale(1.2)!important}
}
`}));

// shooting stars behind the page
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const c=document.createElement("canvas"),x=c.getContext("2d");
c.style.cssText="position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
document.body.append(c);
const size=()=>{c.width=innerWidth;c.height=innerHeight};
size();addEventListener("resize",size);
const make=first=>({x:Math.random()*innerWidth*1.4,y:first?Math.random()*innerHeight:-Math.random()*300,v:3+Math.random()*4,l:60+Math.random()*100,w:1+Math.random()*1.5});
const stars=Array.from({length:innerWidth<700?14:30},()=>make(true));
(function draw(){
  requestAnimationFrame(draw);
  x.clearRect(0,0,c.width,c.height);
  stars.forEach((s,i)=>{
    s.x-=s.v;s.y+=s.v*.6;
    if(s.y>c.height+80||s.x<-150)stars[i]=make(false);
    const g=x.createLinearGradient(s.x,s.y,s.x+s.l,s.y-s.l*.6);
    g.addColorStop(0,"#fff");g.addColorStop(.2,"#d8b4fe");g.addColorStop(1,"#a855f700");
    x.strokeStyle=g;x.lineWidth=s.w;x.lineCap="round";
    x.beginPath();x.moveTo(s.x,s.y);x.lineTo(s.x+s.l,s.y-s.l*.6);x.stroke();
  });
})();
})();

// ===== calm hover: small skin movement, no square boxes =====
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.overall-card:hover,.pcard:hover,.overall-card>*,.overall-card:hover>*,.pcard:hover>*{filter:none!important;box-shadow:none!important}
.overall-mode,.overall-mode:hover,.nh-stats div,.nh-stats div:hover,h2:hover,.brand:hover,.reg:hover{background:transparent!important;filter:none!important;box-shadow:none!important}
@media(hover:hover){
.overall-card:hover>*,.pcard:hover>*{translate:3px 0}
.overall-card:hover .overall-avatar{transform:translateY(-2px) scale(1.04)!important;filter:drop-shadow(0 6px 14px #0008)!important}
.pcard:hover .pskin{transform:scale(1.05)!important}
}
`}));

// ===== only the skin comes out; mode boxes back; flat profile card =====
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.x-run{display:none!important}
.overall-card:hover>*,.pcard:hover>*{translate:none!important}
.overall-mode:hover{background:#2b174a!important}
.profile-card-box,.profile-card-box:hover,.profile-avatar-ring,.profile-avatar-ring:hover,.profile-avatar-ring img,.profile-pos-bar{transform:none!important;rotate:none!important;translate:none!important;perspective:none!important}
`}));

// ===== no glow on the profile window buttons =====
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.profile-card-box button,.profile-card-box button:hover,.profile-card-box button:focus{filter:none!important;box-shadow:none!important}
`}));

// ===== mode icons do not grow on hover =====
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.mode:hover .ico,.mode:hover .ico img,.mode.active:hover .ico{scale:none!important;transform:none!important;rotate:none!important}
`}));

// ===== no hover animation on the podium =====
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.nh-place,.nh-place:hover,.nh-place:hover *{translate:none!important;scale:none!important;transform:none!important;box-shadow:none!important}
.nh-place:hover{filter:none!important}
.nh-place:hover img{filter:drop-shadow(0 14px 18px #000a)!important}
`}));

// ===== podium animation without glow: columns rise, the skin hops =====
(()=>{
const box=document.querySelector(".nh-podium");
if(!box)return;
const E="cubic-bezier(.22,1,.36,1)";
new IntersectionObserver(([x])=>{
  if(!x.isIntersecting)return;
  box.querySelectorAll(".nh-place").forEach((place,i)=>{
    place.querySelector("span")?.animate([{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0 0 0 0)"}],{duration:1100,delay:i*180,easing:E,fill:"backwards"});
    place.querySelector("img")?.animate([{opacity:0,translate:"0 -30px"},{opacity:1,translate:"0 0"}],{duration:900,delay:500+i*180,easing:E,fill:"backwards"});
  });
},{threshold:.4}).observe(box);
box.addEventListener("pointerover",e=>{
  const place=e.target.closest(".nh-place");
  if(!place||place.contains(e.relatedTarget))return;
  // WAAPI "transform" would be blocked by the no-hover CSS above, so move with "top"
  const img=place.querySelector("img");
  img.style.position="relative";
  img.animate([{top:"0"},{top:"-14px",offset:.45},{top:"0"}],{duration:900,easing:"ease-in-out"});
});
})();

// ===== recent tests + rank changes =====
// History is stored inside each player, so it travels with players.json.
(()=>{
const DAYS=7;
const save=document.getElementById("savePlayer");
if(save){
  const original=save.onclick;
  save.onclick=function(e){
    const name=document.getElementById("fName").value.trim();
    const old=players.find(p=>p.username===(editing||name));
    const before={...(old?.rankings||{})},history=[...(old?.history||[])];
    original?.call(this,e);
    const now=players.find(p=>p.username===name);
    if(!now)return;
    const date=new Date().toISOString();
    gm.forEach(m=>{
      const from=before[m]||"UR",to=now.rankings?.[m]||"UR";
      if(from!==to)history.unshift({m,from,to,date});
    });
    now.history=history.slice(0,20);
    persist();render();
  };
}

// compare today's places with the places DAYS ago
function changes(){
  const limit=Date.now()-DAYS*864e5;
  const past=players.map(p=>{
    const rankings={...p.rankings};
    (Array.isArray(p.history)?p.history:[]).filter(h=>gm.includes(h?.m)&&Date.parse(h.date)>limit).forEach(h=>rankings[h.m]=h.from);
    return {username:p.username,rankings};
  });
  const places=list=>new Map([...list].sort((a,b)=>score(b)-score(a)).map((p,i)=>[p.username,i+1]));
  const then=places(past),now=places(players);
  return new Map(players.map(p=>[p.username,then.get(p.username)-now.get(p.username)]));
}

document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.mv{display:block;font-size:11px;font-style:normal;font-weight:900;color:#4ade80;text-shadow:none}
.mv.down{color:#f87171}
.rt div{display:flex;align-items:center;gap:12px;padding:14px 6px;border-bottom:1px solid #381e5c;font-weight:700}
.rt .mi{width:24px;height:24px}.rt .mi img{width:100%;height:100%;object-fit:contain}
.rt span{flex:1;min-width:0}.rt small{display:block;color:#b4a3cf}
`}));

const content=document.getElementById("content");
function arrows(){
  const moved=changes();
  content.querySelectorAll(".overall-card").forEach(card=>{
    const n=moved.get(card.dataset.ctxPlayer),place=card.querySelector(".overall-place");
    if(!n||place.querySelector(".mv"))return;
    place.insertAdjacentHTML("beforeend",`<i class="mv${n<0?" down":""}">${n>0?"▲":"▼"}${Math.abs(n)}</i>`);
  });
}
new MutationObserver(arrows).observe(content,{childList:true});
arrows();

const home=document.getElementById("nh");
if(!home)return;
const box=document.createElement("div");
box.innerHTML='<h2>Recent tests</h2><div class="rt"></div>';
home.insertBefore(box,home.querySelector(".nh-podium").previousElementSibling);
let key=null;
function paint(){
  const tests=players.flatMap(p=>(Array.isArray(p.history)?p.history:[]).filter(h=>gm.includes(h?.m)).map(h=>({...h,name:p.username})))
    .sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,6);
  const k=JSON.stringify(tests);
  if(k===key)return;key=k;
  box.querySelector(".rt").innerHTML=tests.map(t=>`<div><i class="mi">${icon(t.m)}</i><span>${safe(t.name)}<small>${safe(t.m)} · ${new Date(t.date).toLocaleDateString("en-GB")}</small></span>${safe(t.from)} → ${safe(t.to)}</div>`).join("")||"<div>No tests recorded yet.</div>";
}
paint();setInterval(paint,1000);
})();

// ===== NameMC link in the profile (skins are refreshed by skin-live.js) =====
(()=>{
const title=document.getElementById("profileName");
const link=Object.assign(document.createElement("a"),{target:"_blank",rel:"noopener",textContent:"NameMC ↗"});
link.textContent="NameMC";
link.style.cssText="position:absolute;left:16px;top:16px;height:38px;display:flex;align-items:center;padding:0 16px;border-radius:99px;border:0;gap:8px;background:#221238;color:#f3e8ff;font-weight:800;font-size:12px;text-decoration:none";
// NameMC's own site icon; if it cannot load, only the text stays
const logo=Object.assign(document.createElement("img"),{src:"https://www.google.com/s2/favicons?domain=namemc.com&sz=64",alt:"",width:18,height:18});
logo.style.borderRadius="4px";
logo.onerror=()=>logo.remove();
link.prepend(logo);
title.closest(".profile-card-box").append(link);
const set=()=>{link.href="https://namemc.com/profile/"+encodeURIComponent(title.textContent)};
new MutationObserver(set).observe(title,{childList:true});
set();
})();

// ===== automatic skins: ask for the current texture, then draw exactly that texture =====
(()=>{
const hashes=new Map();   // lower-case name -> promise of the texture code
// data/skins.json comes straight from Mojang (written by the GitHub workflow)
const fresh=fetch("data/skins.json",{cache:"no-store"}).then(r=>r.ok?r.json():{}).catch(()=>({}))
  .then(list=>new Map(Object.entries(list).map(([n,h])=>[n.toLowerCase(),h])));
async function hashOf(name){
  const key=name.toLowerCase(),list=await fresh;
  if(list.has(key))return list.get(key);
  if(!hashes.has(key))hashes.set(key,fetch("https://playerdb.co/api/player/minecraft/"+encodeURIComponent(name),{cache:"no-store"})
    .then(r=>r.json())
    .then(d=>(d?.data?.player?.skin_texture||"").split("/").pop()||null)
    .catch(()=>null));
  return hashes.get(key);
}
async function swap(img){
  const src=img.getAttribute("src")||"";
  const m=src.match(/(?:crafty\.gg\/3d\/bust|mc-heads\.net\/(avatar|body))\/([^/?]+)/);
  if(!m)return;
  const name=decodeURIComponent(m[2]);
  if(name.length>16)return;                          // already a texture code
  const hash=await hashOf(name);
  if(!hash||img.getAttribute("src")!==src)return; // unknown player: keep the old picture
  img.onerror=()=>{img.onerror=null;img.src=src};
  img.src=m[1]==="avatar"?`https://mc-heads.net/avatar/${hash}/112`:`https://render.crafty.gg/3d/bust/${hash}`;
}
const scan=()=>document.querySelectorAll("img").forEach(swap);
new MutationObserver(scan).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]});
scan();
})();
