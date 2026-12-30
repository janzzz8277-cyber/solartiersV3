// SolarTiers: new Compare window (header logo, opponent list, points advantage, mode cards) in the purple theme.
// Load LAST (after fixes.js / skin-fix.js):  <script src="compare-new.js"></script>
// It replaces the old Compare window and the old "X leads by N points" line. compare-plus.js is not needed any more.
(()=>{
/* mode pages (Sword, Pot, ...): show ONLY the player's head, never the body */
(()=>{
  const HASH=/^[0-9a-f]{64}$/i;
  const content=document.getElementById("content");
  if(!content)return;
  document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.pcard .pskin{width:36px!important;height:36px!important;border-radius:8px!important;object-fit:cover;object-position:50% 6%}
`}));
  const strip=u=>String(u||"").replace(/-/g,"").toLowerCase();
  async function headOnly(img){
    const name=img.dataset.n;
    if(!name)return;
    const cur=img.getAttribute("src")||"";
    if(img.dataset.hdSrc===cur)return;                       // already our head picture
    const p=players.find(x=>x.username===name);
    if(!p)return;
    img.dataset.hdSrc="busy";
    let hash=null;
    try{hash=await Promise.race([window.skinHashFor?window.skinHashFor(p):null,new Promise(r=>setTimeout(()=>r(null),3500))])}catch(e){}
    if(!img.isConnected)return;
    const plain=`https://mc-heads.net/avatar/${encodeURIComponent(p.uuid?strip(p.uuid):p.username)}/112`;
    const url=hash&&HASH.test(hash)?`https://nmsr.nickac.dev/face/${hash}`:plain;
    img.onerror=()=>{img.onerror=null;img.dataset.hdSrc=plain;img.src=plain};
    img.dataset.hdSrc=url;
    if(cur!==url)img.src=url;
  }
  const scan=()=>content.querySelectorAll("img.pskin").forEach(headOnly);
  new MutationObserver(scan).observe(content,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
  scan();
})();

/* ✕ button in the Tiers search box */
(()=>{
  const input=document.getElementById("search"),wrap=input&&input.closest(".search-wrap");
  if(!input||!wrap||wrap.querySelector(".s-clr"))return;
  document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.search-wrap .search{padding-right:44px}
.s-clr{position:absolute;right:9px;top:50%;translate:0 -50%;z-index:2;display:grid;place-items:center;width:26px;height:26px;border:0;border-radius:50%;background:#1d1d25;color:#d6d3e4;cursor:pointer;transition:background-color .25s,color .25s}
.s-clr[hidden]{display:none}
.s-clr svg{width:13px;height:13px}
.s-clr:hover{background:#7c3aed;color:#fff}
`}));
  const b=document.createElement("button");
  b.type="button";b.className="s-clr";b.hidden=true;b.setAttribute("aria-label","Clear search");
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  wrap.appendChild(b);
  const sync=()=>{b.hidden=!input.value};
  input.addEventListener("input",sync);
  b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();input.value="";sync();input.dispatchEvent(new Event("input",{bubbles:true}));input.focus()});
  sync();
})();

/* the COMPARE button gets the same logo and colours as the window */
(()=>{
  const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>';
  document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.cmp-btn.btn{background:linear-gradient(145deg,#7c3aed,#a855f7)!important;border:0!important;color:#fff!important;box-shadow:none!important}
.cmp-btn.btn:hover{filter:brightness(1.12)}
.cmp-btn .cx-ico{display:grid;place-items:center;width:20px;height:20px}
.cmp-btn .cx-ico svg{width:20px;height:20px}
`}));
  const fix=()=>document.querySelectorAll(".cmp-btn").forEach(b=>{
    const img=b.querySelector("img");
    if(img){const i=document.createElement("i");i.className="cx-ico";i.innerHTML=ICON;img.replaceWith(i)}
  });
  fix();
  new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});
})();

const modal=document.getElementById("cmpModal");
const box=modal&&modal.querySelector(".box");
if(!box)return;

const EASE="cubic-bezier(.22,1,.36,1)";
const ARROWS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>';
const SWORDS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4"/><path d="M7 17l-3 3"/><path d="M3 19l2 2"/></svg>';
window.__cxSwords=SWORDS;
const CLOSE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';

document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#cmpModal .box{position:relative;width:min(560px,100%);border-radius:22px;background:#09090c;border:1px solid #23232b;box-shadow:0 30px 80px #000;overflow:hidden}
#cmpModal .box:before{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,transparent,#a855f7,transparent)}
.cx{padding:22px}
.cx-head{display:flex;align-items:center;gap:15px;padding-bottom:18px;border-bottom:1px solid #1f1f27}
.cx-logo{flex:none;display:grid;place-items:center;width:52px;height:52px;border-radius:16px;border:0;background:linear-gradient(145deg,#7c3aed,#a855f7);color:#fff}
.cx-logo img{width:26px;height:26px;object-fit:contain;filter:brightness(0) invert(1)}
.cx-logo svg{width:28px;height:28px}
.cx-ttl{flex:1;min-width:0}
.cx-ttl h2{margin:0 0 3px;font-size:22px;letter-spacing:-.02em}
.cx-ttl p{margin:0;color:#9a98a8;font-size:13px;line-height:1.4}
.cx-ttl p b{color:#f0e7ff}
.cx-x{flex:none;display:grid;place-items:center;width:38px;height:38px;border:0;border-radius:50%;background:transparent;color:#9a98a8;cursor:pointer;transition:background-color .3s,color .3s,rotate .4s ${EASE}}
.cx-x svg{width:20px;height:20px}
.cx-x:hover{background:#1a1a21;color:#fff;rotate:90deg}
.cx-lab{display:block;margin:18px 0 8px;color:#7c7a8c;font-size:11px;font-weight:800;letter-spacing:.14em}
.cx select,.cx input{width:100%;box-sizing:border-box;padding:13px 16px;border:1px solid #26262e;border-radius:12px;background:#111116;color:#fff;font:700 15px Inter,sans-serif;outline:none;transition:border-color .3s}
.cx select:focus,.cx input:focus{border-color:#a855f7}
.cx input::placeholder{color:#6d6b7d}
.cx-sw{position:relative;margin-top:12px}
.cx-sw input{padding-right:46px}
.cx-clr{position:absolute;right:8px;top:50%;translate:0 -50%;display:grid;place-items:center;width:30px;height:30px;border:0;border-radius:50%;background:#1d1d25;color:#c8c5d6;cursor:pointer;transition:background-color .25s,color .25s}
.cx-clr[hidden]{display:none}
.cx-clr svg{width:14px;height:14px}
.cx-clr:hover{background:#7c3aed;color:#fff}
.cx-list{display:grid;gap:8px;max-height:240px;margin-top:12px;padding-right:4px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#33333d transparent}
.cx-opp{display:flex;align-items:center;gap:13px;padding:10px 12px;border:1px solid #1f1f27;border-radius:14px;background:#0f0f13;cursor:pointer;transition:border-color .35s,background-color .35s}
.cx-opp:hover{border-color:#3a3a46}
.cx-opp.on{border-color:#a855f7;background:#14101c}
.cx-opp img{flex:none;width:38px;height:38px;border-radius:10px;image-rendering:pixelated;background:#17171d}
.cx-opp div{flex:1;min-width:0}
.cx-opp b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cx-opp small{color:#9a98a8;font-size:12.5px;font-weight:600}
.cx-opp span{flex:none;padding:7px 15px;border:1px solid #2c2c36;border-radius:9px;background:#15151b;color:#c084fc;font-weight:900;font-size:13px;transition:background-color .3s,color .3s,border-color .3s}
.cx-opp.on span,.cx-opp:hover span{background:#7c3aed;border-color:#a855f7;color:#fff}
.cx-none{padding:16px;text-align:center;color:#7c7a8c;font-weight:700}
.cx-res{margin-top:16px;padding:18px;border:1px solid #1f1f27;border-radius:20px;background:#0d0d11}
.cx-duel{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px}
.cx-side{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;text-align:center}
.cx-side img{width:50px;height:50px;border-radius:14px;image-rendering:pixelated;background:#17171d;border:1px solid #26262e}
.cx-side.lead img{border-color:#a855f7;box-shadow:none}
.cx-side b{max-width:100%;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cx-side small{color:#9a98a8;font-size:12px;font-weight:700}
.cx-mid{display:flex;flex-direction:column;align-items:center;gap:8px}
.cx-mid em{font-style:normal;color:#a855f7;font-size:22px;font-weight:900}
.cx-pill{display:inline-block;margin:16px auto 0;padding:8px 16px;border-radius:99px;border:1px solid #1e3a2a;background:#0d1a13;color:#4ade80;font-size:14px;font-weight:800;text-align:center}
.cx-pill.even{border-color:#2c2c36;background:#15151b;color:#cbc8d8}
.cx-pillrow{text-align:center}
.cx-rows{margin-top:14px}
.cx-r{display:grid;grid-template-columns:1fr 120px 1fr;align-items:center;gap:8px;padding:9px 0;border-top:1px solid #1a1a21}
.cx-r .t{text-align:center;font-size:17px;font-weight:900}
.cx-r .t.lose{opacity:.45}
.cx-r .t.win:after{content:"▲";margin-left:5px;font-size:9px;vertical-align:3px}
.cx-r .m em{font-style:normal}
.cx-r .m{display:flex;align-items:center;justify-content:center;gap:8px;color:#a8a6b8;font-size:13px;font-weight:800}
.cx-r .mi{width:20px;height:20px;display:grid;place-items:center}
.cx-r .mi img{width:100%;height:100%;object-fit:contain}
#cmpModal .box:before{background:linear-gradient(90deg,transparent,#a855f7,#c084fc,#a855f7,transparent);background-size:200% 100%;animation:cxShine 3.2s linear infinite}
@keyframes cxShine{to{background-position:-200% 0}}
.cx-logo{position:relative;overflow:hidden}
.cx-logo:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,#ffffff55 50%,transparent 65%);translate:-120% 0;animation:cxSweep 3.4s ease-in-out infinite}
@keyframes cxSweep{0%,55%{translate:-120% 0}100%{translate:120% 0}}
.cx-bar{display:flex;height:10px;margin:18px 0 0;border-radius:99px;overflow:hidden;background:#17171d}
.cx-bar i{display:block;height:100%;width:50%}
.cx-bar .l{background:linear-gradient(90deg,#7c3aed,#c084fc)}
.cx-bar .r{background:linear-gradient(90deg,#38bdf8,#60a5fa);margin-left:3px}
.cx-bl{display:flex;justify-content:space-between;margin-top:7px;color:#9a98a8;font-size:12px;font-weight:800}
.cx-bl b{color:#f0e7ff}
.cx-crown{position:absolute;left:50%;top:-18px;translate:-50% 0;width:22px;height:22px;color:#fde047;filter:drop-shadow(0 2px 6px #fde04766)}
.cx-side{position:relative}
.cx-r .t.win{animation:cxPop .7s cubic-bezier(.22,1,.36,1) both;animation-delay:var(--d,0s)}
@keyframes cxPop{0%{scale:1}40%{scale:1.35}100%{scale:1}}
.cx-r:hover{background:#101015}
.cx-mid em{display:inline-block;text-shadow:0 0 18px #a855f788}
@media(prefers-reduced-motion:reduce){#cmpModal .box:before,.cx-logo:after{animation:none}}
@media(max-width:560px){
 .cx{padding:16px}
 .cx-ttl h2{font-size:20px}
 .cx-res{padding:14px}
 .cx-side img{width:44px;height:44px}
 .cx-r{grid-template-columns:1fr 96px 1fr}
 .cx-r .m em{display:none}
}
`}));

box.innerHTML=`<div class="cx">
 <div class="cx-head"><div class="cx-logo">${ARROWS}</div><div class="cx-ttl"><h2>Compare Player</h2><p id="cxSub"></p></div><button type="button" class="cx-x" aria-label="Close">${CLOSE}</button></div>
 <label class="cx-lab" for="cxBase">YOUR PLAYER</label><select id="cxBase"></select>
 <div class="cx-sw"><input class="cx-search" id="cxSearch" type="text" placeholder="Search opponent..." autocomplete="off"><button type="button" class="cx-clr" id="cxClr" aria-label="Clear search" hidden>${CLOSE}</button></div>
 <div class="cx-list" id="cxList"></div>
 <div class="cx-res" id="cxRes"></div>
</div>`;
const $=id=>box.querySelector("#"+id);
const clr=$("cxClr"),baseSel=$("cxBase"),search=$("cxSearch"),list=$("cxList"),res=$("cxRes"),sub=$("cxSub");
box.querySelector(".cx-x").onclick=()=>closeM("cmpModal");

let base=null,opp=null;
const ranked=()=>[...players].sort((a,b)=>score(b)-score(a));
const place=p=>ranked().indexOf(p)+1;
const tcol=t=>t==="UR"?"#9b88ba":(tierColor[tierNum(t)]||"#c084fc");

function fillBase(){
  const r=ranked();
  baseSel.innerHTML=r.map(p=>`<option value="${safe(p.username)}">${safe(p.username)}</option>`).join("");
  if(!r.some(p=>p.username===base))base=r[0]?.username||null;
  baseSel.value=base;
}
function drawList(){
  const q=search.value.trim().toLowerCase();
  const r=ranked().filter(p=>p.username!==base&&p.username.toLowerCase().includes(q));
  if(!r.some(p=>p.username===opp)&&!q)opp=r[0]?.username||null;
  list.innerHTML=r.length?r.map(p=>`<div class="cx-opp${p.username===opp?" on":""}" data-n="${safe(p.username)}"><img src="${head(p.uuid||p.username)}" alt="" width="46" height="46" decoding="async"><div><b>${safe(p.username)}</b><small>Rank #${place(p)} · ${score(p)} PTS</small></div><span>VS</span></div>`).join(""):'<div class="cx-none">No players found</div>';
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
    list.querySelectorAll(".cx-opp").forEach((el,i)=>el.animate([{opacity:0,translate:"-18px 0"},{opacity:1,translate:"0 0"}],{duration:420,delay:Math.min(i,8)*45,easing:EASE,fill:"backwards"}));
}
function drawResult(animate){
  const a=players.find(p=>p.username===base),b=players.find(p=>p.username===opp);
  const A=a?`${safe(a.username)} (#${place(a)})`:"";
  sub.innerHTML=a?`Compare <b>${A}</b> against another player`:"";
  if(!a||!b||a===b){res.style.display="none";return}
  res.style.display="";
  const sa=score(a),sb=score(b),d=Math.abs(sa-sb),lead=sa>sb?a:b;
  const rows=gm.map(m=>{
    const ta=a.rankings?.[m]||"UR",tb=b.rankings?.[m]||"UR";
    const ia=tierOrder.indexOf(ta),ib=tierOrder.indexOf(tb);
    const w=ia<ib?"a":ib<ia?"b":"";
    return `<div class="cx-r"><span class="t ${w==="a"?"win":w==="b"?"lose":""}" style="color:${tcol(ta)}">${ta}</span><span class="m"><i class="mi">${icon(m)}</i><em>${safe(m)}</em></span><span class="t ${w==="b"?"win":w==="a"?"lose":""}" style="color:${tcol(tb)}">${tb}</span></div>`;
  }).join("");
  const side=(p,lead)=>`<div class="cx-side${lead?" lead":""}"><img src="${head(p.uuid||p.username)}" alt="" width="50" height="50" decoding="async"><b>${safe(p.username)}</b><small>#${place(p)} · ${score(p)} PTS</small></div>`;
  const tot=sa+sb,pa=tot?Math.round(sa/tot*100):50,pb=100-pa;
  res.innerHTML=`<div class="cx-duel">${side(a,sa>sb)}<div class="cx-mid"><em>VS</em></div>${side(b,sb>sa)}</div>
   <div class="cx-bar"><i class="l" style="width:${pa}%"></i><i class="r" style="width:${pb}%"></i></div>
   <div class="cx-bl"><span><b>${sa}</b> PTS</span><span><b>${sb}</b> PTS</span></div>
   <div class="cx-pillrow">${d?`<span class="cx-pill">${safe(lead.username)} +<span class="cx-n" data-to="${d}">${d}</span> PTS ahead</span>`:`<span class="cx-pill even">Tied on points</span>`}</div>
   <div class="cx-rows">${rows}</div>`;
  if(!animate||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const sides=res.querySelectorAll(".cx-side");
  sides[0]?.animate([{opacity:0,translate:"-46px 0",scale:".8"},{opacity:1,translate:"0 0",scale:"1"}],{duration:650,easing:"cubic-bezier(.34,1.56,.64,1)",fill:"backwards"});
  sides[1]?.animate([{opacity:0,translate:"46px 0",scale:".8"},{opacity:1,translate:"0 0",scale:"1"}],{duration:650,easing:"cubic-bezier(.34,1.56,.64,1)",fill:"backwards"});
  res.querySelector(".cx-mid em")?.animate([{opacity:0,scale:"2.6",rotate:"-12deg"},{opacity:1,scale:"1",rotate:"0deg"}],{duration:620,delay:200,easing:"cubic-bezier(.34,1.56,.64,1)",fill:"backwards"});
  res.querySelectorAll(".cx-bar i").forEach(el=>el.animate([{width:"50%"},{width:el.style.width}],{duration:1000,delay:260,easing:EASE,fill:"backwards"}));
  res.querySelector(".cx-bl")?.animate([{opacity:0},{opacity:1}],{duration:500,delay:500,fill:"backwards"});
  const pill=res.querySelector(".cx-pill");
  pill?.animate([{opacity:0,scale:".6"},{opacity:1,scale:"1"}],{duration:520,delay:420,easing:"cubic-bezier(.34,1.56,.64,1)",fill:"backwards"});
  const n=res.querySelector(".cx-n");
  if(n){const to=+n.dataset.to,t0=performance.now()+420;
    const tick=t=>{const k=Math.min(1,Math.max(0,(t-t0)/800));n.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1&&n.isConnected)requestAnimationFrame(tick)};
    n.textContent="0";requestAnimationFrame(tick)}
  res.querySelectorAll(".cx-r").forEach((row,i)=>{
    const t=row.querySelectorAll(".t"),m=row.querySelector(".m"),dl=380+i*70;
    t[0]?.animate([{opacity:0,translate:"-26px 0"},{opacity:1,translate:"0 0"}],{duration:520,delay:dl,easing:EASE,fill:"backwards"});
    t[1]?.animate([{opacity:0,translate:"26px 0"},{opacity:1,translate:"0 0"}],{duration:520,delay:dl,easing:EASE,fill:"backwards"});
    m?.animate([{opacity:0,scale:".6"},{opacity:1,scale:"1"}],{duration:520,delay:dl,easing:EASE,fill:"backwards"});
    row.querySelectorAll(".t.win").forEach(w=>w.style.setProperty("--d",(dl+380)/1000+"s"));
  });
}
const refresh=anim=>{drawList();drawResult(anim)};

baseSel.onchange=()=>{base=baseSel.value;refresh(true)};
search.oninput=()=>{clr.hidden=!search.value;drawList()};
clr.onclick=()=>{search.value="";clr.hidden=true;drawList();search.focus()};
list.addEventListener("click",e=>{
  const row=e.target.closest(".cx-opp");
  if(!row)return;
  opp=row.dataset.n;
  list.querySelectorAll(".cx-opp").forEach(x=>x.classList.toggle("on",x===row));
  drawResult(true);
});

function intro(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  box.querySelectorAll(".cx-head,.cx-lab,#cxBase,.cx-sw").forEach((el,i)=>el.animate([{opacity:0,translate:"0 14px"},{opacity:1,translate:"0 0"}],{duration:520,delay:i*60,easing:EASE,fill:"backwards"}));
}

// every time the window opens: start fresh with the newest player data
let was=false;
new MutationObserver(()=>{
  const now=modal.classList.contains("open");
  if(now&&!was){search.value="";clr.hidden=true;opp=null;fillBase();refresh(true);intro()}
  was=now;
}).observe(modal,{attributes:true,attributeFilter:["class"]});
})();
