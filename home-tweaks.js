// SolarTiers home tweaks
// 1) removes the REGIONS chips from the points guide
// 2) shows the mode name when hovering/tapping the orbit icons in the hero
// 3) adds a small stats strip under the hero
// Load AFTER features.js:  <script src="home-tweaks.js"></script>
(()=>{
const q=(s,r=document)=>r.querySelector(s);
const all=(s,r=document)=>[...r.querySelectorAll(s)];
const hero=q(".home-page");

/* ---------- 1. remove the REGIONS chips ---------- */
all(".guide-body > div").forEach(d=>{
  if(q("h3",d)?.textContent.trim()==="REGIONS")d.remove();
});

/* ---------- 2. labels on the orbit icons ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.home-page img[data-mode-tip]{pointer-events:auto;cursor:pointer}
.hstats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:22px}
.hstat{display:flex;flex-direction:column;gap:6px;min-width:0;padding:16px 18px;border:1px solid #6b3ab5;border-radius:14px;background:linear-gradient(180deg,#180e2b,#110920);box-shadow:0 0 22px #7e22ce1c}
.hstat b{font-size:30px;line-height:1;font-weight:900;letter-spacing:-1px;color:#fff}
.hstat span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:700;color:#b4a3cf}
.hstat.link{cursor:pointer;transition:border-color .45s}
.hstat.link:hover{border-color:var(--get-started)}
@media(max-width:720px){
 .hstats{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .hstat{padding:13px 14px}
 .hstat b{font-size:24px}
}
`}));

if(hero){
  const MODE_RE=/(?:^|\/)(sword|axe|uhc|pot|nethop|smp|mace|vanilla)\.(?:png|webp|svg|jpe?g|gif)(?:\?|$)/i;
  let hideT;

  // finds which mode an element under the pointer belongs to
  function modeHit(target){
    const img=target.closest?.("img");
    if(img&&hero.contains(img)){
      const m=MODE_RE.exec(img.getAttribute("src")||"");
      const mode=m&&gm.find(x=>x.toLowerCase()===m[1].toLowerCase());
      if(mode){img.dataset.modeTip="1";return {el:img,mode}}
    }
    const tag=target.closest?.("[data-mode]");
    if(tag&&hero.contains(tag)&&gm.includes(tag.dataset.mode))return {el:tag,mode:tag.dataset.mode};
    return null;
  }
  function show(hit){
    clearTimeout(hideT);
    const tt=document.getElementById("tierTooltip");
    if(!tt)return;
    tt.classList.remove("rank-side");
    document.getElementById("tierTooltipTitle").textContent=hit.mode;
    document.getElementById("tierTooltipPts").textContent=modeDesc[hit.mode]||"PvP mode";
    positionTooltipAboveEl(hit.el);
  }
  // mark the icons early so the pointer-events rule applies before the first hover
  all("img",hero).forEach(img=>{if(MODE_RE.test(img.getAttribute("src")||""))img.dataset.modeTip="1"});

  hero.addEventListener("mousemove",e=>{const hit=modeHit(e.target);hit?show(hit):hideTierTooltip()});
  hero.addEventListener("mouseleave",hideTierTooltip);
  // phones: a tap shows the label for a moment
  hero.addEventListener("click",e=>{
    const hit=modeHit(e.target);
    if(!hit)return;
    e.stopPropagation();
    show(hit);
    hideT=setTimeout(hideTierTooltip,2200);
  });
}


})();
