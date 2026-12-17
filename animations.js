// SolarTiers: smooth animations
(()=>{
"use strict";

/* ========== region tag: works even when system animations are off ========== */
console.log("SolarTiers animations v6 ON");
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.pcard{overflow:hidden;transition:background-color .35s var(--fx)}
.pcard::before{content:attr(data-reg);align-self:stretch;display:flex;align-items:center;justify-content:center;flex:0 0 auto;width:0;margin:-8px -11px -8px -12px;overflow:hidden;opacity:0;font-weight:900;font-size:14px;color:var(--rc);background:color-mix(in srgb,var(--rc) 22%,transparent);transition:width .35s var(--fx),margin .35s var(--fx),opacity .25s ease}
@media(prefers-reduced-motion:reduce){.pcard::before{transition-duration:.35s!important}}
.pcard:hover::before{width:44px;margin-right:0;opacity:1}
.pcard:hover{background:#322058}

`}));
// profile window hovers
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.profile-title-pill::after{content:attr(data-title-pts) "+ pts";max-width:0;margin-left:-8px;overflow:hidden;white-space:nowrap;opacity:0;transition:max-width .45s ease,margin .45s ease,opacity .35s ease!important}
.profile-title-pill:hover::after{max-width:80px;margin-left:0;opacity:.8}
.profile-tier-item,.profile-tier-circle,.profile-pos-rank,.profile-pos-mode,.profile-avatar-ring{transition:all .45s cubic-bezier(.22,1,.36,1)!important}
.profile-tier-item:hover{transform:translateY(-7px)}
.profile-tier-item:hover .profile-tier-circle{transform:scale(1.22);box-shadow:0 0 16px var(--ring)}
.profile-pos-rank:hover{min-width:88px}
.profile-pos-bar:hover .profile-pos-mode{transform:translateX(6px)}
.profile-avatar-ring:hover{transform:scale(1.1) rotate(4deg)}
.tier-tooltip{display:block;visibility:hidden;opacity:0;transition:left .35s cubic-bezier(.22,1,.36,1),top .35s cubic-bezier(.22,1,.36,1),opacity .25s ease,visibility .25s!important}
.tier-tooltip.open,.tier-tooltip.rank-side.open{visibility:visible;opacity:1;animation:none}
`}));
function tag(){
  document.querySelectorAll("#content .pcard[title]").forEach(el=>{
    el.dataset.reg=el.title.split(" · ")[1];
    el.removeAttribute("title");
  });
}
new MutationObserver(tag).observe(document.getElementById("content"),{childList:true});
tag();
const RESPECT_SYSTEM=false; // true = follow the visitor's reduced motion setting
if(RESPECT_SYSTEM&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;

/* ========== 1. styles ========== */
const css=`
:root{--fx:cubic-bezier(.22,1,.36,1)}
.page.active{animation:fxPage .7s var(--fx) both}
@keyframes fxPage{from{opacity:0;translate:0 18px}to{opacity:1;translate:0 0}}

.fx-wait{opacity:0}
.overall-card,.pcard,.col{animation:none}
.overall-card{transition:background-color .45s var(--fx),translate .55s var(--fx),box-shadow .45s var(--fx)}
.overall-card:hover{transform:none;translate:6px 0;box-shadow:inset 3px 0 0 var(--get-started)}
.pcard{transition:background-color .4s var(--fx),translate .5s var(--fx)}

.overall-avatar{transition:transform .6s var(--fx),filter .6s var(--fx)}
.overall-card:hover .overall-avatar{transform:translateY(-4px) scale(1.08);filter:drop-shadow(0 10px 18px #a855f766)}
.overall-mode,.overall-mode-icon{transition:transform .5s var(--fx),box-shadow .5s var(--fx),background-color .5s var(--fx)}
.overall-mode:hover{transform:translateY(-4px)}
.overall-mode:hover .overall-mode-icon{transform:scale(1.14)}

.mode,.links button,.btn,.login,.home-mode-btn,.home-card{transition-duration:.5s;transition-timing-function:var(--fx)}
.mode .ico{transition:transform .6s var(--fx)}
.mode:hover .ico{transform:translateY(-3px) scale(1.12)}
.home-card:hover{transform:translateY(-6px)}
.home-mode-btn:hover .m-ico{transform:scale(1.18) rotate(-6deg)}

.modal.open{animation:fxFade .35s ease both}
.modal.open .box,.modal.open .profile-card-box{animation:none}
@keyframes fxFade{from{opacity:0}to{opacity:1}}
.boardlabel{animation:fxLabel .7s var(--fx) both}
@keyframes fxLabel{from{opacity:0;letter-spacing:9px}to{opacity:1;letter-spacing:4px}}

.ctx-menu{transform-origin:top left}
.copy-toast.open{animation:fxToast .55s var(--fx) both}
@keyframes fxToast{from{opacity:0;translate:40px 0}to{opacity:1;translate:0 0}}
.fx-slide{position:fixed;pointer-events:none;background:#a855f722;border:2px solid #e9d5ff;box-shadow:0 0 24px #a855f7aa}
`;
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:css}));

const EASE="cubic-bezier(.22,1,.36,1)";
const q=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>[...root.querySelectorAll(s)];
const play=(el,frames,duration,delay=0)=>el.animate(frames,{duration,delay,easing:EASE,fill:"backwards"});

/* ========== 2. rows appear while scrolling ========== */
const ITEMS=".overall-card,.pcard,.home-card,.home-mode-btn";
let queue=0,resetQueue=0;
const seen=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return;
    seen.unobserve(target);
    target.classList.remove("fx-wait");
    play(target,[{opacity:0,translate:"0 26px",scale:".97"},{opacity:1,translate:"0 0",scale:"1"}],700,Math.min(queue++,10)*55);
    clearTimeout(resetQueue);
    resetQueue=setTimeout(()=>queue=0,80);
  });
},{threshold:.1});
function reveal(root){
  all(ITEMS,root).forEach(el=>{
    el.classList.add("fx-wait");
    seen.observe(el);
  });
}

/* ========== 3. search: rows glide to new places ========== */
let before=null;
const nameOf=el=>el.dataset.ctxPlayer||el.dataset.player;
document.addEventListener("input",e=>{
  if(e.target.id!=="search")return;
  before=new Map(all("#content .overall-card,#content .pcard").map(el=>[nameOf(el),el.getBoundingClientRect()]));
},true);
function glide(){
  all("#content .overall-card,#content .pcard").forEach(el=>{
    const old=before.get(nameOf(el));
    if(!old){
      play(el,[{opacity:0,scale:".95"},{opacity:1,scale:"1"}],450);
      return;
    }
    const now=el.getBoundingClientRect();
    play(el,[{translate:`${old.left-now.left}px ${old.top-now.top}px`},{translate:"0 0"}],550);
  });
  before=null;
}
new MutationObserver(()=>{before?glide():reveal(q("#content"))}).observe(q("#content"),{childList:true});

/* ========== 4. sliding frame for tabs ========== */
function slide(selector,change){
  const from=q(selector)?.getBoundingClientRect();
  change();
  const el=q(selector);
  const to=el?.getBoundingClientRect();
  if(!from?.width||!to?.width||(from.left===to.left&&from.top===to.top))return;
  const ghost=document.body.appendChild(document.createElement("div"));
  ghost.className="fx-slide";
  ghost.style.zIndex=16;
  ghost.style.borderRadius=getComputedStyle(el).borderRadius;
  const box=r=>({left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});
  ghost.animate([{...box(from),opacity:1},{...box(to),opacity:1,offset:.75},{...box(to),opacity:0}],
    {duration:650,easing:EASE,fill:"forwards"}).onfinish=()=>ghost.remove();
}
const baseShow=showPage;
showPage=id=>{
  slide(".links button.active",()=>baseShow(id));
  window.scrollTo({top:0,behavior:"smooth"});
};

/* ========== 5. profile window ========== */
let click={x:innerWidth/2,y:innerHeight/2};
document.addEventListener("pointerdown",e=>click={x:e.clientX,y:e.clientY},true);
const boxOf=modal=>q(".box,.profile-card-box",modal);

const baseOpen=openM;
openM=id=>{
  baseOpen(id);
  const box=boxOf(document.getElementById(id));
  const r=box.getBoundingClientRect();
  const dx=(click.x-(r.left+r.width/2))*.3;
  const dy=(click.y-(r.top+r.height/2))*.3;
  play(box,[{opacity:0,translate:`${dx}px ${dy}px`,scale:".86"},{opacity:1,translate:"0 0",scale:"1"}],600);
};

const baseClose=closeM;
const closing=new Set();
closeM=id=>{
  const modal=document.getElementById(id);
  if(!modal.classList.contains("open")||closing.has(id))return;
  closing.add(id);
  const options={duration:220,easing:"ease-in",fill:"forwards"};
  const a=boxOf(modal).animate([{opacity:1,scale:"1"},{opacity:0,scale:".92",translate:"0 16px"}],options);
  const b=modal.animate([{opacity:1},{opacity:0}],options);
  a.onfinish=()=>{
    baseClose(id);
    a.cancel();
    b.cancel();
    closing.delete(id);
  };
};

/* ========== 6. profile details ========== */
let frame=0;
const baseProfile=openProfile;
openProfile=name=>{
  baseProfile(name);
  all("#profileGrid .profile-tier-item").forEach((el,i)=>
    play(el,[{opacity:0,translate:"0 14px",scale:".6"},{opacity:1,translate:"0 0",scale:"1"}],550,180+i*50));
  play(q("#profileAvatarRing"),[{scale:".5",rotate:"-20deg"},{scale:"1",rotate:"0deg"}],800,80);

  const label=q("#profilePoints");
  const total=parseInt(label.textContent.replace(/\D/g,""),10)||0;
  const start=performance.now();
  cancelAnimationFrame(frame);
  const count=now=>{
    const k=Math.max(0,Math.min(1,(now-start)/1000));
    label.textContent=`(${Math.round(total*(1-(1-k)**4))} points)`;
    if(k<1)frame=requestAnimationFrame(count);
  };
  count(start);
};

/* ========== 7. direction-aware switching ========== */
const slidSelect=selectMode;
selectMode=mode=>{
  const order=["Overall",...gm];
  const dir=Math.sign(order.indexOf(mode)-order.indexOf(selected));
  const content=q("#content");
  if(!dir||!content.offsetParent){slidSelect(mode);return}
  const r=content.getBoundingClientRect();
  const old=content.cloneNode(true);
  old.removeAttribute("id");
  slidSelect(mode);
  Object.assign(old.style,{position:"fixed",left:r.left+"px",top:r.top+"px",width:r.width+"px",pointerEvents:"none",zIndex:5});
  document.body.appendChild(old);
  old.animate([{opacity:1,translate:"0 0"},{opacity:0,translate:`${-dir*90}px 0`}],{duration:280,easing:"ease-out",fill:"forwards"}).onfinish=()=>old.remove();
  play(content,[{opacity:0,translate:`${dir*90}px 0`,filter:"blur(6px)"},{opacity:1,translate:"0 0",filter:"blur(0)"}],650,80);
};

/* ========== 8. first load and button press ========== */
play(q("header .nav"),[{opacity:0,translate:"0 -40px"},{opacity:1,translate:"0 0"}],800);
all(".modes .mode").forEach((el,i)=>play(el,[{opacity:0,translate:"0 18px"},{opacity:1,translate:"0 0"}],600,i*45));
document.addEventListener("pointerdown",e=>{
  const button=e.target.closest(".btn,.login,.home-mode-btn,.links button,.profile-card-close");
  if(button)play(button,[{scale:"1"},{scale:".92"},{scale:"1"}],380);
},true);

/* ========== 9. tabs: one purple block that slides ========== */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.modes{position:relative}
.modes .mode{position:relative;z-index:1}
.modes .mode.active{background:transparent;border-color:transparent;box-shadow:none}
.mode-pill{position:absolute;left:0;top:0;border-radius:10px;border:2px solid #e9d5ff;background:var(--get-started);box-shadow:0 0 22px #a855f788;pointer-events:none}
.orbit{position:absolute;right:70px;top:50%;width:250px;height:250px;margin-top:-125px;border:1px dashed #a855f766;border-radius:50%}
.orbit-sun{position:absolute;inset:80px;border-radius:50%;background:radial-gradient(circle,#fff7d6,#facc15 45%,#a855f7 70%,transparent 72%)}
.orbit button{position:absolute;width:46px;height:46px;margin:-23px;padding:9px;border-radius:50%;border:1px solid #c084fc;background:#1a0f30;cursor:pointer;color:#fff}
.orbit button img{width:100%;height:100%;object-fit:contain}
.home-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:22px;text-align:center}
.home-stats div{padding:18px;border:1px solid #6b3ab5;border-radius:14px;background:#150c26;color:#cbbce3}
.home-stats b{display:block;font-size:34px;color:#fff}
@media(max-width:1000px){.orbit{display:none}}
`}));
const tabs=q("#modes");
const pill=Object.assign(document.createElement("div"),{className:"mode-pill"});
tabs.prepend(pill);
let spot=null;
function movePill(){
  const b=q(".mode.active",tabs);
  if(!b||!b.offsetWidth)return;
  const next={translate:`${b.offsetLeft}px ${b.offsetTop}px`,width:b.offsetWidth+"px",height:b.offsetHeight+"px"};
  if(spot&&spot.translate!==next.translate)pill.animate([spot,next],{duration:550,easing:"cubic-bezier(.34,1.25,.64,1)"});
  Object.assign(pill.style,next);
  spot=next;
}
renderModes=()=>{all(".mode",tabs).forEach(b=>b.classList.toggle("active",b.dataset.mode===selected));movePill()};
new ResizeObserver(movePill).observe(tabs);
renderModes();

/* ========== 10. home: mode orbit and live numbers ========== */
const orbit=Object.assign(document.createElement("div"),{className:"orbit"});
orbit.innerHTML='<div class="orbit-sun"></div>';
q(".home-page").appendChild(orbit);
const spin={duration:30000,iterations:Infinity};
gm.forEach((mode,i)=>{
  const a=i/gm.length*Math.PI*2;
  const b=document.createElement("button");
  b.type="button";
  b.title=mode;
  b.innerHTML=icon(mode);
  b.style.left=125+125*Math.cos(a)+"px";
  b.style.top=125+125*Math.sin(a)+"px";
  b.onclick=()=>{showPage("tiers");selectMode(mode)};
  orbit.appendChild(b);
  b.animate([{rotate:"0deg"},{rotate:"-360deg"}],spin);
});
orbit.animate([{rotate:"0deg"},{rotate:"360deg"}],spin);
q(".orbit-sun",orbit).animate([{scale:"1"},{scale:"1.18"},{scale:"1"}],{duration:3500,iterations:Infinity,easing:"ease-in-out"});

const stats=Object.assign(document.createElement("div"),{className:"home-stats"});
stats.innerHTML=["Players","PvP modes","Top score"].map(label=>`<div><b>0</b>${label}</div>`).join("");
q(".home-page").after(stats);
function countStats(){
  const values=[players.length,gm.length,Math.max(0,...players.map(score))];
  const start=performance.now();
  const step=now=>{
    const k=Math.max(0,Math.min(1,(now-start)/1400));
    all("b",stats).forEach((el,i)=>el.textContent=Math.round(values[i]*(1-(1-k)**3)));
    if(k<1)requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
new IntersectionObserver(([x])=>x.isIntersecting&&countStats()).observe(stats);
setTimeout(countStats,1200);

reveal(document);
})();

// keep the header visible while scrolling
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:"html,body{overflow-x:clip!important}"}));
