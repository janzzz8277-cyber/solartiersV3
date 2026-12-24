// SolarTiers: player compare, rank logos, phone polish, page titles
(()=>{
/* browser tab icon: runs first on purpose (favicon.png sits next to index.html) */
try{
  document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(l=>l.remove());
  ["icon","apple-touch-icon"].forEach(rel=>{
    const l=document.createElement("link");
    l.rel=rel;l.type="image/png";l.href="favicon.png?v=2";
    document.head.appendChild(l);
  });
}catch(e){}

/* ===== BLACK + PURPLE THEME (cyberx style): dark purple surfaces become near-black, purple stays for borders and accents ===== */
(()=>{
  const HEX=/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6})(?![0-9a-fA-F])/g;
  const DECL=/((?:^|[;{\s])(?:background[\w-]*|--[\w-]+)\s*:)([^;{}]*)/g;
  const blackify=m=>{
    const h=m.slice(1),a=h.slice(6);
    const r=parseInt(h.slice(0,2),16)/255,g=parseInt(h.slice(2,4),16)/255,b=parseInt(h.slice(4,6),16)/255;
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
    if(!d||l>.30)return m;
    const s=d/(1-Math.abs(2*l-1));
    let hue=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;
    hue=(hue*60+360)%360;
    if(hue<235||hue>335||s<.2)return m;
    const k=l/.30,nl=l*(.5+k*.4),ns=s*(.3+k*.5);
    const c=(1-Math.abs(2*nl-1))*ns,x=c*(1-Math.abs((hue/60)%2-1)),o=nl-c/2;
    const [rr,gg,bb]=hue<240?[0,x,c]:hue<300?[x,0,c]:[c,0,x];
    return "#"+[rr+o,gg+o,bb+o].map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,"0")).join("")+a;
  };
  const themed=el=>{
    if(el.dataset.bk)return;
    const css=el.textContent;
    const out=css.replace(DECL,(all,pre,val)=>pre+val.replace(HEX,blackify));
    el.dataset.bk="1";
    if(out!==css)el.textContent=out;
  };
  const sweep=()=>document.querySelectorAll("style").forEach(themed);
  try{
    sweep();
    new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.tagName==="STYLE"&&themed(n)))).observe(document.head,{childList:true});
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content","#050507");
  }catch(e){}
})();
const q=(s,r=document)=>r.querySelector(s);
const all=(s,r=document)=>[...r.querySelectorAll(s)];
const EASE="cubic-bezier(.22,1,.36,1)";
const col=t=>t==="UR"?"#9b88ba":(tierColor[tierNum(t)]||"#c084fc");

/* ---------- styles ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`

.cmp{width:min(720px,100%)}
.cmp-pick{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;margin-bottom:18px}
.cmp-pick select{width:100%;padding:11px;border-radius:9px;border:1px solid #723fb8;background:#150c26;color:#fff;font-weight:700}
.cmp-pick span,.cmp-vs{font-weight:900;color:#b4a3cf}
.cmp-head{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:center;margin-bottom:14px}
.cmp-p{text-align:center;padding:16px;border:1px solid #59308f;border-radius:14px;background:#180e2b;transition:border-color .6s,box-shadow .6s}
.cmp-p.win{border-color:#facc15;box-shadow:0 0 26px #facc1544}
.cmp-p img{width:72px;height:72px;border-radius:14px;image-rendering:pixelated}
.cmp-p b{display:block;margin-top:8px;font-size:17px;overflow:hidden;text-overflow:ellipsis}
.cmp-p small{color:#cbbce3;font-weight:700}
.cmp-row{display:grid;grid-template-columns:1fr 130px 1fr;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #381e5c}
.cmp-row .t{padding:8px;border-radius:9px;text-align:center;font-weight:900;color:var(--c);background:#150c26;border:1px solid transparent;transition:background-color .5s,border-color .5s}
.cmp-row .t.w{background:#1f1538;border-color:var(--c);box-shadow:0 0 16px color-mix(in srgb,var(--c) 40%,transparent)}
.cmp-row .m{display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px;font-weight:800;color:#cbbce3}
.cmp-row .m img{width:22px;height:22px;object-fit:contain}.cmp-row em{font-style:normal}
.cmp-sum{margin:16px 0 0;text-align:center;font-weight:800;color:#e9d5ff}

/* compare button icon (compare.png) */
.cmp-btn{display:inline-flex;align-items:center;gap:9px}
.cmp-btn img{width:20px;height:20px;object-fit:contain;display:block;filter:brightness(0) invert(1);transition:transform .6s ${EASE}}
.cmp-btn:hover img{transform:scale(1.12) rotate(-6deg)}
.cmp-title{display:flex;align-items:center;gap:10px}
.cmp-title img{width:24px;height:24px;object-fit:contain;filter:brightness(0) invert(1)}

/* phone polish */
@media(max-width:720px){
 .cmp-pick{grid-template-columns:1fr}.cmp-pick span{display:none}
 .cmp-head{grid-template-columns:1fr 1fr}.cmp-vs{display:none}
 .cmp-row{grid-template-columns:1fr 84px 1fr}.cmp-row .m em{display:none}
 .podium,.panel{padding:16px}
 .podium-row{gap:8px;min-height:220px}
 .home-stats{gap:8px}.home-stats div{padding:12px 6px}.home-stats b{font-size:24px}
 .rfilter{flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}.rchip{flex:none}
 .gchip{font-size:12px;padding:6px 10px}
 .tools{flex-wrap:wrap}.tools .btn{flex:1}
 .visual-copy h1{letter-spacing:-1px}
 .modal{padding:10px}
}
@media(max-width:480px){
 .step img{width:54px;height:54px}
 .step b{font-size:13px}.step small{font-size:11px}
 .podium .bar.r1{height:130px!important}.podium .bar.r2{height:96px!important}.podium .bar.r3{height:70px!important}
 .bar{font-size:28px}
 .rest-row{padding:8px}
 .home-card{padding:16px}
 .boardlabel{letter-spacing:2px}
}
@media(hover:none){
 .podium:hover,.guide:hover{box-shadow:none}
}
`}));

/* ---------- tier list: no region chips, bigger players, smooth hover ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
/* region chips removed */
.rfilter{display:none!important}

/* bigger players (desktop) */
@media(min-width:1101px){
 .overall-card{grid-template-columns:58px 106px minmax(250px,1fr) auto;min-height:128px;padding:9px 26px;gap:12px}
 .overall-place{font-size:32px}
 .overall-avatar{width:96px;height:96px}
 .overall-player .username{font-size:22px;gap:9px}
 .overall-score{font-size:14px;margin-top:8px}
 .overall-score b{font-size:16px}
 .reg{font-size:11px;padding:4px 10px}
 .overall-modes{grid-template-columns:repeat(8,57px);gap:5px}
 .overall-mode{width:57px}
 .overall-mode-icon{width:49px;height:49px;padding:9px}
 .overall-mode-tier{font-size:13px}
 .pcard{min-height:70px;padding:9px 13px;gap:12px}
 .pskin{width:47px;height:47px;border-radius:9px}
 .pname{font-size:15px}
 .tier-chip{font-size:10.5px;padding:4px 7px}
 .colhead{height:60px;font-size:23px}
}
@media(min-width:901px) and (max-width:1100px){
 .overall-card{min-height:124px}
 .overall-avatar{width:84px;height:84px}
 .overall-player .username{font-size:21px}
}

/* smooth hover, cyberx style */
.overall-card,.pcard{position:relative;overflow:hidden;isolation:isolate}
.overall-card{transition:background-color .7s ${EASE},translate .7s ${EASE},box-shadow .7s ${EASE}}
.overall-card:hover{transform:none;translate:8px 0;background:#1b0f31;box-shadow:inset 0 0 0 1px #7e47c733}
.overall-card:before{content:"";position:absolute;left:0;top:14%;bottom:14%;width:3px;border-radius:3px;background:var(--get-started);box-shadow:0 0 16px #A855F7;transform:scaleY(0);transform-origin:center;transition:transform .7s ${EASE};pointer-events:none;z-index:2}
.overall-card:hover:before{transform:scaleY(1)}
.overall-card:after,.pcard:after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;z-index:-1;transition:opacity .7s ${EASE};background:radial-gradient(460px circle at var(--mx,30%) var(--my,50%),#a855f730,transparent 70%)}
.overall-card:hover:after,.pcard:hover:after{opacity:1}
.overall-avatar{transition:transform .8s ${EASE},filter .8s ${EASE}}
.overall-card:hover .overall-avatar{transform:translateY(-4px) scale(1.07);filter:drop-shadow(0 12px 22px #000b) drop-shadow(0 0 14px #a855f755)}
.overall-place{transition:transform .7s ${EASE},color .7s ${EASE}}
.overall-card:hover .overall-place{transform:scale(1.14)}
.overall-player .username span{transition:letter-spacing .7s ${EASE},color .6s ${EASE}}
.overall-card:hover .overall-player .username span{letter-spacing:.6px;color:#f3e8ff}
.overall-mode,.overall-mode-icon{transition:transform .6s ${EASE},box-shadow .6s ${EASE},background-color .5s ${EASE}}
.overall-card:hover .overall-mode,.overall-card:hover .overall-mode-icon,.overall-mode:hover,.overall-mode:hover .overall-mode-icon{transform:none!important;transition:none!important}

.pcard{transition:background-color .7s ${EASE},translate .7s ${EASE}}
.pcard:hover{translate:none;background:#2b194b}
.pskin{transition:border-color .6s}
.pcard:hover .pskin{transform:none;border-color:#c084fc88}
.pname{transition:color .6s ${EASE}}
.pcard:hover .pname{letter-spacing:normal;color:#f3e8ff}
.chev{transition:none}
.pcard:hover .chev{transform:none}
@media(hover:none){.overall-card:hover,.pcard:hover{translate:none}}
`}));

// light that follows the mouse on player rows
document.addEventListener("pointermove",e=>{
  const c=e.target.closest?.(".overall-card,.pcard");
  if(!c)return;
  const r=c.getBoundingClientRect();
  c.style.setProperty("--mx",e.clientX-r.left+"px");
  c.style.setProperty("--my",e.clientY-r.top+"px");
});

/* ---------- compare ---------- */
const modal=Object.assign(document.createElement("div"),{className:"modal",id:"cmpModal"});
modal.innerHTML=`<div class="box cmp"><div class="boxhead"><h2 class="cmp-title"><img src="compare.png" alt="">Compare players</h2><button class="close" type="button">✕</button></div>
<div class="boxbody"><div class="cmp-pick"><select id="cmpA"></select><span>VS</span><select id="cmpB"></select></div><div id="cmpOut"></div></div></div>`;
document.body.append(modal);
const A=q("#cmpA"),B=q("#cmpB"),out=q("#cmpOut");
q(".close",modal).onclick=()=>closeM("cmpModal");
modal.addEventListener("click",e=>{if(e.target===modal)closeM("cmpModal")});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeM("cmpModal")});

function fill(){
  const list=[...players].sort((a,b)=>score(b)-score(a));
  const opts=list.map(p=>`<option>${safe(p.username)}</option>`).join("");
  const a=A.value,b=B.value;
  A.innerHTML=B.innerHTML=opts;
  A.value=list.some(p=>p.username===a)?a:list[0]?.username;
  B.value=list.some(p=>p.username===b)?b:(list[1]||list[0])?.username;
}
function show(){
  const ranked=[...players].sort((a,b)=>score(b)-score(a));
  const a=players.find(p=>p.username===A.value),b=players.find(p=>p.username===B.value);
  if(!a||!b)return;
  const rows=gm.map(m=>{
    const ta=a.rankings?.[m]||"UR",tb=b.rankings?.[m]||"UR";
    const ia=tierOrder.indexOf(ta),ib=tierOrder.indexOf(tb);
    return {m,ta,tb,w:ia<ib?"a":ib<ia?"b":""};
  });
  const na=rows.filter(r=>r.w==="a").length,nb=rows.filter(r=>r.w==="b").length;
  const sa=score(a),sb=score(b),lead=sa>sb?"a":sb>sa?"b":"";
  const card=(p,side)=>`<div class="cmp-p ${lead===side?"win":""}"><img src="${head(p.uuid||p.username)}" alt=""><b>${safe(p.username)}</b><small>${score(p)} pts · #${ranked.indexOf(p)+1}</small><br><small>${safe(titleOf(p))}</small></div>`;
  const text=a===b?"Pick two different players.":lead?`${safe((lead==="a"?a:b).username)} leads by ${Math.abs(sa-sb)} points · modes won ${na}–${nb}`:`Tied on points · modes won ${na}–${nb}`;
  out.innerHTML=`<div class="cmp-head">${card(a,"a")}<div class="cmp-vs">VS</div>${card(b,"b")}</div>
    ${rows.map(r=>`<div class="cmp-row"><span class="t ${r.w==="a"?"w":""}" style="--c:${col(r.ta)}">${r.ta}</span><span class="m">${icon(r.m)}<em>${r.m}</em></span><span class="t ${r.w==="b"?"w":""}" style="--c:${col(r.tb)}">${r.tb}</span></div>`).join("")}
    <p class="cmp-sum">${text}</p>`;
  all(".cmp-row",out).forEach((el,i)=>el.animate([{opacity:0,translate:"0 14px"},{opacity:1,translate:"0 0"}],{duration:500,delay:i*40,easing:EASE,fill:"backwards"}));
  all(".cmp-p",out).forEach((el,i)=>el.animate([{opacity:0,scale:".92"},{opacity:1,scale:"1"}],{duration:600,delay:i*80,easing:EASE,fill:"backwards"}));
}
A.onchange=B.onchange=show;
const open=Object.assign(document.createElement("button"),{className:"btn cmp-btn",type:"button"});
open.innerHTML=`<img src="compare.png" alt=""><span>COMPARE</span>`;
open.onclick=()=>{fill();show();openM("cmpModal")};
q("#tiers .tools").prepend(open);

/* ---------- remove REGIONS block from the points guide ---------- */
all(".guide-body h3").filter(h=>h.textContent.trim()==="REGIONS").forEach(h=>h.parentElement.remove());

/* ---------- premium glass sections: Home stats, How to get ranked, Discord cards ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.glass{position:relative;border-radius:20px;background:linear-gradient(160deg,#1b1032dd,#0f0820dd);box-shadow:0 20px 55px #0008;overflow:hidden}
.glass:before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;background:linear-gradient(140deg,#c084fc99,#ffffff0a 38%,#ffffff0a 62%,#7e47c799);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.glass:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .9s ${EASE};background:radial-gradient(460px circle at var(--mx,50%) var(--my,50%),#a855f72e,transparent 70%)}
.glass:hover:after{opacity:1}


.dcf-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:22px}
.dcf-card{padding:28px 24px 30px;transition:box-shadow .8s ${EASE}}
.dcf-card:hover{box-shadow:0 20px 55px #0008,0 0 34px #a855f740}
.dcf-card .n{position:absolute;right:16px;top:6px;font-size:70px;line-height:1;font-weight:900;font-style:italic;color:#ffffff0a;pointer-events:none}
.dcf-card .e{display:grid;place-items:center;width:56px;height:56px;margin-bottom:20px;border-radius:17px;color:#fff;background:linear-gradient(145deg,#b66cff,#6d28d9);box-shadow:0 10px 28px #a855f766,inset 0 1px 0 #ffffff55;transition:transform .8s ${EASE}}
.dcf-card .e svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.dcf-card h3{margin:0 0 8px;font-size:18px;font-weight:800}
.dcf-card p{margin:0;color:#cbbce3;font-size:13.5px;line-height:1.7}
.dcf-card .ln{position:absolute;left:24px;right:24px;bottom:0;height:2px;background:linear-gradient(90deg,transparent,#c084fc,transparent);transform:scaleX(0);transition:transform .9s ${EASE}}
.dcf-card:hover .ln{transform:scaleX(1)}

@media(max-width:900px){
 .dcf-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:480px){
 .dcf-grid{grid-template-columns:1fr}
}
`}));
document.addEventListener("pointermove",e=>{
  const g=e.target.closest?.(".glass");
  if(!g)return;
  const r=g.getBoundingClientRect();
  g.style.setProperty("--mx",e.clientX-r.left+"px");
  g.style.setProperty("--my",e.clientY-r.top+"px");
});
const svg=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
const ICO={
  users:svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.3c2.6.2 4.1 1.8 4.5 4.7"/>'),
  medal:svg('<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-2.5L17 22l-1.5-8"/>'),
  bolt:svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  grid:svg('<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>'),
  target:svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'),
  trophy:svg('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 21h8M10 18h4"/>'),
  bell:svg('<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>')
};
/* ---- Discord page: cards ---- */
const dp=q(".discord-page");
if(dp){
  const dcf=Object.assign(document.createElement("div"),{className:"dcf-grid"});
  dcf.innerHTML=[
    ["target","Get tested","Ask for a tier test and see where you stand in every mode."],
    ["trophy","Climb the ranks","Follow the leaderboard and chase the top spots."],
    ["bell","Stay updated","Be first to know about new rankings and site updates."],
    ["users","Meet players","Find sparring partners and friends from the community."]
  ].map(([i,t,d],k)=>`<div class="dcf-card glass"><span class="n">0${k+1}</span><span class="e">${ICO[i]}</span><h3>${t}</h3><p>${d}</p><span class="ln"></span></div>`).join("");
  dp.after(dcf);
  new IntersectionObserver(([x],io)=>{if(x.isIntersecting){io.disconnect();all(".dcf-card",dcf).forEach((el,i)=>el.animate([{opacity:0,translate:"0 26px"},{opacity:1,translate:"0 0"}],{duration:800,delay:i*100,easing:EASE,fill:"backwards"}))}}).observe(dcf);
}

/* ---------- rank logos (combat titles) ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.gchip[data-ti]{display:inline-flex;align-items:center;gap:8px}
.gchip[data-ti] b{margin-right:0}
.ti{flex:none;display:block}
.tl{display:inline-flex;align-items:center;gap:6px;vertical-align:middle}
`}));
const TI={
 "Rookie":["#8b8d99",'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/>'],
 "Combat Novice":["#8b93b8",'<path d="m6 15 6-6 6 6"/>'],
 "Combat Cadet":["#9a8fc4",'<path d="m6 11 6-6 6 6M6 18l6-6 6 6"/>'],
 "Combat Specialist":["#a78bfa",'<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="m12 8.5 1.1 2.4 2.6.3-1.9 1.8.5 2.6-2.3-1.3-2.3 1.3.5-2.6-1.9-1.8 2.6-.3z"/>'],
 "Combat Ace":["#fb5575",'<path d="M12 3c1 3.5 5 5.2 5 9.5a5 5 0 0 1-10 0c0-2 1-3.3 2.2-4.3.2 1.6.9 2.4 1.8 2.6C10.500 8.500 11 5.500 12 3z"/>'],
 "Combat Master":["#e8b923",'<path d="M13 2 5 13.500h6L10 22l9-12h-6.500z"/>'],
 "Combat Grandmaster":["#facc15",'<path d="M7 4h10l4 5-9 11L3 9z"/><path d="M3 9h18M9.500 4 8 9l4 11 4-11-1.500-5"/>']
};
const tIcon=(name,size=16)=>{
  const [c,d]=TI[name]||TI.Rookie;
  return `<svg class="ti" viewBox="0 0 24 24" width="${size}" height="${size}" style="color:${c}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
};
window.rankIcon=tIcon;
window.rankColor=n=>(TI[n]||TI.Rookie)[0];
const decorate=()=>all(".gchip:not([data-ti])").forEach(ch=>{
  const name=ch.querySelector("b")?.textContent.trim();
  if(!TI[name])return;
  ch.dataset.ti=1;
  ch.style.setProperty("--c",TI[name][0]);
  ch.insertAdjacentHTML("afterbegin",tIcon(name,16));
});
window.decorateRanks=decorate;
decorate();
new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});

/* ---------- search keeps the REAL rank (not 1,2,3 of the filtered list) ---------- */
const baseOverall=renderOverall;
renderOverall=list=>{
  baseOverall(list);
  const full=[...players].sort((a,b)=>score(b)-score(a));
  all("#content .overall-card").forEach(card=>{
    const rank=full.findIndex(p=>p.username===card.dataset.ctxPlayer)+1;
    if(!rank)return;
    card.className=card.className.replace(/\br\d+\b/g,"").trim()+" r"+rank;
    const place=q(".overall-place",card);
    if(place)place.textContent=rank;
    const tb=q(".overall-score b",card);
    if(tb){
      const name=tb.textContent.replace(/^⚔\s*/,"").trim();
      if(TI[name]){tb.innerHTML=`<span class="tl">${tIcon(name,15)}${name}</span>`;tb.style.color=TI[name][0]}
    }
  });
};
render();

/* ---------- hero solar system (animations.js): show it under the text on phones, never hide it ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
@media(max-width:1000px){
 .home-page{flex-direction:column;align-items:stretch}
 .home-page .orbit{display:block!important;position:relative;right:auto;top:auto;margin:0 auto 34px;flex:none;z-index:2}
 .home-page .visual-copy{padding-bottom:20px}
 .fx-slide{display:none!important}   /* the sliding menu frame was the white rectangle that got stuck on phones */
}
`}));
// safety: a sliding frame is never allowed to stay on the page
setInterval(()=>all(".fx-slide").forEach(g=>{
  const born=+g.dataset.born||0;
  if(!born)g.dataset.born=Date.now();else if(Date.now()-born>1400)g.remove();
}),700);

/* ---------- search box (cyberx style): near-black, thin neutral border, outline magnifier, bold placeholder ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.search-wrap .search{background:#0e0c10;border:1px solid #2b2830;border-radius:12px;padding:12px 16px 12px 44px;font-size:15px;font-weight:700;color:#e9e6ee;letter-spacing:.1px}
.search-wrap .search::placeholder{color:#8d8993;font-weight:700;opacity:1}
.search-wrap .search:focus{background:#100e13;border-color:#7e47c7;box-shadow:0 0 0 3px #a855f722}
.search-wrap .search-icon{display:none}
.search-wrap:before{content:"";position:absolute;z-index:1;left:15px;top:50%;width:17px;height:17px;transform:translateY(-50%);pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a29ea8' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.5-3.5'/%3E%3C/svg%3E") center/contain no-repeat}
.search-wrap:focus-within:before{filter:brightness(1.35)}
`}));

/* ---------- no tilt / scale on the mode logos (Best in each mode, Supported PvP modes) ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.champ:hover .m,.champ:hover .m img,.champ:hover img.h,
.home-mode-btn:hover .m-ico,.home-mode-btn:hover .m-ico img,.home-mode-btn:hover img{
  transform:none!important;rotate:none!important;scale:none!important;animation:none!important
}
`}));

/* ---------- touch screens: no white tap flash, no stuck hover, no double-tap delay ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
*{-webkit-tap-highlight-color:transparent}
a,button,select,label,[data-page],[data-jump-mode],[data-player],.step,.champ,.overall-card,.pcard,.rest-row,.home-card,.fq-q,.rchip{touch-action:manipulation;-webkit-touch-callout:none}
button,.nav,.nav *,.links,.links *,.home-mode-btn,.champ,.step,.rest-row,.overall-card,.pcard,.fq-q{-webkit-user-select:none;user-select:none}
button:focus:not(:focus-visible),a:focus:not(:focus-visible),[tabindex]:focus:not(:focus-visible){outline:none}
@media(hover:none){
 .btn:hover,.links button:hover,.nav button:hover,.home-mode-btn:hover,.home-card:hover,.champ:hover,.step:hover,.rest-row:hover,
 .overall-card:hover,.pcard:hover,.podium:hover,.fq:hover,.rchip:hover,.dcf-card:hover{
  transform:none!important;translate:none!important;scale:none!important
 }
}
`}));

/* ---------- Discord page on phones: the info card always sits under the text, never a see-through box over it ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
@media(max-width:1000px){
 .discord-page{display:flex!important;flex-direction:column!important;align-items:stretch!important}
 .dc-card{position:relative!important;inset:auto!important;right:auto!important;left:auto!important;top:auto!important;bottom:auto!important;translate:none!important;transform:none!important;width:auto!important;max-width:none!important;margin:6px 22px 30px!important;opacity:1!important;animation:none!important}
}
@media(max-width:480px){.dc-card{margin:6px 14px 24px!important}}
`}));

/* ---------- TOP PLAYERS: only the top 3, no list of places 4-8 ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.podium .rest{display:none!important}
`}));

/* ---------- UR: colored ring + label per mode ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.overall-mode[data-mode-name="Sword"][data-tier-code="UR"]{--urc:#38bdf8}
.overall-mode[data-mode-name="Axe"][data-tier-code="UR"]{--urc:#fb923c}
.overall-mode[data-mode-name="UHC"][data-tier-code="UR"]{--urc:#f43f5e}
.overall-mode[data-mode-name="Pot"][data-tier-code="UR"]{--urc:#e879f9}
.overall-mode[data-mode-name="NethOP"][data-tier-code="UR"]{--urc:#a3e635}
.overall-mode[data-mode-name="SMP"][data-tier-code="UR"]{--urc:#2dd4bf}
.overall-mode[data-mode-name="Mace"][data-tier-code="UR"]{--urc:#facc15}
.overall-mode[data-mode-name="Vanilla"][data-tier-code="UR"]{--urc:#60a5fa}
.overall-mode[data-tier-code="UR"] .overall-mode-icon{border-color:var(--urc)!important;background:color-mix(in srgb,var(--urc) 14%,#0e0a16)!important;box-shadow:0 0 12px color-mix(in srgb,var(--urc) 38%,transparent)!important}
.overall-mode[data-tier-code="UR"] .overall-mode-icon img{filter:none!important;opacity:1!important}
.overall-mode[data-tier-code="UR"] .overall-mode-tier{color:var(--urc)!important}
`}));

/* ---------- region hover names, UR tooltip, animated background ---------- */
try{
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#regTip{position:fixed;z-index:99999;background:#0e0c10;color:#fff;border:1px solid #3a2a55;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:800;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,calc(-100% - 6px));transition:opacity .15s}
#regTip.on{opacity:1}
body:before{display:none!important}
#bgfx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
`}));
const RN={NA:"North America",EU:"Europe",AS:"Asia",SA:"South America",OCE:"Oceania",AF:"Africa"};
const tagReg=()=>document.querySelectorAll(".reg:not([data-full])").forEach(e=>{const n=RN[e.textContent.trim()];if(n)e.dataset.full=n});
new MutationObserver(tagReg).observe(document.body,{childList:true,subtree:true});tagReg();
const rt=document.createElement("div");rt.id="regTip";document.body.appendChild(rt);let rtm;
const showR=r=>{const b=r.getBoundingClientRect();rt.textContent=r.dataset.full;rt.style.left=Math.min(Math.max(b.left+b.width/2,60),innerWidth-60)+"px";rt.style.top=b.top+"px";rt.classList.add("on")};
const hideR=()=>rt.classList.remove("on");
document.addEventListener("mouseover",e=>{const r=e.target.closest&&e.target.closest(".reg[data-full]");if(r)showR(r)});
document.addEventListener("mouseout",e=>{if(e.target.closest&&e.target.closest(".reg[data-full]"))hideR()});
document.addEventListener("click",e=>{const r=e.target.closest&&e.target.closest(".reg[data-full]");if(!r)return;showR(r);clearTimeout(rtm);rtm=setTimeout(hideR,1600)},true);
const oldTip=window.showTierTooltipForEl;
if(typeof oldTip==="function"){window.showTierTooltipForEl=function(el){oldTip(el);const t=document.getElementById("tierTooltipTitle");if(t&&/ - UR$/.test(t.textContent))t.textContent=t.textContent.replace(/UR$/,"Unranked")}}
{
const c=document.createElement("canvas");c.id="bgfx";document.body.prepend(c);
const x=c.getContext("2d");let W,H,dpr=Math.min(devicePixelRatio||1,2);
const rs=()=>{W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)};rs();addEventListener("resize",rs);
const N=Math.round(Math.min(70,W*H/22000));
const P=Array.from({length:N},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8+.4,s:Math.random()*.25+.05,a:Math.random()*6.28,t:Math.random()*.02+.005}));
let sh=null,last=0;
const loop=t=>{
 requestAnimationFrame(loop);if(document.hidden||t-last<33)return;last=t;
 x.clearRect(0,0,W,H);
 for(const p of P){p.y-=p.s;p.x+=Math.sin(p.a+=p.t)*.25;if(p.y<-5){p.y=H+5;p.x=Math.random()*W}
  const o=.25+.35*Math.abs(Math.sin(p.a*2));x.beginPath();x.arc(p.x,p.y,p.r,0,6.28);x.fillStyle=`rgba(192,132,252,${o})`;x.shadowBlur=8;x.shadowColor="#a855f7";x.fill()}
 x.shadowBlur=0;
 if(!sh&&Math.random()<.006)sh={x:Math.random()*W*.8+W*.2,y:Math.random()*H*.4,l:0};
 if(sh){sh.l+=1;const k=sh.l/28,hx=sh.x-k*260,hy=sh.y+k*130;const g=x.createLinearGradient(hx,hy,hx+90,hy-45);g.addColorStop(0,"rgba(216,180,254,0)");g.addColorStop(1,`rgba(233,213,255,${1-k})`);x.strokeStyle=g;x.lineWidth=2;x.beginPath();x.moveTo(hx,hy);x.lineTo(hx+90,hy-45);x.stroke();if(sh.l>28)sh=null}
};
requestAnimationFrame(loop);
}
}catch(e){}

/* ---------- ultra-smooth slow row hover + aurora background ---------- */
try{
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.overall-card{transition:background-color 1.3s cubic-bezier(.16,1,.3,1),translate 1.3s cubic-bezier(.16,1,.3,1),box-shadow 1.3s cubic-bezier(.16,1,.3,1)!important}
.overall-card:before{transition:transform 1.2s cubic-bezier(.16,1,.3,1)!important}
.overall-card:after{transition:opacity 1.4s cubic-bezier(.16,1,.3,1)!important}
.overall-card .overall-avatar{transition:transform 1.3s cubic-bezier(.16,1,.3,1),filter 1.3s cubic-bezier(.16,1,.3,1)!important}
.overall-card .overall-place{transition:transform 1.3s cubic-bezier(.16,1,.3,1)!important}
.overall-card .overall-player .username span{transition:letter-spacing 1.3s cubic-bezier(.16,1,.3,1),color 1.3s cubic-bezier(.16,1,.3,1)!important}
.overall-card:hover{translate:6px 0}
#bgaur{position:fixed;inset:0;pointer-events:none;z-index:-1;overflow:hidden}
#bgaur i{position:absolute;border-radius:50%;filter:blur(90px);opacity:.38;will-change:transform}
#bgaur i:nth-child(1){width:640px;height:640px;left:-12%;top:-10%;background:#6d28d9;animation:aurA 26s ease-in-out infinite alternate}
#bgaur i:nth-child(2){width:560px;height:560px;right:-10%;top:30%;background:#a855f7;opacity:.26;animation:aurB 32s ease-in-out infinite alternate}
#bgaur i:nth-child(3){width:520px;height:520px;left:30%;bottom:-22%;background:#4c1d95;animation:aurC 38s ease-in-out infinite alternate}
@keyframes aurA{to{transform:translate(32vw,24vh) scale(1.25)}}
@keyframes aurB{to{transform:translate(-30vw,-22vh) scale(.85)}}
@keyframes aurC{to{transform:translate(-26vw,-18vh) scale(1.3)}}
`}));
const au=document.createElement("div");au.id="bgaur";au.innerHTML="<i></i><i></i><i></i>";document.body.prepend(au);
}catch(e){}

/* ---------- HOME: cyberx.my-style redesign (black + purple, glass) ---------- */
try{
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#home .home-page{background:radial-gradient(70% 90% at 80% 30%,#7e22ce33,transparent 60%),radial-gradient(60% 80% at 10% 90%,#4c1d9526,transparent 60%),#07060b!important;border:1px solid #ffffff14!important;border-radius:24px!important;min-height:420px;box-shadow:0 30px 80px #000c,inset 0 1px 0 #ffffff12!important}
#home .home-page:before{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(70% 80% at 30% 40%,#000,transparent);mask-image:radial-gradient(70% 80% at 30% 40%,#000,transparent);animation:gridSlide 18s linear infinite}
@keyframes gridSlide{to{background-position:56px 56px,56px 56px}}
#home .visual-copy{padding:64px 54px}
#home .visual-copy .eyebrow{display:inline-flex;align-items:center;gap:9px;padding:7px 15px;border:1px solid #a855f755;background:#a855f718;border-radius:999px;font-size:11px;letter-spacing:2.4px;color:#e9d5ff;margin-bottom:22px;text-shadow:none}
#home .visual-copy .eyebrow:before{content:"";width:7px;height:7px;border-radius:50%;background:#c084fc;box-shadow:0 0 10px #c084fc;animation:livePulse 2s ease-in-out infinite}
@keyframes livePulse{50%{opacity:.35;transform:scale(.7)}}
#home .visual-copy h1{font-size:clamp(38px,6vw,68px);letter-spacing:-2.5px;line-height:1;margin-bottom:20px}
#home .visual-copy h1 span{background:linear-gradient(100deg,#e9d5ff,#a855f7 45%,#7c3aed 75%,#e9d5ff);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;text-shadow:none;animation:titleShine 7s linear infinite;filter:drop-shadow(0 0 22px #a855f766)}
@keyframes titleShine{to{background-position:-220% 0}}
#home .visual-copy p{color:#a9a3b8;font-size:16px}
#home .home-actions .btn{border-radius:12px;padding:14px 24px;font-weight:800;letter-spacing:.6px}
#home .home-actions .btn.primary{background:linear-gradient(180deg,#b26bff,#8b3df0);box-shadow:0 0 0 1px #ffffff26 inset,0 10px 30px #8b3df055;transition:box-shadow .6s cubic-bezier(.16,1,.3,1),filter .6s}
#home .home-actions .btn.primary:hover{box-shadow:0 0 0 1px #ffffff40 inset,0 14px 44px #a855f799;filter:brightness(1.08)}
#home .home-actions .btn:not(.primary){background:#ffffff08;border:1px solid #ffffff1f;color:#fff;text-decoration:none}
#home .home-actions .btn:not(.primary):hover{background:#ffffff12;border-color:#a855f788}
#home .home-grid{counter-reset:hc;gap:16px;margin-bottom:24px}
#home .home-card,#home .home-stats>*,#home .home-modes-panel,#home .podium,#home .home-more>.panel{position:relative;background:linear-gradient(180deg,#ffffff0b,#ffffff04)!important;border:1px solid #ffffff14!important;border-radius:20px!important;box-shadow:0 18px 50px #0008,inset 0 1px 0 #ffffff0f!important;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);overflow:hidden;isolation:isolate;transition:border-color .9s cubic-bezier(.16,1,.3,1),box-shadow .9s cubic-bezier(.16,1,.3,1)!important}
#home .home-card:hover,#home .home-stats>*:hover{transform:none!important;border-color:#a855f766!important;box-shadow:0 22px 60px #000a,0 0 40px #a855f722!important}
#home .home-card:after,#home .home-stats>*:after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:0;transition:opacity 1s cubic-bezier(.16,1,.3,1);background:radial-gradient(380px circle at var(--hx,50%) var(--hy,50%),#a855f730,transparent 65%)}
#home .home-card:hover:after,#home .home-stats>*:hover:after{opacity:1}
#home .home-card{padding:28px 26px}
#home .home-card:before{counter-increment:hc;content:"0" counter(hc);position:absolute;right:20px;top:14px;font-size:46px;font-weight:900;letter-spacing:-2px;color:#ffffff0d;line-height:1}
#home .home-card .kicker{color:#c084fc;letter-spacing:2.4px}
#home .home-card h2{font-size:20px;letter-spacing:-.3px}
#home .home-card p{color:#a39db3}
#home .home-modes-panel{padding:26px}
#home .home-modes-head h2{letter-spacing:1.2px;font-size:16px}
#home .home-modes-head span{color:#8d8799}
#home .home-mode-btn{background:#ffffff08!important;border:1px solid #ffffff14!important;border-radius:14px!important;transition:background-color .8s cubic-bezier(.16,1,.3,1),border-color .8s cubic-bezier(.16,1,.3,1),box-shadow .8s cubic-bezier(.16,1,.3,1)!important}
#home .home-mode-btn:hover{background:#a855f71a!important;border-color:#a855f777!important;transform:none!important;box-shadow:0 0 26px #a855f730!important}
#home .home-stats>*{padding:22px 10px}
#home .home-stats b,#home .home-stats strong{background:linear-gradient(180deg,#fff,#c4a8f0);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
@media(max-width:1000px){#home .visual-copy{padding:44px 24px 20px}#home .home-grid{grid-template-columns:1fr}#home .home-page{min-height:0;border-radius:20px!important}}
`}));
const hm=e=>{const c=e.target.closest&&e.target.closest("#home .home-card,#home .home-stats>*");if(!c)return;const b=c.getBoundingClientRect();c.style.setProperty("--hx",(e.clientX-b.left)+"px");c.style.setProperty("--hy",(e.clientY-b.top)+"px")};
document.addEventListener("pointermove",hm,{passive:true});
}catch(e){}

/* ---------- profile popup: no jumbled logos + Copy profile link gives a Discord-embed link ---------- */
try{
/* 3) Copy profile link -> .../p/<Name>/ (that page carries the Discord embed: title, points, rank, skin) */
const shareBase=location.origin+location.pathname.replace(/[^/]*$/,"");
const shareUrl=n=>shareBase+"p/"+encodeURIComponent(n)+"/";
const copyText=async t=>{try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();try{document.execCommand("copy")}catch(x){}a.remove()}};
document.addEventListener("click",e=>{
  const b=e.target.closest?.("button,a");
  if(!b)return;
  window.__tagTips&&window.__tagTips();
  if(!/copy profile link/i.test(b.textContent)&&b.dataset.tip!=="Copy profile link")return;
  const m=b.closest(".modal");if(!m)return;
  const names=new Map(players.map(p=>[p.username,p.username]));
  let name=null;
  const h=decodeURIComponent(location.hash.slice(1));
  if(names.has(h))name=h;
  if(!name)for(const el of m.querySelectorAll("h1,h2,h3,b,strong,div,span")){const t=el.textContent.trim();if(el.children.length===0&&names.has(t)){name=t;break}}
  if(!name)return; // unknown player: let the original button do its thing
  e.preventDefault();e.stopImmediatePropagation();
  copyText(shareUrl(name));
  const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let tn,did=false;
  while((tn=w.nextNode())){if(/copy profile link/i.test(tn.data)){const old=tn.data;tn.data=tn.data.replace(/copy profile link/i,"Link copied!");setTimeout(()=>{tn.data=old},1500);did=true;break}}
  if(!did){const old=b.dataset.tip;b.dataset.tip="Link copied!";window.__showTip&&window.__showTip(b);setTimeout(()=>{b.dataset.tip=old;window.__hideTip&&window.__hideTip()},1500)}
},true);
}catch(e){}

/* ---------- shared link (#Name): go to the Tiers page and open that player's profile ---------- */
try{
const goHash=()=>{
  const h=decodeURIComponent(location.hash.slice(1)).trim().toLowerCase();
  if(!h||typeof players==="undefined")return false;
  const p=players.find(x=>String(x.username).toLowerCase()===h);
  if(!p)return false;
  showPage("tiers");
  if(typeof selectMode==="function")selectMode("Overall");
  if(typeof openProfile==="function")openProfile(p.username);
  else document.querySelector('[data-player="'+CSS.escape(p.username)+'"]')?.click();
  return true;
};
let tries=0;
const wait=setInterval(()=>{
  if(++tries>80)return clearInterval(wait);                 // gives up after ~12s
  if(typeof players!=="undefined"&&players.length){clearInterval(wait);goHash()}
},150);
addEventListener("hashchange",goHash);
}catch(e){}

/* ---------- profile popup: Download / Copy link / Close become three round icon buttons (top right) ---------- */
try{
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#modal .pc-actions{position:absolute;top:16px;right:16px;display:flex;gap:8px;z-index:3}
#modal .pc-actions>button{position:static!important;width:38px;height:38px;min-width:0;padding:0!important;margin:0!important;border-radius:50%!important;display:grid!important;place-items:center;background:#ffffff14!important;border:1px solid #ffffff1f!important;color:#ffffffc7!important;font-size:0!important;cursor:pointer;transition:background-color .25s,color .25s,transform .25s}
#modal .pc-actions>button:hover{background:#ffffff2b!important;color:#fff!important;transform:scale(1.07)!important}
#modal .pc-actions>button:active{transform:scale(.94)!important}
#modal .pc-actions svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block;pointer-events:none}
@media(max-width:480px){#modal .profile-card-box{padding-top:68px}}
`}));
const SV={
  dl:'<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>',
  link:'<svg viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>'
};
const iconize=()=>{
  const box=q("#modal .profile-card-box");if(!box)return;
  const find=re=>all("button,a",box).find(b=>!b.dataset.pcIcon&&re.test(b.textContent));
  const dl=find(/download card/i),lk=find(/copy profile link/i),close=q("#close",box);
  let bar=q(".pc-actions",box);
  if(!bar&&!dl&&!lk)return;
  if(!bar){bar=document.createElement("div");bar.className="pc-actions";box.prepend(bar)}
  const homes=[dl,lk].filter(Boolean).map(b=>b.parentElement);
  const put=(b,tip,svg)=>{
    if(!b)return;
    if(!b.dataset.pcIcon){b.dataset.pcIcon="1";b.innerHTML=svg;b.dataset.tip=tip;b.setAttribute("aria-label",tip);b.removeAttribute("title")}
    if(b.parentElement!==bar){all("[data-tip]",bar).forEach(x=>{if(x!==b&&x.dataset.tip===tip)x.remove()});bar.appendChild(b)}   // popup rebuilt its buttons: drop the old copy
  };
  put(dl,"Download card",SV.dl);
  put(lk,"Copy profile link",SV.link);
  put(close,"Close",SV.x);
  if(close&&bar.lastElementChild!==close)bar.appendChild(close);   // close always last
  homes.forEach(h=>{if(h&&h!==bar&&!h.children.length&&!h.textContent.trim())h.style.display="none"});
};
const pm=q("#modal");
if(pm){new MutationObserver(iconize).observe(pm,{childList:true,subtree:true});iconize()}
}catch(e){}

/* ---------- tooltips on the round icon buttons in popups (download / copy link / close) ---------- */
try{
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#btnTip{position:fixed;z-index:100000;background:#0e0c10;color:#fff;border:1px solid #3a2a55;border-radius:8px;padding:6px 11px;font-size:12px;font-weight:800;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .12s;box-shadow:0 8px 24px #000a}
#btnTip.on{opacity:1}
`}));
const bt=document.createElement("div");bt.id="btnTip";document.body.appendChild(bt);
const showTip=el=>{const t=el.dataset.tip;if(!t)return;bt.textContent=t;bt.classList.add("on");const r=el.getBoundingClientRect(),w=bt.offsetWidth;bt.style.top=(r.bottom+8)+"px";bt.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px"};
const hideTip=()=>bt.classList.remove("on");
window.__showTip=showTip;window.__hideTip=hideTip;
const LABELS=[[/clos|✕|×|dismiss/,"Close"],[/download|save|export/,"Download card"],[/link|copy|share/,"Copy profile link"]];
const DEFS=["Download card","Copy profile link","Close"];
const sig=b=>[b.id,b.className,b.getAttribute("aria-label"),b.dataset.action,b.textContent,...[...b.querySelectorAll("img,svg,use")].map(x=>x.getAttribute("src")||x.getAttribute("href")||String(x.getAttribute("class")||""))].join(" ").toLowerCase();
const tag=()=>{
  const groups=new Map();
  all(".modal button").forEach(b=>{
    if(b.dataset.tip)return;
    const txt=b.textContent.trim();
    if(txt&&!/^[✕×xX]$/.test(txt))return;            // buttons that already have a text label need no tooltip
    if(!groups.has(b.parentElement))groups.set(b.parentElement,[]);
    groups.get(b.parentElement).push(b);
  });
  groups.forEach(list=>{
    const found=list.map(b=>{const t=b.getAttribute("title");if(t)return t;const hit=LABELS.find(([re])=>re.test(sig(b)));return hit?hit[1]:null});
    if(list.length===3){const used=new Set(found.filter(Boolean));const rest=DEFS.filter(d=>!used.has(d));found.forEach((f,i)=>{if(!f)found[i]=rest.shift()})}   // same order as the buttons on screen
    list.forEach((b,i)=>{if(!found[i])return;b.dataset.tip=found[i];b.setAttribute("aria-label",found[i]);b.removeAttribute("title")});
  });
};
window.__tagTips=tag;
document.addEventListener("mouseover",e=>{const b=e.target.closest&&e.target.closest("[data-tip]");if(b)showTip(b)});
document.addEventListener("mouseout",e=>{if(e.target.closest&&e.target.closest("[data-tip]"))hideTip()});
document.addEventListener("click",()=>setTimeout(()=>{if(bt.textContent!=="Link copied!")hideTip()},0),true);
let raf=0;
new MutationObserver(()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;tag()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
tag();
}catch(e){}

/* ---------- page titles ---------- */
const titles={home:"SolarTiers — Minecraft PvP Tier List & Rankings",tiers:"Tiers — SolarTiers",discord:"Discord — SolarTiers"};
const baseShow=showPage;
showPage=id=>{baseShow(id);document.title=titles[id]||titles.home};
})();
