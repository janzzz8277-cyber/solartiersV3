// Writes SolarTiers/data/skins.json: the CURRENT skin texture code of every player, straight from Mojang.
// Run by .github/workflows/skins.yml (Node 20+). Not loaded by the website.
const fs=require("fs");
const FILES=["SolarTiers/data/players.json","data/players.json"];
const OUT=fs.existsSync("SolarTiers/data")?"SolarTiers/data/skins.json":"data/skins.json";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function get(url,tries=3){
  for(let i=0;i<tries;i++){
    try{
      const r=await fetch(url,{headers:{"User-Agent":"SolarTiers-skins"}});
      if(r.status===429){await sleep(4000*(i+1));continue}
      return r;
    }catch(e){await sleep(1500)}
  }
  return null;
}
async function uuidOf(p){
  if(p.uuid)return String(p.uuid).replace(/-/g,"");
  const r=await get("https://api.mojang.com/users/profiles/minecraft/"+encodeURIComponent(p.username));
  if(!r||!r.ok)return null;            // not a premium account
  return (await r.json()).id||null;
}
async function hashOf(id){
  const r=await get("https://sessionserver.mojang.com/session/minecraft/profile/"+id);
  if(!r||!r.ok)return null;
  const prop=((await r.json()).properties||[]).find(x=>x.name==="textures");
  if(!prop)return null;
  const skin=JSON.parse(Buffer.from(prop.value,"base64").toString()).textures?.SKIN;
  const h=(skin?.url||"").split("/").pop();
  return h?{h,u:id,s:skin.metadata?.model==="slim"?1:0}:null;   // s = 1: slim (thin arms) skin
}

(async()=>{
  const file=FILES.find(f=>fs.existsSync(f));
  if(!file){console.log("players.json not found");return}
  const data=JSON.parse(fs.readFileSync(file,"utf8"));
  const players=Array.isArray(data)?data:data.players||[];
  let old={};try{old=JSON.parse(fs.readFileSync(OUT,"utf8"))}catch(e){}
  const out={};
  for(const p of players){
    if(!p.username)continue;
    let h=null;
    try{const id=await uuidOf(p);if(id)h=await hashOf(id)}catch(e){console.log("failed",p.username,e.message)}
    h=h||old[p.username];               // keep the last known skin when Mojang does not answer
    if(h)out[p.username]=typeof h==="string"?{h}:h;
    await sleep(250);
  }
  const text=JSON.stringify(out,null,2)+"\n";
  if(text!==JSON.stringify(old,null,2)+"\n"){fs.writeFileSync(OUT,text);console.log("updated",OUT)}
  else console.log("no changes");
})();
