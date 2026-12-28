// SolarTiers: testers list in the admin panel (published to data/testers.json on GitHub)
(()=>{
const KEY="solartiers_github";
const cfg=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const host=document.getElementById("exportBtn").parentElement;
if(!host)return;
const box=document.createElement("div");
box.style.cssText="margin-top:18px;padding-top:14px;border-top:1px solid var(--line,#ffffff22)";
box.innerHTML=`<div class="field"><label>TESTERS (<span id="tCount">0</span>)</label></div>
<div class="plist" id="tList" style="max-height:150px"></div>
<div class="field"><label>TESTER USERNAME</label><input id="tName" placeholder="e.g. Kradusss"></div>
<div class="field"><label>REGION</label><select id="tRegion"></select></div>
<div class="field"><label>MODES</label><div id="tModes" style="display:flex;flex-wrap:wrap;gap:6px 14px"></div></div>
<div class="actions"><button class="btn primary" id="tSave">SAVE TESTER</button><button class="btn" id="tNew">NEW</button></div>
<p class="note" id="tStatus"></p>`;
host.parentElement.append(box);
const $=id=>document.getElementById(id);
$("tRegion").innerHTML=regions.map(r=>`<option>${r}</option>`).join("");
$("tModes").innerHTML=gm.map(m=>`<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" value="${m}">${m}</label>`).join("");
let testers=[],editing=null;
const status=t=>$("tStatus").textContent=t;
const url=c=>`https://api.github.com/repos/${c.repo}/contents/${c.path.replace(/[^\/]*$/,"testers.json")}`;
const hdr=c=>({Authorization:`Bearer ${c.token}`,Accept:"application/vnd.github+json"});

function draw(){
  $("tCount").textContent=testers.length;
  $("tList").innerHTML=testers.length?testers.map((t,i)=>`<div class="prow" style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:6px 8px"><span data-edit="${i}" style="cursor:pointer;flex:1"><b>${t.name}</b> <small>${t.region||""} · ${(t.modes||[]).join(", ")}</small></span><button class="btn danger" data-del="${i}" style="padding:4px 10px">✕</button></div>`).join(""):'<p class="note">No testers yet.</p>';
  if(window.__renderTesters)window.__renderTesters(testers);
}
function fill(t){
  editing=t?t.name:null;
  $("tName").value=t?t.name:"";
  $("tRegion").value=t?.region||regions[0];
  $("tModes").querySelectorAll("input").forEach(c=>c.checked=!!t&&(t.modes||[]).includes(c.value));
}
async function pull(){
  const c=cfg();if(!c){status("GitHub is not set up. Press ⚙ GITHUB first.");return false}
  try{
    const r=await fetch(url(c)+"?t="+Date.now(),{headers:hdr(c),cache:"no-store"});
    if(r.status===404){testers=[];draw();return true}
    if(!r.ok)throw new Error(r.status);
    const j=await r.json();
    const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g,"")),ch=>ch.charCodeAt(0))));
    testers=Array.isArray(d)?d:(d.testers||[]);draw();return true;
  }catch(e){status("✖ Could not load testers (error "+e.message+").");return false}
}
let queue=Promise.resolve();
function publish(){queue=queue.then(async()=>{
  const c=cfg();if(!c){status("GitHub is not set up. Press ⚙ GITHUB first.");return}
  status("Publishing...");
  try{
    const cur=await fetch(url(c)+"?t="+Date.now(),{headers:hdr(c),cache:"no-store"});
    if(!cur.ok&&cur.status!==404)throw new Error(cur.status);
    const sha=cur.ok?(await cur.json()).sha:undefined;
    const bytes=new TextEncoder().encode(JSON.stringify({testers},null,2));
    let bin="";for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));
    const res=await fetch(url(c),{method:"PUT",headers:hdr(c),body:JSON.stringify({message:"Update testers",content:btoa(bin),sha})});
    if(!res.ok)throw new Error(res.status);
    status("✔ Published. Everyone sees it in a minute or two.");
  }catch(e){status("✖ Not published (error "+e.message+"). Check the token.")}
})}

$("tSave").onclick=async()=>{
  const name=$("tName").value.trim();
  if(!/^[A-Za-z0-9_]{2,16}$/.test(name)){status("Enter a valid Minecraft username.");return}
  if(!await pull())return;   // always start from the newest list
  const t={name,region:$("tRegion").value,modes:[...$("tModes").querySelectorAll("input:checked")].map(c=>c.value)};
  const i=testers.findIndex(x=>x.name.toLowerCase()===(editing||name).toLowerCase());
  if(i>=0)testers[i]={...testers[i],...t};else testers.push(t);
  draw();fill(null);publish();
};
$("tNew").onclick=()=>fill(null);
$("tList").onclick=async e=>{
  const d=e.target.closest("[data-del]"),ed=e.target.closest("[data-edit]");
  if(d){const t=testers[+d.dataset.del];if(!t||!confirm("Remove "+t.name+"?"))return;if(!await pull())return;testers=testers.filter(x=>x.name!==t.name);draw();publish()}
  else if(ed)fill(testers[+ed.dataset.edit]);
};
const baseOpen=openAdmin;
openAdmin=function(){baseOpen.apply(this,arguments);pull()};
draw();
})();
