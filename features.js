// SolarTiers: player compare, recent changes, phone polish, page titles
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const all=(s,r=document)=>[...r.querySelectorAll(s)];
const EASE="cubic-bezier(.22,1,.36,1)";
const col=t=>t==="UR"?"#9b88ba":(tierColor[tierNum(t)]||"#c084fc");
const ago=t=>{
  const m=(Date.now()-t)/6e4;
  if(m<1)return"just now";
  if(m<60)return Math.floor(m)+" min ago";
  if(m<1440)return Math.floor(m/60)+" h ago";
  if(m<43200)return Math.floor(m/1440)+" d ago";
  return new Date(t).toLocaleDateString();
};

/* ---------- styles ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.recent{margin-bottom:22px;display:none}
.chg{display:grid;grid-template-columns:34px 1fr auto auto 70px;align-items:center;gap:12px;padding:9px 12px;margin-bottom:8px;border-radius:10px;background:#150c26;cursor:pointer;transition:background-color .45s}
.chg:hover{background:#21123a}
.chg img.h{width:34px;height:34px;border-radius:8px;image-rendering:pixelated}
.chg b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chg .mode{display:flex;align-items:center;gap:6px;font-size:12px;color:#cbbce3;font-weight:700}
.chg .mode img{width:20px;height:20px;object-fit:contain}
.chg .tiers{font-weight:900;font-size:13px;white-space:nowrap}
.chg .tiers i{font-style:normal}
.chg .tiers .up{color:#22c55e}.chg .tiers .down{color:#ef4444}
.chg small{text-align:right;color:#9b88ba;font-weight:700}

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
 .chg{grid-template-columns:30px 1fr auto;gap:8px}
 .chg .mode,.chg small{display:none}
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

/* ---------- recent changes ---------- */
const panel=Object.assign(document.createElement("div"),{className:"panel recent"});
(q(".home-more")||q(".podium")||q(".home-grid")).after(panel);
let seen="";
setInterval(()=>{
  if(typeof players==="undefined")return;
  const events=players.flatMap(p=>(p.history||[]).map(h=>({...h,name:p.username,p}))).sort((a,b)=>b.t-a.t).slice(0,10);
  const key=JSON.stringify(events.map(e=>[e.name,e.mode,e.to,e.t]));
  if(key===seen)return;
  seen=key;
  panel.style.display=events.length?"block":"none";
  panel.innerHTML="<h2>RECENT CHANGES</h2>"+events.map(e=>{
    const up=tierOrder.indexOf(e.to)<tierOrder.indexOf(e.from);
    return `<div class="chg" data-player="${safe(e.name)}"><img class="h" src="${head(e.p.uuid||e.name)}" alt="">
      <b>${safe(e.name)}</b><span class="mode">${icon(e.mode)}${e.mode}</span>
      <span class="tiers"><i style="color:${col(e.from)}">${e.from}</i> → <i style="color:${col(e.to)}">${e.to}</i> <span class="${up?"up":"down"}">${up?"▲":"▼"}</span></span>
      <small>${ago(e.t)}</small></div>`;
  }).join("");
  all(".chg",panel).forEach((el,i)=>{
    el.onclick=()=>openProfile(el.dataset.player);
    el.animate([{opacity:0,translate:"-24px 0"},{opacity:1,translate:"0 0"}],{duration:600,delay:i*60,easing:EASE,fill:"backwards"});
  });
},1200);

// admin save: write down which tiers changed (also for brand new players)
const saveBtn=document.getElementById("savePlayer");
const baseSave=saveBtn.onclick;
saveBtn.onclick=e=>{
  const old=players.find(p=>p.username===editing);
  const isNew=!old;
  const before=old?{...old.rankings}:{};
  const history=old?.history;
  const name=document.getElementById("fName").value.trim();
  baseSave.call(saveBtn,e);
  const p=players.find(x=>x.username===name);
  if(!p)return;
  const add=gm.filter(m=>(before[m]||"UR")!==(p.rankings?.[m]||"UR"))
    .map(m=>({mode:m,from:before[m]||"UR",to:p.rankings[m]||"UR",t:Date.now()}));
  if(!add.length)return;
  p.history=[...(p.history||history||[]),...add].slice(-20);
  persist();render();
  seen=""; // refresh the Recent Changes panel right away
};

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

/* ---------- page titles ---------- */
const titles={home:"SolarTiers — Minecraft PvP Tier List & Rankings",tiers:"Tiers — SolarTiers",discord:"Discord — SolarTiers"};
const baseShow=showPage;
showPage=id=>{baseShow(id);document.title=titles[id]||titles.home};
})();
