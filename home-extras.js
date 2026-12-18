// SolarTiers Home: living particle sky and animated top-3 podium
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const hero=q(".home-page");
if(!hero)return;

/* ===== 1. particles that follow the mouse ===== */
const canvas=Object.assign(document.createElement("canvas"),{});
Object.assign(canvas.style,{position:"absolute",inset:"0",width:"100%",height:"100%",zIndex:1,pointerEvents:"none"});
hero.prepend(canvas);
const ctx=canvas.getContext("2d");
const mouse={x:-999,y:-999};
let W=0,H=0,dots=[];
const colors=["#facc15","#e9d5ff","#a855f7","#fb923c"];

function resize(){
  const r=hero.getBoundingClientRect(),dpr=devicePixelRatio||1;
  W=r.width;H=r.height;
  canvas.width=W*dpr;canvas.height=H*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  dots=Array.from({length:Math.round(W*H/9000)},()=>({
    x:Math.random()*W,y:Math.random()*H,
    vx:(Math.random()-.5)*.35,vy:-Math.random()*.4-.1,
    r:Math.random()*1.8+.6,c:colors[Math.random()*colors.length|0]
  }));
}
new ResizeObserver(resize).observe(hero);
hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top});
hero.addEventListener("pointerleave",()=>mouse.x=mouse.y=-999);

function draw(){
  requestAnimationFrame(draw);
  if(!hero.offsetWidth||document.hidden)return;
  ctx.clearRect(0,0,W,H);
  for(const d of dots){
    const dx=d.x-mouse.x,dy=d.y-mouse.y,dist=Math.hypot(dx,dy);
    if(dist<120){d.vx+=dx/dist*.12;d.vy+=dy/dist*.12}
    d.vx*=.985;d.vy=d.vy*.985-.004;
    d.x+=d.vx;d.y+=d.vy;
    if(d.y<-10){d.y=H+10;d.x=Math.random()*W}
    if(d.x<-10)d.x=W+10;
    if(d.x>W+10)d.x=-10;
    ctx.globalAlpha=.85;ctx.fillStyle=d.c;
    ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,7);ctx.fill();
  }
  for(let i=0;i<dots.length;i++)for(let j=i+1;j<dots.length;j++){
    const a=dots[i],b=dots[j],dist=Math.hypot(a.x-b.x,a.y-b.y);
    if(dist>85)continue;
    ctx.globalAlpha=(1-dist/85)*.35;ctx.strokeStyle="#c084fc";
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  }
}
draw();

/* ===== 2. top 3 podium ===== */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.podium{margin-bottom:22px;padding:24px;border:1px solid #7642bd;border-radius:15px;background:#0e081a;box-shadow:0 0 28px #7e22ce24}
.podium h2{margin:0 0 22px;font-size:18px;font-weight:900;letter-spacing:.4px}
.podium-row{display:flex;align-items:flex-end;justify-content:center;gap:14px;min-height:260px}
.step{flex:1;max-width:210px;text-align:center;cursor:pointer;transition:translate .5s cubic-bezier(.22,1,.36,1)}
.step:hover{translate:0 -8px}
.step img{width:76px;height:76px;border-radius:14px;image-rendering:pixelated;border:2px solid var(--m);box-shadow:0 0 22px var(--m);animation:stepBob 3.2s ease-in-out infinite}
@keyframes stepBob{50%{translate:0 -6px}}
.step{position:relative}
.crown{position:absolute;left:0;width:100%;text-align:center;top:-32px;font-size:30px;cursor:pointer;animation:crownFloat 2.6s ease-in-out infinite;filter:drop-shadow(0 0 10px #facc15)}
@keyframes crownFloat{50%{translate:0 -7px;rotate:6deg}}
.rest{margin-top:22px;display:grid;gap:8px}
.rest-row{display:grid;grid-template-columns:30px 130px 1fr 80px;align-items:center;gap:12px;padding:8px 12px;border-radius:10px;background:#150c26;cursor:pointer;transition:background-color .4s,translate .5s cubic-bezier(.22,1,.36,1)}
.rest-row:hover{background:#21123a;translate:6px 0}
.rest-row span:first-child{color:#b4a3cf;font-weight:900;font-style:italic}
.rest-row b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rest-track{height:8px;border-radius:99px;background:#241340;overflow:hidden}
.rest-fill{height:100%;border-radius:99px;transform-origin:left;background:linear-gradient(90deg,#9333ea,#e9d5ff)}
.rest-row small{text-align:right;color:#cbbce3;font-weight:700}
@media(max-width:600px){.rest-row{grid-template-columns:26px 1fr 70px}.rest-track{display:none}}
.step b{display:block;margin:10px 0 2px;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.step small{display:block;margin-bottom:10px;color:#cbbce3;font-weight:700}
.bar{display:grid;place-items:center;border-radius:12px 12px 0 0;font-size:40px;font-weight:900;font-style:italic;color:#140d1d;background:linear-gradient(180deg,var(--m),color-mix(in srgb,var(--m) 25%,#0e081a));transform-origin:bottom;position:relative;overflow:hidden}
.bar:after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,#ffffff55 50%,transparent 60%);translate:-100% 0;animation:barShine 4.5s ease-in-out infinite}
@keyframes barShine{60%,100%{translate:100% 0}}
`}));
const podium=Object.assign(document.createElement("div"),{className:"podium"});
q(".home-grid").before(podium);
const medals=[["#facc15",200],["#e2e8f0",150],["#fb923c",110]]; // 1st gold, 2nd silver, 3rd bronze
let shown="";

function build(){
  if(typeof players==="undefined"||!players.length)return;
  const ranked=[...players].sort((a,b)=>score(b)-score(a));
  const top=ranked.slice(0,3),rest=ranked.slice(3,8),best=Math.max(1,score(ranked[0]));
  const key=ranked.slice(0,8).map(p=>p.username+score(p)).join();
  if(key===shown)return;
  shown=key;
  const order=[1,0,2].filter(i=>top[i]);
  podium.innerHTML=`<h2>TOP PLAYERS</h2><div class="podium-row">${order.map(i=>{
    const p=top[i],[color,height]=medals[i];
    return `<div class="step" style="--m:${color}" data-player="${safe(p.username)}">
      <img src="${head(p.uuid||p.username)}" alt="${safe(p.username)}" onerror="fallback(this,this.alt)">
      <b>${safe(p.username)}</b><small>${score(p)} points</small>
      <div class="bar r${i+1}" style="height:${height}px">${i+1}</div></div>`;
  }).join("")}</div>${rest.length?`<div class="rest">${rest.map((p,k)=>`
    <div class="rest-row" data-player="${safe(p.username)}"><span>${k+4}</span><b>${safe(p.username)}</b>
    <div class="rest-track"><div class="rest-fill" style="width:${Math.round(score(p)/best*100)}%"></div></div>
    <small>${score(p)} pts</small></div>`).join("")}</div>`:""}`;
  podium.querySelectorAll(".rest-row").forEach(el=>el.onclick=()=>openProfile(el.dataset.player));
  podium.querySelectorAll(".rest-fill").forEach((el,k)=>el.animate([{scale:"0 1"},{scale:"1 1"}],{duration:1000,delay:600+k*120,easing:"cubic-bezier(.22,1,.36,1)",fill:"backwards"}));
  podium.querySelectorAll(".step").forEach(el=>el.onclick=()=>openProfile(el.dataset.player));
  podium.querySelectorAll(".bar").forEach((bar,k)=>bar.animate([{scale:"1 0"},{scale:"1 1"}],{duration:1100,delay:k*180,easing:"cubic-bezier(.34,1.4,.64,1)",fill:"backwards"}));
}
const refresh=()=>{build();extras()};
new IntersectionObserver(([x])=>{if(x.isIntersecting){shown="";build()}}).observe(podium);
new MutationObserver(refresh).observe(q("#content"),{childList:true});
setTimeout(refresh,1200);
/* ===== 3. more home sections ===== */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.home-more{display:grid;grid-template-columns:1fr 2fr;gap:14px;margin-bottom:22px}
.panel{padding:22px;border:1px solid #7642bd;border-radius:15px;background:#0e081a;box-shadow:0 0 28px #7e22ce24}
.panel h2{margin:0 0 18px;font-size:18px;font-weight:900;letter-spacing:.4px}
.donut{display:block;margin:0 auto 14px;width:170px;height:170px;rotate:-90deg}
.donut circle{fill:none;stroke-width:16;transition:stroke-dasharray 1.4s cubic-bezier(.22,1,.36,1)}
.legend{display:flex;flex-wrap:wrap;gap:8px 14px;justify-content:center;font-size:12px;font-weight:700;color:#cbbce3}
.legend i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}
.champs{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.champ{position:relative;display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #59308f;border-radius:12px;background:#1a0f30;cursor:pointer;overflow:hidden;transition:translate .5s cubic-bezier(.22,1,.36,1),border-color .4s}
.champ:hover{translate:0 -4px;border-color:var(--get-started)}
.champ .m{width:34px;height:34px;flex:none}.champ .m img{width:100%;height:100%;object-fit:contain}
.champ img.h{width:38px;height:38px;border-radius:8px;image-rendering:pixelated;margin-left:auto}
.champ b{display:block;font-size:13px}.champ small{color:#b4a3cf;font-weight:700}
.home-card,.champ{position:relative}
.home-card:after,.champ:after,.rest-row:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(220px circle at var(--mx,50%) var(--my,50%),#a855f730,transparent 70%)}
.home-card:hover:after,.champ:hover:after,.rest-row:hover:after{opacity:1}
.rest-row{position:relative}
.spark{position:fixed;z-index:90;pointer-events:none;font-size:16px}
@media(max-width:900px){.home-more{grid-template-columns:1fr}.champs{grid-template-columns:1fr}}
`}));
const more=Object.assign(document.createElement("div"),{className:"home-more"});
podium.after(more);
let extrasKey="";

function extras(){
  if(typeof players==="undefined"||!players.length)return;
  const key=JSON.stringify(players.map(p=>[p.username,p.rankings,p.region]));
  if(key===extrasKey)return;
  extrasKey=key;

  const count={};
  players.forEach(p=>{const r=regionOf(p);count[r]=(count[r]||0)+1});
  const C=2*Math.PI*60;let used=0;
  const arcs=Object.entries(count).map(([r,n])=>{
    const len=n/players.length*C,arc=`<circle cx="85" cy="85" r="60" stroke="${regColor[r]}" data-len="${len-3}" data-gap="${C}" stroke-dasharray="0 ${C}" stroke-dashoffset="${-used}"/>`;
    used+=len;return arc;
  }).join("");
  const legend=Object.entries(count).map(([r,n])=>`<span><i style="background:${regColor[r]}"></i>${regionFull[r]||r} ${n}</span>`).join("");

  const champs=gm.map(m=>{
    const best=players.filter(p=>tierNum(p.rankings?.[m])).sort((a,b)=>tierOrder.indexOf(a.rankings[m])-tierOrder.indexOf(b.rankings[m])||score(b)-score(a))[0];
    return `<div class="champ" ${best?`data-player="${safe(best.username)}"`:""}>
      <span class="m">${icon(m)}</span><div><b>${m}</b><small>${best?`${safe(best.username)} · ${best.rankings[m]}`:"No ranked player yet"}</small></div>
      ${best?`<img class="h" src="${head(best.uuid||best.username)}" alt="">`:""}</div>`;
  }).join("");

  more.innerHTML=`<div class="panel"><h2>REGIONS</h2><svg class="donut" viewBox="0 0 170 170">${arcs}</svg><div class="legend">${legend}</div></div>
    <div class="panel"><h2>BEST IN EACH MODE</h2><div class="champs">${champs}</div></div>`;
  more.querySelectorAll("[data-player]").forEach(el=>el.onclick=()=>openProfile(el.dataset.player));
  more.querySelectorAll(".champ").forEach((el,k)=>el.animate([{opacity:0,translate:"0 24px"},{opacity:1,translate:"0 0"}],{duration:700,delay:k*70,easing:"cubic-bezier(.22,1,.36,1)",fill:"backwards"}));
  requestAnimationFrame(()=>requestAnimationFrame(()=>more.querySelectorAll("circle").forEach(c=>c.setAttribute("stroke-dasharray",`${c.dataset.len} ${c.dataset.gap}`))));
}

// light that follows the mouse on cards
document.addEventListener("pointermove",e=>{
  const card=e.target.closest?.(".home-card,.champ,.rest-row,.podium");
  if(!card)return;
  const r=card.getBoundingClientRect();
  card.style.setProperty("--mx",e.clientX-r.left+"px");
  card.style.setProperty("--my",e.clientY-r.top+"px");
});

// sparks when the crown is clicked
document.addEventListener("click",e=>{
  if(!e.target.classList?.contains("crown"))return;
  const r=e.target.getBoundingClientRect();
  for(let i=0;i<16;i++){
    const sp=Object.assign(document.createElement("span"),{className:"spark",textContent:i%2?"✨":"⭐"});
    sp.style.left=r.left+r.width/2+"px";sp.style.top=r.top+r.height/2+"px";
    document.body.appendChild(sp);
    const a=i/16*Math.PI*2,d=60+Math.random()*70;
    sp.animate([{translate:"0 0",opacity:1,scale:1},{translate:`${Math.cos(a)*d}px ${Math.sin(a)*d+30}px`,opacity:0,scale:.3}],{duration:900,easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish=()=>sp.remove();
  }
});

/* ===== 4. TOP PLAYERS panel hover ===== */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.podium{position:relative;transition:translate .7s cubic-bezier(.22,1,.36,1),border-color .6s,box-shadow .7s cubic-bezier(.22,1,.36,1)}
.podium:hover{translate:0 -6px;border-color:#c084fc;box-shadow:0 22px 60px #0009,0 0 46px #a855f755}
.podium .bar{transition:filter .7s ease,scale .7s cubic-bezier(.22,1,.36,1)}
.podium:hover .bar{filter:brightness(1.12) saturate(1.15)}
.podium .step:hover .bar{scale:1.04 1}
.podium:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .7s;background:radial-gradient(320px circle at var(--mx,50%) var(--my,50%),#a855f726,transparent 70%)}
.podium:hover:after{opacity:1}
`}));

/* ===== 5. Discord page ===== */
const INVITE="W3CZ8RdwPU";
// every Discord button on the page uses the same invite
document.querySelectorAll('a[href*="discord.gg/"]').forEach(a=>a.href="https://discord.gg/"+INVITE);
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.dc-card{position:absolute;right:48px;top:50%;translate:0 -50%;width:350px;padding:22px;border:1px solid #7e47c7;border-radius:18px;background:linear-gradient(160deg,#1c1033,#0f0820);box-shadow:0 20px 60px #000a,0 0 40px #a855f733;z-index:2;animation:dcIn .9s cubic-bezier(.22,1,.36,1) both}
@keyframes dcIn{from{opacity:0;translate:40px -50%}to{opacity:1;translate:0 -50%}}
.dc-top{display:flex;align-items:center;gap:14px;margin-bottom:12px}
.dc-badge{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;background:#5865f2;box-shadow:0 0 22px #5865f299}
.dc-badge img{width:26px;height:26px;object-fit:contain;filter:brightness(0) invert(1)}
.dc-top b{font-size:19px;color:#fff}
.dc-card p{margin:0 0 16px;color:#cbbce3;line-height:1.6;font-size:13px}
.dc-people{display:flex;align-items:center;gap:12px;margin-bottom:18px;color:#cbbce3;font-size:12.5px;font-weight:700}
.dc-faces{display:flex}
.dc-faces img{width:34px;height:34px;border-radius:50%;border:2px solid #1c1033;margin-left:-10px;image-rendering:pixelated;background:#241340}
.dc-faces img:first-child{margin-left:0}
.dc-chip{display:inline-block;padding:11px 14px;border:1px solid #59308f;border-radius:10px;background:#150c26;color:#e9d5ff;font-weight:800;font-size:13px;text-decoration:none;transition:background-color .4s,border-color .4s}
.dc-chip:hover{background:#241340;border-color:#a855f7}
.discord-join{position:relative;overflow:visible}
.discord-join:before{content:"";position:absolute;inset:-2px;border-radius:inherit;border:2px solid #c084fc;animation:ring 2.2s ease-out infinite;pointer-events:none}
@keyframes ring{from{opacity:.9;scale:1}to{opacity:0;scale:1.35 1.7}}
@keyframes dcInM{from{opacity:0;translate:0 30px}to{opacity:1;translate:0 0}}
@media(max-width:1000px){
.discord-page{flex-direction:column;align-items:stretch;justify-content:center}
.discord-page .visual-copy{padding-bottom:26px}
.dc-card{position:relative;right:auto;top:auto;translate:none;width:auto;margin:0 22px 30px;animation:dcInM .9s cubic-bezier(.22,1,.36,1) both}
}
@media(max-width:480px){.dc-card{margin:0 14px 24px;padding:18px}.dc-faces img{width:30px;height:30px}.dc-people{flex-wrap:wrap}.dc-chip{font-size:12px}}
`}));
const dpage=q(".discord-page");
if(dpage){
  const card=Object.assign(document.createElement("div"),{className:"dc-card"});
  card.innerHTML=`<div class="dc-top"><span class="dc-badge"><img src="discord.png" alt=""></span><b>Join the community</b></div>
    <p>Meet other players, follow updates and take part in the SolarTiers community.</p>
    <div class="dc-people"><div class="dc-faces"></div><span class="dc-count">Loading...</span></div>
    <a class="dc-chip" href="https://discord.gg/${INVITE}" target="_blank" rel="noopener">discord.gg/${INVITE}</a>`;
  dpage.appendChild(card);
  const faces=q(".dc-faces",card),count=q(".dc-count",card);
  let faceKey="",realCount="";

  // real member numbers from Discord's public invite, refreshed every minute
  const loadCount=()=>fetch(`https://discord.com/api/v10/invites/${INVITE}?with_counts=true`)
    .then(r=>r.json())
    .then(d=>{
      if(!d.approximate_member_count)return;
      realCount=`${d.approximate_member_count.toLocaleString()} members · ${d.approximate_presence_count.toLocaleString()} online`;
      if(count.textContent!==realCount)count.animate([{opacity:0,translate:"0 8px"},{opacity:1,translate:"0 0"}],{duration:500,easing:"cubic-bezier(.22,1,.36,1)"});
      count.textContent=realCount;
    }).catch(()=>{});
  loadCount();
  setInterval(loadCount,60000);

  // real ranked players
  setInterval(()=>{
    if(typeof players==="undefined"||!players.length)return;
    const top=[...players].sort((a,b)=>score(b)-score(a)).slice(0,5);
    const key=top.map(p=>p.username).join();
    if(key!==faceKey){
      faceKey=key;
      faces.innerHTML=top.map(p=>`<img src="${head(p.uuid||p.username)}" alt="${safe(p.username)}" title="${safe(p.username)}">`).join("");
    }
    if(!realCount)count.textContent=`${players.length} ranked players`;
  },1000);
}

/* ===== 6. no lifting on hover in Home ===== */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.home-card:hover,.home-mode-btn:hover,.podium:hover,.step:hover,.rest-row:hover,.champ:hover,.step:hover .bar{translate:none!important;transform:none!important;scale:none!important}
`}));
/* ===== 7. smoother hovers ===== */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.dc-chip{position:relative;overflow:hidden;display:inline-flex;align-items:center;transition:background-color .5s,border-color .5s,box-shadow .6s cubic-bezier(.22,1,.36,1),color .5s}
.dc-chip:before{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,#ffffff2e 50%,transparent 65%);translate:-120% 0;transition:translate .9s cubic-bezier(.22,1,.36,1)}
.dc-chip:after{content:"→";max-width:0;margin-left:0;opacity:0;overflow:hidden;transition:max-width .5s cubic-bezier(.22,1,.36,1),margin .5s cubic-bezier(.22,1,.36,1),opacity .4s}
.dc-chip:hover{background:linear-gradient(120deg,#3b1f6b,#241340);border-color:#c084fc;color:#fff;box-shadow:0 0 26px #a855f766}
.dc-chip:hover:before{translate:120% 0}
.dc-chip:hover:after{max-width:20px;margin-left:10px;opacity:1}
.champ:before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 35%,#ffffff14 50%,transparent 65%);translate:-120% 0;transition:translate .9s cubic-bezier(.22,1,.36,1)}
.champ:hover:before{translate:120% 0}
.champ .m,.champ img.h{transition:scale .6s cubic-bezier(.34,1.4,.64,1),rotate .6s cubic-bezier(.34,1.4,.64,1)}
.champ:hover .m{scale:1.22;rotate:-8deg}
.champ:hover img.h{scale:1.14}
.champ b{transition:color .5s,letter-spacing .6s cubic-bezier(.22,1,.36,1)}
.champ:hover b{color:#e9d5ff;letter-spacing:.6px}
`}));

/* ===== 8. tier list extras: region filter, tier counts, point guide ===== */
const tiersPage=q("#tiers");
if(tiersPage){
  document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.rfilter{display:flex;flex-wrap:wrap;gap:8px;margin:-6px 0 16px}
.rchip{padding:8px 16px;border:1px solid #59308f;border-radius:99px;background:#150c26;color:#cbbce3;font-weight:800;font-size:12px;cursor:pointer;transition:background-color .45s,color .45s,border-color .45s,box-shadow .5s}
.rchip:hover{border-color:#c084fc;color:#fff;background:#241340}
.rchip.on{background:var(--get-started);border-color:#e9d5ff;color:#fff;box-shadow:0 0 18px #a855f788}
.colhead small{font-size:12px;opacity:.7;margin-left:4px}
.guide-body{display:grid;gap:18px}
.guide-body h3{margin:0 0 10px;font-size:12px;letter-spacing:1.4px;color:#b4a3cf}
.gchips{display:flex;flex-wrap:wrap;gap:8px}
.gchip{padding:8px 12px;border-radius:9px;border:1px solid var(--c);background:#1a0f30;font-weight:800;font-size:13px}
.gchip b{color:var(--c);margin-right:6px}
`}));
  let region="All";
  const bar=Object.assign(document.createElement("div"),{className:"rfilter"});
  bar.innerHTML=["All",...regions].map(r=>`<button type="button" class="rchip${r==="All"?" on":""}" data-r="${r}">${r==="All"?"All regions":regionFull[r]||r}</button>`).join("");
  q(".heading",tiersPage).after(bar);

  function apply(){
    const cards=[...document.querySelectorAll("#content .overall-card,#content .pcard")];
    cards.forEach(el=>{
      const r=el.dataset.reg||el.title?.split(" · ")[1]||q(".reg",el)?.textContent;
      el.style.display=region==="All"||r===region?"":"none";
    });
    document.querySelectorAll("#content .col").forEach(col=>{
      const n=[...col.querySelectorAll(".pcard")].filter(c=>c.style.display!=="none").length;
      const head=q(".colhead",col);
      (q("small",head)||head.appendChild(document.createElement("small"))).textContent=`(${n})`;
    });
  }
  bar.onclick=e=>{
    const b=e.target.closest(".rchip");
    if(!b)return;
    region=b.dataset.r;
    bar.querySelectorAll(".rchip").forEach(x=>x.classList.toggle("on",x===b));
    apply();
    document.querySelectorAll("#content .overall-card,#content .pcard").forEach((el,i)=>el.style.display!=="none"&&el.animate([{opacity:0,scale:".96"},{opacity:1,scale:"1"}],{duration:500,delay:Math.min(i,10)*30,easing:"cubic-bezier(.22,1,.36,1)",fill:"backwards"}));
  };
  new MutationObserver(apply).observe(q("#content"),{childList:true});

  const colors={1:"#facc15",2:"#b8c7eb",3:"#fb923c",4:"#a78bfa",5:"#34d399"};
  const guide=Object.assign(document.createElement("div"),{className:"panel guide"});
  guide.innerHTML=`<h2>HOW POINTS AND TITLES WORK</h2><div class="guide-body">
    <div><h3>POINTS PER TIER</h3><div class="gchips">${tierOrder.filter(t=>t!=="UR").map(t=>`<span class="gchip" style="--c:${colors[tierNum(t)]}"><b>${t}</b>${pts[t]} pts</span>`).join("")}</div></div>
    <div><h3>COMBAT TITLES</h3><div class="gchips">${[...titles].reverse().map(([n,name])=>`<span class="gchip" style="--c:#facc15"><b>${name}</b>${n}+ pts</span>`).join("")}</div></div>
    <div><h3>REGIONS</h3><div class="gchips">${regions.map(r=>`<span class="gchip" style="--c:${regColor[r]}"><b>${r}</b>${regionFull[r]}</span>`).join("")}</div></div></div>`;
  q(".home-modes-panel").after(guide);
  guide.style.marginTop="22px";
  new IntersectionObserver(([x],io)=>{if(x.isIntersecting){io.disconnect();q(".guide-body",guide).animate([{opacity:0,translate:"0 24px"},{opacity:1,translate:"0 0"}],{duration:800,easing:"cubic-bezier(.22,1,.36,1)"})}}).observe(guide);
  apply();
}
})();
