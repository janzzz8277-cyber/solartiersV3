// SolarTiers: publish admin changes to GitHub (works from any device)
(()=>{
const KEY="solartiers_github";
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const actions=document.getElementById("exportBtn").parentElement;
const status=Object.assign(document.createElement("p"),{className:"note"});
const setup=Object.assign(document.createElement("button"),{className:"btn",textContent:"⚙ GITHUB"});
actions.append(setup);
actions.after(status);

const api=cfg=>`https://api.github.com/repos/${cfg.repo}/contents/${cfg.path}`;
const hdr=cfg=>({Authorization:`Bearer ${cfg.token}`,Accept:"application/vnd.github+json"});
let synced=false;

/* Load the newest list from GitHub, so a phone or PC with old data can never overwrite newer players. */
async function pull(){
  const cfg=read();
  if(!cfg)return false;
  status.textContent="Loading the latest players...";
  try{
    const res=await fetch(api(cfg)+"?t="+Date.now(),{headers:hdr(cfg),cache:"no-store"});
    if(res.status===404){synced=true;status.textContent="";return true}
    if(!res.ok)throw new Error(res.status);
    const j=await res.json();
    let text;
    if(j.content){text=new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g,"")),c=>c.charCodeAt(0)))}
    else{const raw=await fetch(j.download_url+"?t="+Date.now(),{cache:"no-store"});text=await raw.text()}
    const d=JSON.parse(text);
    const list=Array.isArray(d)?d:d.players;
    if(!Array.isArray(list))throw new Error("bad file");
    players=list;
    basePersist();           // save locally only, do not publish
    if(typeof renderModes==="function")renderModes();
    if(typeof renderAdminList==="function")renderAdminList();
    render();
    synced=true;
    status.textContent="✔ Up to date with GitHub.";
    return true;
  }catch(e){
    status.textContent="✖ Could not load from GitHub (error "+e.message+"). Check the token and your connection.";
    return false;
  }
}

setup.onclick=async()=>{
  const old=read()||{};
  const repo=prompt("Repository (username/repo)",old.repo||"janzzz8277-cyber/solartiersV3");
  if(!repo)return;
  const path=prompt("Path to players.json in the repository",old.path||"SolarTiers/data/players.json");
  if(!path)return;
  const token=prompt("GitHub token (stays in this browser only)",old.token||"");
  if(!token)return;
  localStorage.setItem(KEY,JSON.stringify({repo:repo.trim(),path:path.trim(),token:token.trim()}));
  synced=false;
  await pull();
};

async function upload(){
  const cfg=read();
  if(!cfg){status.textContent="GitHub is not set up. Press ⚙ GITHUB.";return}
  if(!synced&&!await pull()){status.textContent="✖ Not published: could not load the latest players first. Try again.";return}
  status.textContent="Publishing...";
  const url=api(cfg),headers=hdr(cfg);
  try{
    const current=await fetch(url+"?t="+Date.now(),{headers,cache:"no-store"});
    if(!current.ok&&current.status!==404)throw new Error(current.status);
    const sha=current.ok?(await current.json()).sha:undefined;
    const bytes=new TextEncoder().encode(JSON.stringify({players},null,2));
    // encode in chunks so big files do not break btoa
    let bin="";
    for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));
    const content=btoa(bin);
    const res=await fetch(url,{method:"PUT",headers,body:JSON.stringify({message:"Update players",content,sha})});
    if(!res.ok)throw new Error(res.status);
    status.textContent="✔ Published. Everyone sees it in a minute or two.";
  }catch(e){
    status.textContent="✖ Not published (error "+e.message+"). Check the repository, path and token.";
  }
}
let queue=Promise.resolve(),timer;
function publish(){
  clearTimeout(timer);
  timer=setTimeout(()=>queue=queue.then(upload),800);
}

// every admin change goes through persist()
const basePersist=persist;
persist=()=>{basePersist();if(isAdmin)publish()};

// load the latest list whenever the admin panel opens
const baseOpen=openAdmin;
openAdmin=function(){baseOpen.apply(this,arguments);pull()};

// keep extra fields such as "verified" when editing a player
const button=document.getElementById("savePlayer");
const save=button.onclick;
button.onclick=e=>{
  const old=players.find(p=>p.username===editing);
  const name=document.getElementById("fName").value.trim();
  save.call(button,e);
  const i=players.findIndex(p=>p.username===name);
  if(!old||i<0)return;
  const merged={...old,...players[i]};
  if(old.username!==name)delete merged.uuid;
  players[i]=merged;
  persist();render();
};
})();
