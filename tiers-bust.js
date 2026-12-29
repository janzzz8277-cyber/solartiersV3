// SolarTiers: players in the Tiers columns use the 3D bust  https://render.crafty.gg/3d/bust/{ign}
// Load LAST (after skin-fix.js):  <script src="tiers-bust.js"></script>
(()=>{
const content=document.getElementById("content");
if(!content)return;
const bustUrl=n=>"https://render.crafty.gg/3d/bust/"+encodeURIComponent(n);

document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#content .pcard .pskin{object-fit:contain;image-rendering:auto;background:transparent;border:0;border-radius:0;filter:drop-shadow(0 4px 8px #0009)}
@media(min-width:1101px){#content .pcard .pskin{width:54px;height:54px}}
#content .pcard.retired .pskin{filter:grayscale(1) drop-shadow(0 4px 8px #0009)}
`}));

function fix(){
  content.querySelectorAll("img.pskin").forEach(img=>{
    const n=img.dataset.n||(img.alt||"").replace(/ avatar$/,"");
    if(!n||img.dataset.crb===n)return;
    img.dataset.crb=n;
    img.onerror=()=>{img.onerror=null;img.src="https://mc-heads.net/body/"+encodeURIComponent(n)+"/100"};   // only if crafty is down
    img.src=bustUrl(n);
  });
}
new MutationObserver(fix).observe(content,{childList:true,subtree:true});
fix();
})();
