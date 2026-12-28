// SolarTiers: new skins show up fast (checks the skin of every visible player, then reloads the pictures)
(()=>{
const skins=new Map();                  // lower-case name -> texture hash
const busy=new Set();
const IMG=/^(https:\/\/(?:mc-heads\.net\/(?:avatar|body)\/|render\.crafty\.gg\/3d\/bust\/))([^\/?]+)([^?]*)(\?.*)?$/;
const lower=s=>String(s).toLowerCase();

// picture URLs may carry a name or a uuid: find the player name
function nameOf(key){
  const k=lower(decodeURIComponent(key));
  const p=players.find(x=>lower(x.username)===k||lower(x.uuid||"").replace(/-/g,"")===k.replace(/-/g,""));
  return p?p.username:null;
}
function stamp(img){
  const m=(img.getAttribute("src")||"").match(IMG);
  if(!m)return;
  const name=nameOf(m[2]);
  const hash=name&&skins.get(lower(name));
  if(!hash)return;
  const params=new URLSearchParams((m[4]||"").slice(1));
  if(params.get("v")===hash)return;
  params.delete("t");params.set("v",hash);
  img.src=m[1]+m[2]+m[3]+"?"+params;
}
const stampAll=()=>document.querySelectorAll("img").forEach(stamp);

// ask for the player's current skin; if it changed, reload that player's pictures
async function check(name){
  const key=lower(name);
  if(busy.has(key))return;
  busy.add(key);
  try{
    const p=players.find(x=>x.username===name);
    const res=await fetch("https://playerdb.co/api/player/minecraft/"+encodeURIComponent(p?.uuid||name),{cache:"no-store"});
    const tex=(await res.json())?.data?.player?.skin_texture||"";
    const hash=tex.split("/").pop();
    if(hash&&skins.get(key)!==hash){skins.set(key,hash);stampAll()}
  }catch(e){}
  busy.delete(key);
}

// players that are on the screen right now
function visibleNames(){
  const set=new Set();
  document.querySelectorAll("[data-player],[data-ctx-player]").forEach(el=>{
    const r=el.getBoundingClientRect();
    if(r.bottom>-200&&r.top<innerHeight+200&&el.offsetParent)set.add(el.dataset.player||el.dataset.ctxPlayer);
  });
  return [...set].slice(0,25);
}
async function sweep(){
  if(document.hidden||typeof players==="undefined")return;
  for(const n of visibleNames())await check(n);
}
setInterval(sweep,45000);
setTimeout(sweep,1500);
setTimeout(sweep,5000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)sweep()});

// a profile is opened: check that player first
const baseProfile=openProfile;
openProfile=name=>{baseProfile(name);check(name)};

// new pictures get the stamp the moment they appear
new MutationObserver(ms=>{
  for(const m of ms){
    if(m.type==="attributes"&&m.target.tagName==="IMG")stamp(m.target);
    m.addedNodes.forEach(n=>{
      if(n.nodeType!==1)return;
      if(n.tagName==="IMG")stamp(n);
      n.querySelectorAll?.("img").forEach(stamp);
    });
  }
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]});
})();
