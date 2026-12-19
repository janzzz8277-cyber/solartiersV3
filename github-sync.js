// SolarTiers: publish admin changes to GitHub
(()=>{
const KEY="solartiers_github";
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const actions=document.getElementById("exportBtn").parentElement;
const status=Object.assign(document.createElement("p"),{className:"note"});
const setup=Object.assign(document.createElement("button"),{className:"btn",textContent:"⚙ GITHUB"});
actions.append(setup);
actions.after(status);

setup.onclick=()=>{
  const old=read()||{};
  const repo=prompt("Repository (username/repo)",old.repo||"janzzz8277-cyber/solartiersV3");
  if(!repo)return;
  const path=prompt("Path to players.json in the repository",old.path||"SolarTiers/data/players.json");
  if(!path)return;
  const token=prompt("GitHub token (stays in this browser only)",old.token||"");
  if(!token)return;
  localStorage.setItem(KEY,JSON.stringify({repo:repo.trim(),path:path.trim(),token:token.trim()}));
  publish();
};

async function upload(){
  const cfg=read();
  if(!cfg){status.textContent="GitHub is not set up. Press ⚙ GITHUB.";return}
  status.textContent="Publishing...";
  const url=`https://api.github.com/repos/${cfg.repo}/contents/${cfg.path}`;
  const headers={Authorization:`Bearer ${cfg.token}`,Accept:"application/vnd.github+json"};
  try{
    const current=await fetch(url,{headers,cache:"no-store"});
    if(!current.ok&&current.status!==404)throw new Error(current.status);
    const sha=current.ok?(await current.json()).sha:undefined;
    const bytes=new TextEncoder().encode(JSON.stringify({players},null,2));
    // encode in chunks so big files do not break btoa
    let bin="";
    for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));
    const content=btoa(bin);
    const res=await fetch(url,{method:"PUT",headers,body:JSON.stringify({message:"Update players",content,sha})});
    if(!res.ok)throw new Error(res.status);
    status.textContent="✔ Published. The live site updates in a minute or two.";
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
