// SolarTiers Home layout: cleaner order, no duplicate blocks, shorter on phones
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const all=(s,r=document)=>[...r.querySelectorAll(s)];
const EASE="cubic-bezier(.22,1,.36,1)";
const home=q("#home");
if(!home)return;

document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
/* duplicates: the old cards and the modes list are replaced by PVP MODES + the points guide */
.home-grid,.home-modes-panel{display:none!important}
.home-more:not(:has(.donut)){display:block}
.panel .sub{margin:-10px 0 16px;color:#b4a3cf;font-size:12px;font-weight:700}
.home-more .champ{cursor:pointer}
.guide h2{display:flex;align-items:center;justify-content:space-between}
.guide .g-arrow{display:none;font-size:18px;transition:rotate .5s ${EASE}}
@media(max-width:720px){
 .home-more .regions-panel{display:none!important}
 .guide h2{cursor:pointer;margin-bottom:0}
 .guide .g-arrow{display:inline-block}
 .guide.open .g-arrow{rotate:180deg}
 .guide.open h2{margin-bottom:18px}
 .guide:not(.open) .guide-body{display:none}
}
`}));

/* ---------- order: hero, TOP PLAYERS, PVP MODES, recent changes, numbers, guide ---------- */
function order(){
  [".home-page",".podium",".home-more",".recent",".home-stats",".guide"]
    .map(s=>q(s,home)).filter(Boolean).forEach(el=>home.append(el));
}
order();
setTimeout(order,1500);

/* ---------- one block for modes: best player + click to open the ladder ---------- */
function tidy(){
  all(".home-more .panel").forEach(p=>{
    if(q(".donut",p))p.classList.add("regions-panel");
    const title=q("h2",p);
    if(q(".champs",p)&&title&&title.textContent!=="PVP MODES"){
      title.textContent="PVP MODES";
      title.after(Object.assign(document.createElement("p"),{className:"sub",textContent:"Best player in each mode · click a mode to open its ladder"}));
    }
  });
  const g=q(".guide"),h=q("h2",g||document);
  if(g&&h&&!q(".g-arrow",h)){
    h.insertAdjacentHTML("beforeend",'<span class="g-arrow">▾</span>');
    h.onclick=()=>{
      if(!matchMedia("(max-width:720px)").matches)return;
      g.classList.toggle("open");
      if(g.classList.contains("open"))q(".guide-body",g)?.animate([{opacity:0,translate:"0 -10px"},{opacity:1,translate:"0 0"}],{duration:500,easing:EASE});
    };
  }
}
tidy();
new MutationObserver(tidy).observe(home,{childList:true,subtree:true});

// clicking a mode card opens that mode's ladder (the small head still opens the player)
home.addEventListener("click",e=>{
  const card=e.target.closest(".home-more .champ");
  if(!card||e.target.closest("img.h"))return;
  const mode=q("b",card)?.textContent.trim();
  if(!mode||!gm.includes(mode))return;
  e.stopPropagation();
  showPage("tiers");
  selectMode(mode);
},true);
})();
