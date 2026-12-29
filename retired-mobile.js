// SolarTiers: Retired per game mode, profile links, player cards, bigger players on phones
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const all=(s,r=document)=>[...r.querySelectorAll(s)];
const $=id=>document.getElementById(id);
const EASE="cubic-bezier(.22,1,.36,1)";

/* ---------- styles ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
/* the compare icon does not tilt */
.cmp-btn:hover img{transform:none!important}

/* retired in a game mode */
.overall-mode.retired .overall-mode-icon{filter:grayscale(1);border-color:#6b7280!important;box-shadow:none!important}
.overall-mode.retired .overall-mode-tier{color:#9ca3af!important}
.pcard.retired{opacity:.75}
.pcard.retired .pskin{filter:grayscale(1)}
.pcard.retired .tier-chip{border-color:#6b7280;color:#cbd5e1}
.profile-tier-item.retired .profile-tier-circle{filter:grayscale(1);border-color:#6b7280!important}
.profile-tier-item.retired .profile-tier-code{color:#9ca3af!important}
.rchk{display:flex;align-items:center;gap:6px;margin-top:2px;font-size:11px;font-weight:700;color:#b4a3cf;cursor:pointer}
.rchk input{width:15px;height:15px;accent-color:#A855F7;cursor:pointer}

/* bigger players on phones */
@media(max-width:720px){
 .overall-card{grid-template-columns:34px 78px minmax(0,1fr);padding:12px 6px;gap:8px}
 .overall-place{font-size:24px}
 .overall-avatar{width:78px;height:78px}
 .overall-player .username{font-size:18px}
 .overall-score{font-size:11.5px;margin-top:6px}
 .overall-score b{font-size:13px}
 .reg{font-size:11px;padding:4px 8px}
 .overall-modes{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 4px;padding-top:10px}
 .overall-mode-icon{width:42px;height:42px;padding:8px}
 .overall-mode-tier{font-size:12px}
 .pcard{min-height:68px;padding:10px 12px;gap:12px}
 .pskin{width:48px;height:48px}
 .pname{font-size:16px}
 .tier-chip{font-size:11px;padding:5px 8px}
 .colhead{height:56px}
}
@media(max-width:380px){
 .overall-card{grid-template-columns:30px 68px minmax(0,1fr)}
 .overall-avatar{width:68px;height:68px}
 .overall-player .username{font-size:16px}
}
`}));

/* ---------- admin: a Retired box next to every game mode ---------- */
all("#tierSelects .field").forEach(field=>{
  const mode=q("select",field).dataset.t;
  const box=Object.assign(document.createElement("label"),{className:"rchk"});
  box.innerHTML=`<input type="checkbox" data-r="${mode}">Retired`;
  field.append(box);
});
const baseFill=fillForm;
fillForm=p=>{
  baseFill(p);
  all("[data-r]").forEach(c=>c.checked=!!p?.retiredModes?.includes(c.dataset.r));
};
const saveBtn=$("savePlayer");
const baseSave=saveBtn.onclick;
saveBtn.onclick=e=>{
  const name=$("fName").value.trim();
  const picked=all("[data-r]").filter(c=>c.checked).map(c=>c.dataset.r);
  baseSave.call(saveBtn,e);
  const p=players.find(x=>x.username===name);
  if(!p)return;
  if(picked.length)p.retiredModes=picked;else delete p.retiredModes;
  delete p.retired;
  persist();render();
};

/* ---------- show R in front of retired tiers ---------- */
const retiredIn=(name,mode)=>!!players.find(p=>p.username===name)?.retiredModes?.includes(mode);
function mark(){
  all("#content .overall-card").forEach(card=>{
    all(".overall-mode",card).forEach(m=>{
      const on=retiredIn(card.dataset.ctxPlayer,m.dataset.modeName)&&m.dataset.tierCode!=="UR";
      m.classList.toggle("retired",on);
      const t=q(".overall-mode-tier",m);
      if(on&&!t.textContent.startsWith("R"))t.textContent="R"+t.textContent;
    });
  });
  all("#content .pcard").forEach(card=>{
    const on=retiredIn(card.dataset.player,selected);
    card.classList.toggle("retired",on);
    const chip=q(".tier-chip",card);
    if(on&&!chip.textContent.startsWith("R"))chip.textContent="R"+chip.textContent;
  });
}
new MutationObserver(mark).observe($("content"),{childList:true});
mark();

const baseProfile=openProfile;
openProfile=name=>{
  baseProfile(name);
  all("#profileGrid .profile-tier-item").forEach(el=>{
    if(!retiredIn(name,el.dataset.modeName)||el.dataset.tierCode==="UR")return;
    el.classList.add("retired");
    const code=q(".profile-tier-code",el);
    code.textContent="R"+code.textContent;
  });
};

/* ---------- profile: link + card ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.profile-actions{display:flex;gap:10px;margin-top:18px}
.profile-actions .btn{flex:1;font-size:13px}
.dl-btn{display:inline-flex;align-items:center;justify-content:center;gap:9px}
.dl-icon{width:18px;height:18px;object-fit:contain;display:block;filter:brightness(0) invert(1)}
@media(max-width:460px){.profile-actions{flex-direction:column}}
`}));
const actions=Object.assign(document.createElement("div"),{className:"profile-actions"});
actions.innerHTML='<button class="btn dl-btn" type="button" id="pCard"></button><button class="btn dl-btn" type="button" id="pLink"></button>';
q(".profile-card-box").append(actions);
function setDl(btn,text){
  btn.textContent="";
  const img=Object.assign(new Image(),{className:"dl-icon",alt:"",src:"download.png"});
  img.onerror=()=>img.replaceWith(document.createTextNode("⬇"));
  btn.append(img,Object.assign(document.createElement("span"),{textContent:text}));
}
setDl($("pCard"),"Download card");
const LINK_SVG='<svg class="dl-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.7-1.7"/></svg>';
$("pLink").insertAdjacentHTML("beforeend",LINK_SVG);
$("pLink").append(Object.assign(document.createElement("span"),{textContent:"Copy profile link"}));
let current="";

const keepLink=openProfile;
openProfile=name=>{
  keepLink(name);
  // the tier logos appear already in place: cancel the pop-in animation before anything is painted
  $("profileGrid").getAnimations({subtree:true}).forEach(a=>a.cancel());
  current=name;
  try{history.replaceState(null,"","#"+encodeURIComponent(name))}catch(e){}
};
const baseClose=closeM;
closeM=id=>{
  baseClose(id);
  if(id==="modal")try{history.replaceState(null,"",location.href.split("#")[0])}catch(e){}
};

// open a profile straight from a link like  site/#Kradusss
const findPlayer=h=>{
  const n=decodeURIComponent(h.replace(/^#/,"")).toLowerCase();
  return n&&players.find(p=>p.username.toLowerCase()===n);
};
const openFromHash=()=>{const p=findPlayer(location.hash);if(p)openProfile(p.username)};
let tries=0;
const wait=setInterval(()=>{
  if(findPlayer(location.hash)){clearInterval(wait);openFromHash()}
  else if(++tries>25)clearInterval(wait);
},300);
addEventListener("hashchange",openFromHash);

/* ---------- player card (PNG) ---------- */
const col=t=>t==="UR"?"#9b88ba":(tierColor[tierNum(t)]||"#c084fc");
const loadImg=(src,cors)=>new Promise(done=>{
  const i=new Image();
  if(cors)i.crossOrigin="anonymous";
  i.onload=()=>done(i);i.onerror=()=>done(null);
  i.src=src;
  setTimeout(()=>done(null),6000);
});
function round(g,x,y,w,h,r){
  g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
}
async function loadSkin(p){
  const urls=[
    `https://render.crafty.gg/3d/bust/${encodeURIComponent(p.username)}`,
    `https://mc-heads.net/body/${encodeURIComponent(p.username)}/300`,
    `https://mc-heads.net/avatar/${encodeURIComponent(p.uuid||p.username)}/256`
  ];
  for(const url of urls){const img=await loadImg(url,true);if(img)return img}
  return null;
}
async function makeCard(name){
  const p=players.find(x=>x.username===name);
  if(!p)return null;
  const W=1000,H=560,c=document.createElement("canvas");
  c.width=W;c.height=H;
  const g=c.getContext("2d");
  await document.fonts.load("900 40px Inter").catch(()=>{});

  const bg=g.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,"#0b0813");bg.addColorStop(.6,"#050309");bg.addColorStop(1,"#0a0614");
  g.fillStyle=bg;g.fillRect(0,0,W,H);
  const glow=g.createRadialGradient(870,70,0,870,70,380);
  glow.addColorStop(0,"#a855f740");glow.addColorStop(1,"#a855f700");
  g.fillStyle=glow;g.fillRect(0,0,W,H);
  g.strokeStyle="#4b2a80";g.lineWidth=3;round(g,14,14,W-28,H-28,28);g.stroke();

  // logo
  const logo=await loadImg("solartiers.png")||await loadImg("icons/solartiers.png");
  if(logo){g.save();g.beginPath();g.arc(82,56,24,0,7);g.clip();g.drawImage(logo,58,32,48,48);g.restore()}
  else{g.fillStyle="#e9d5ff";g.font="900 28px Inter, Arial";g.fillText("☀",64,66)}
  g.fillStyle="#e9d5ff";g.font="900 24px Inter, Arial";g.fillText("SOLARTIERS",logo?118:100,65);

  const ranked=[...players].sort((a,b)=>score(b)-score(a));
  const rank=ranked.indexOf(p)+1;
  const best=Math.min(5,...gm.map(m=>tierNum(p.rankings?.[m])).filter(Boolean));
  const ring=tierColor[best]||"#e2b340";

  // player render
  const aura=g.createRadialGradient(175,225,10,175,225,150);
  aura.addColorStop(0,ring+"55");aura.addColorStop(1,ring+"00");
  g.fillStyle=aura;g.fillRect(25,80,300,290);
  const skin=await loadSkin(p);
  if(skin){
    const k=Math.min(260/skin.width,260/skin.height),w=skin.width*k,h=skin.height*k;
    g.imageSmoothingEnabled=skin.width<200?false:true;
    g.drawImage(skin,175-w/2,225-h/2,w,h);
  }else{
    g.fillStyle="#150f22";round(g,60,110,230,230,26);g.fill();
    g.fillStyle="#c084fc";g.font="900 110px Inter, Arial";g.textAlign="center";g.fillText(name[0].toUpperCase(),175,255);g.textAlign="left";
  }

  g.fillStyle="#fff";g.font="900 64px Inter, Arial";g.fillText(name.length>14?name.slice(0,13)+"…":name,330,185);
  const title=titleOf(p);
  g.font="800 22px Inter, Arial";
  const tw=g.measureText("✦ "+title).width+44;
  g.fillStyle="#1d1409";round(g,330,208,tw,44,22);g.fill();
  g.strokeStyle="#78542d";g.lineWidth=2;round(g,330,208,tw,44,22);g.stroke();
  g.fillStyle="#facc15";g.fillText("✦ "+title,352,239);
  g.fillStyle="#b9aed0";g.font="700 26px Inter, Arial";
  g.fillText(`#${rank} OVERALL  ·  ${score(p)} points  ·  ${regionFull[regionOf(p)]||regionOf(p)}`,330,300);

  g.fillStyle="#0a0712";round(g,40,350,W-80,170,22);g.fill();
  g.strokeStyle="#221443";g.lineWidth=2;round(g,40,350,W-80,170,22);g.stroke();
  const step=(W-120)/gm.length;
  for(let i=0;i<gm.length;i++){
    const m=gm[i],t=p.rankings?.[m]||"UR",x=60+step*i+step/2,y=405;
    const retired=p.retiredModes?.includes(m)&&t!=="UR";
    const color=retired?"#9ca3af":col(t);
    g.fillStyle="#120c1f";g.beginPath();g.arc(x,y,34,0,7);g.fill();
    g.strokeStyle=t==="UR"?"#3a2366":color;g.lineWidth=4;g.beginPath();g.arc(x,y,34,0,7);g.stroke();
    const img=await loadImg(`${m.toLowerCase()}.png`)||await loadImg(`icons/${m.toLowerCase()}.png`);
    if(img)g.drawImage(img,x-19,y-19,38,38);
    g.textAlign="center";
    g.fillStyle=color;g.font="900 22px Inter, Arial";g.fillText(t==="UR"?"-":(retired?"R":"")+t,x,y+62);
    g.fillStyle="#9b88ba";g.font="700 15px Inter, Arial";g.fillText(m,x,y+84);
    g.textAlign="left";
  }
  g.fillStyle="#5d4d7a";g.font="700 14px Inter, Arial";g.textAlign="right";g.fillText(location.host||"solartiers",W-52,H-30);g.textAlign="left";
  return c;
}
// folder of the current page, e.g. https://name.github.io/solartiersV3/
const siteBase=()=>location.href.split("#")[0].split("?")[0].replace(/[^/]*$/,"");
$("pLink").onclick=async()=>{
  if(!current)return;
  const base=siteBase(),enc=encodeURIComponent(current);
  const pretty=`${base}p/${enc}/`;           // page with the preview card (made by GitHub Actions)
  let url=`${base}#${enc}`,preview=false;     // plain link, always works
  try{
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),2500);
    const r=await fetch(pretty,{method:"HEAD",cache:"no-store",signal:stop.signal});
    clearTimeout(timer);
    if(r.ok){url=pretty;preview=true}
  }catch(e){}
  const ok=await copyToClipboard(url);
  showToast(!ok?"Could not copy the link":preview?"Profile link copied":"Link copied (preview card is not ready yet)");
};
$("pCard").onclick=async()=>{
  const btn=$("pCard");
  btn.disabled=true;setDl(btn,"Creating...");
  try{
    const canvas=await makeCard(current);
    const blob=await new Promise(done=>canvas.toBlob(done,"image/png"));
    const a=Object.assign(document.createElement("a"),{href:URL.createObjectURL(blob),download:`${current}-solartiers.png`});
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }catch(e){showToast("Could not create the card")}
  btn.disabled=false;setDl(btn,"Download card");
};

/* ---------- tooltip: say Retired ---------- */
function retiredNote(el){
  if(!el.classList.contains("retired"))return;
  $("tierTooltipTitle").textContent=`Retired - ${el.dataset.modeName} ${el.dataset.tierCode}`;
}
const baseTip=showTierTooltipForEl;
showTierTooltipForEl=el=>{baseTip(el);retiredNote(el)};
const baseProfileTip=showProfileTierTooltipForEl;
showProfileTierTooltipForEl=el=>{
  baseProfileTip(el);
  retiredNote(el);
  if(el.dataset.tierCode==="UR")$("tierTooltipTitle").textContent="-";
};

/* ---------- UR is shown as "-" ---------- */
// lists and profile: pure CSS, so the page never shows "UR" first (same rule is in dash-head.html for the <head>)
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.overall-mode-tier.ur,.profile-tier-code.ur{position:relative;-webkit-text-fill-color:transparent}
.overall-mode-tier.ur:after,.profile-tier-code.ur:after{content:"-";position:absolute;inset:0;text-align:center;-webkit-text-fill-color:currentcolor}

/* UR: no color on the mode logo, ring or label */
body .overall-mode[data-tier-code="UR"] .overall-mode-icon{border-color:#3a3442!important;background:#0e0c12!important;box-shadow:none!important}
body .overall-mode[data-tier-code="UR"] .overall-mode-icon img{filter:grayscale(1) brightness(.8)!important;opacity:.7!important}
body .overall-mode[data-tier-code="UR"] .overall-mode-tier{color:#8d8993!important}
body .profile-tier-item[data-tier-code="UR"] .profile-tier-circle{border-color:#3a3442!important;box-shadow:none!important}
body .profile-tier-item[data-tier-code="UR"] .profile-tier-circle img{filter:grayscale(1) brightness(.8)!important;opacity:.7}
body .profile-tier-item[data-tier-code="UR"] .profile-tier-code{color:#8d8993!important}
`}));
// compare window and admin dropdowns are created later: change them in the same instant they appear
function dashUR(){
  all(".cmp-row .t").forEach(el=>{
    if(el.textContent==="UR")el.textContent="-";
  });
  all("#tierSelects option").forEach(o=>{
    if(o.textContent==="UR"){o.value="UR";o.textContent="-"}
  });
}
new MutationObserver(dashUR).observe(document.body,{childList:true,subtree:true});
dashUR();
/* ---------- only one COMPARE button ---------- */
function dedupeCompare(){
  const tools=q("#tiers .tools");
  if(!tools)return;
  const buttons=all("button,a",tools).filter(b=>/compare/i.test(b.textContent));
  if(buttons.length<2)return;
  const keep=buttons.find(b=>b.classList.contains("cmp-btn"))||buttons[0];
  buttons.forEach(b=>{if(b!==keep)b.remove()});
}
new MutationObserver(dedupeCompare).observe(document.body,{childList:true,subtree:true});
dedupeCompare();
/* ---------- Tiers columns: 3D bust (render.crafty.gg/3d/bust/NAME) instead of the flat head ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.pcard .pskin{object-fit:contain;image-rendering:auto;background:transparent;border:0;border-radius:0;filter:drop-shadow(0 4px 8px #0009)}
@media(min-width:1101px){.pcard .pskin{width:54px;height:54px}}
.pcard.retired .pskin{filter:grayscale(1) drop-shadow(0 4px 8px #0009)}
`}));
function bustify(){
  all("#content img.pskin").forEach(img=>{
    const n=img.dataset.n;
    if(!n||img.dataset.bs===n)return;
    img.dataset.bs=n;
    img.onerror=()=>fallback(img,n);
    img.src=bust(n);
  });
}
new MutationObserver(bustify).observe($("content"),{childList:true});
bustify();
})();
