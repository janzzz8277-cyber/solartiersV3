// SolarTiers: follow name and skin changes by UUID
(()=>{
let done=null;
const hour=()=>Math.floor(Date.now()/36e5);

async function sync(){
  if(done===players||!players.length)return;
  const list=done=players;
  let changed=false;
  for(const p of list){
    try{
      const res=await fetch("https://playerdb.co/api/player/minecraft/"+encodeURIComponent(p.uuid||p.username),{cache:"no-store"});
      if(!res.ok)continue;
      const info=(await res.json())?.data?.player;
      if(!info?.id)continue;
      if(!p.uuid){p.uuid=info.id;changed=true}
      else if(info.username&&info.username!==p.username){p.username=info.username;changed=true}
    }catch(e){console.warn("UUID lookup failed:",p.username,e)}
  }
  if(!changed||list!==players)return;
  if(localStorage.getItem("solartiers_players"))persist();
  render();
}

// use the UUID in skin pictures, and refresh them every hour
const SKIN=/(mc-heads\.net\/(?:avatar|body)\/|render\.crafty\.gg\/3d\/bust\/)([^\/?]+)([^?]*)$/;
function fix(img){
  const m=(img.getAttribute("src")||"").match(SKIN);
  if(!m)return;
  const name=decodeURIComponent(m[2]);
  const p=players.find(x=>x.username===name||x.uuid===name);
  const id=p?.uuid||m[2];
  const bust=m[1].startsWith("render.crafty");
  if(!bust&&!p?.uuid)return;
  if(bust){img.style.objectFit="cover";img.style.objectPosition="top"}
  img.src=bust?`https://mc-heads.net/body/${id}/200?t=${hour()}`:`https://${m[1]}${id}${m[3]}?t=${hour()}`;
}

// pictures already on the page
document.querySelectorAll("img").forEach(fix);
new MutationObserver(changes=>{
  changes.forEach(c=>{
    if(c.type==="attributes")fix(c.target);
    else c.addedNodes.forEach(n=>{
      if(n.nodeType!==1)return;
      if(n.tagName==="IMG")fix(n);
      n.querySelectorAll("img").forEach(fix);
    });
  });
  sync();
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]});

// keep the UUID when the admin edits a player
const button=document.getElementById("savePlayer");
const save=button.onclick;
button.onclick=e=>{
  const oldName=editing;
  const uuid=players.find(p=>p.username===oldName)?.uuid;
  const newName=document.getElementById("fName").value.trim();
  save.call(button,e);
  const p=players.find(x=>x.username===newName);
  if(p&&uuid&&oldName===newName){p.uuid=uuid;persist();render()}
  else if(p){done=null;sync()}
};

sync();
})();
