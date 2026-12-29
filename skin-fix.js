// SolarTiers: always show the CURRENT skin of every player (also after a skin or name change)
// Load LAST, after fixes.js:  <script src="skin-fix.js"></script>
// It replaces the old skin code in fixes.js and skin-live.js (remove those two, see the notes).
// It also puts the 3D bust  https://render.crafty.gg/3d/bust/{ign}  on every player in the Tiers columns.
(()=>{
const TTL=20*60*1000;        // a found skin is remembered for 20 minutes
const BAD_TTL=5*60*1000;     // "not found" (offline-mode players) is remembered for 5 minutes
const WAIT=3500;             // longest wait for the skin lookup before using what we already have
const KEY="solartiers_skins_v2";

const HASH=/^[0-9a-f]{64}$/i;
const UUID=/^(?:[0-9a-f]{32}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i;
const NAME=/^\w{1,16}$/;
// picture addresses of the two skin services the site uses
const URLRE=/^(https?:\/\/(?:render\.(?:crafty\.gg|craftdex\.net)\/(?:2dsvg|3d|2d)\/[a-z]+|mc-heads\.net\/(?:avatar|body|head|player|combo)))\/([^/?#]+)(.*)$/i;

const lc=s=>String(s).toLowerCase();
const strip=u=>lc(String(u||"").replace(/-/g,""));
const P=()=>typeof players!=="undefined"?players:[];
const byName=n=>P().find(p=>lc(p.username)===lc(n));
const byUuid=u=>P().find(p=>p.uuid&&strip(p.uuid)===u);

/* ---------- remembered answers ---------- */
let store={};
try{store=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}};

/* ---------- data/skins.json (written by GitHub, only a backup now) ---------- */
let file=new Map();
const fileReady=(async()=>{
  for(const u of ["SolarTiers/data/skins.json","data/skins.json"]){
    try{
      const r=await fetch(u+"?t="+Math.floor(Date.now()/6e4),{cache:"no-store"});
      if(!r.ok)continue;
      file=new Map(Object.entries(await r.json()).map(([n,h])=>[lc(n),h]));
      return;
    }catch(e){}
  }
})();

/* ---------- live lookup: at most 3 at a time ---------- */
let running=0;const waiting=[];
const slot=()=>new Promise(go=>{const t=()=>{if(running<3){running++;go()}else waiting.push(t)};t()});
const release=()=>{running--;waiting.shift()?.()};
const flight=new Map();
function live(id){
  const k=lc(id),c=store[k];
  if(c&&Date.now()-c.t<(c.h?TTL:BAD_TTL))return Promise.resolve(c);
  if(flight.has(k))return flight.get(k);
  const job=(async()=>{
    await slot();
    try{
      const r=await fetch("https://playerdb.co/api/player/minecraft/"+encodeURIComponent(id),{cache:"no-store"});
      const pl=r.ok?(await r.json())?.data?.player:null;
      const e={h:(pl?.skin_texture||"").split("/").pop()||null,u:pl?.id?strip(pl.id):null,n:pl?.username||null,t:Date.now()};
      store[k]=e;
      if(e.u)store[e.u]=e;
      if(e.n)store[lc(e.n)]=e;
      save();
      return e;
    }catch(err){
      return {h:null,u:null,n:null,t:Date.now()};      // no internet: do not remember this
    }finally{release();flight.delete(k)}
  })();
  flight.set(k,job);
  return job;
}
const limit=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);

// the newest skin code for a player, found by UUID when we have it (names can change)
async function currentSkin(name,uuid){
  await fileReady;
  const fh=name&&file.get(lc(name));               // data/skins.json comes straight from Mojang: use it first
  if(fh)return {hash:fh,uuid:uuid||null,name};
  const e=await limit(live(uuid||name),WAIT);      // new players that are not in the file yet
  return {
    hash:e?.h||null,
    uuid:uuid||e?.u||null,
    name:name||e?.n||null
  };
}
window.skinHashFor=async p=>(await currentSkin(p.username,p.uuid?strip(p.uuid):null)).hash;

/* ---------- pictures ---------- */
const probe=url=>new Promise(done=>{
  const i=new Image();
  const t=setTimeout(()=>done(false),6000);
  i.onload=()=>{clearTimeout(t);done(true)};
  i.onerror=()=>{clearTimeout(t);done(false)};
  i.src=url;
});

async function process(img){
  const src=img.getAttribute("src")||"";
  if(!src||img.dataset.skinSet===src||img.dataset.skinBusy===src)return;
  const m=src.match(URLRE);
  if(!m)return;
  const [,base,raw,rest]=m;
  let id;try{id=decodeURIComponent(raw)}catch(e){return}
  if(HASH.test(id))return;                                   // already an exact skin
  const isUuid=UUID.test(id),isName=!isUuid&&NAME.test(id);
  if(!isUuid&&!isName)return;
  img.dataset.skinBusy=src;

  let name=isName?id:null,uuid=isUuid?strip(id):null;
  const known=name?byName(name):byUuid(uuid);
  if(known){name=known.username;if(known.uuid)uuid=strip(known.uuid)}

  const s=await currentSkin(name,uuid);
  if(img.getAttribute("src")!==src)return;                   // the page changed this picture meanwhile

  const at=x=>`${base}/${encodeURIComponent(x)}${rest}`;
  const chain=[];
  if(s.hash)chain.push(at(s.hash));                          // 1. the exact current skin
  if(s.uuid)chain.push(at(s.uuid));                          // 2. by UUID (survives name changes)
  if(s.name)chain.push(at(s.name));                          // 3. by name
  if(/crafty|craftdex/i.test(base)&&(s.uuid||s.name))        // 4. last resort: the other service
    chain.push(`https://mc-heads.net/body/${encodeURIComponent(s.uuid||s.name)}/256`);

  const broken=img.complete&&img.naturalWidth===0;           // the current picture did not load at all
  for(const url of [...new Set(chain)]){
    if(url===src){if(broken)continue;return}                 // what is shown is already the best one that works
    if(await probe(url)){
      if(img.getAttribute("src")!==src)return;
      img.dataset.skinSet=url;
      img.src=url;
      return;
    }
  }
}

/* ---------- Tiers columns: 3D bust  https://render.crafty.gg/3d/bust/{ign}  instead of the flat head ---------- */
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
#content .pcard .pskin{object-fit:contain;image-rendering:auto;background:transparent;border:0;border-radius:0;filter:drop-shadow(0 4px 8px #0009)}
@media(min-width:1101px){#content .pcard .pskin{width:54px;height:54px}}
#content .pcard.retired .pskin{filter:grayscale(1) drop-shadow(0 4px 8px #0009)}
`}));
function bustify(){
  const box=document.getElementById("content");
  if(!box)return;
  box.querySelectorAll("img.pskin").forEach(img=>{
    const n=img.dataset.n||(img.alt||"").replace(/ avatar$/,"");
    if(!n||img.dataset.crb===n)return;
    img.dataset.crb=n;
    img.onerror=()=>{img.onerror=null;img.src="https://mc-heads.net/body/"+encodeURIComponent(n)+"/100"};   // only if crafty is down
    img.src="https://render.crafty.gg/3d/bust/"+encodeURIComponent(n);
  });
}
{
  const box=document.getElementById("content");
  if(box)new MutationObserver(bustify).observe(box,{childList:true,subtree:true});
  bustify();
}

/* ---------- watch the whole page ---------- */
const walk=n=>{
  if(n.tagName==="IMG")process(n);
  else if(n.querySelectorAll)n.querySelectorAll("img").forEach(process);
};

new MutationObserver(list=>{
  for(const m of list){
    if(m.type==="attributes")process(m.target);
    else m.addedNodes.forEach(walk);
  }
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]});
walk(document.body);
})();
