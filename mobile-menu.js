// SolarTiers: menu button on phones (Home, Tiers, Discord, FAQ)
// Load LAST:  <script src="mobile-menu.js"></script>
(()=>{
const bar=document.querySelector("header .nav");
const links=bar?.querySelector(".links");
const right=bar?.querySelector(".navright");
if(!bar||!links||!right)return;

document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`
.menu-btn{display:none}

@media(max-width:720px){
 .nav{position:relative}

 /* menu button */
 .menu-btn{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;flex:none;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:#221238;cursor:pointer;transition:background-color .3s var(--ease-smooth)}
 .menu-btn:hover,.nav.menu-open .menu-btn{background:#381c5e}
 .menu-btn:focus-visible{outline:2px solid #c084fc;outline-offset:2px}
 .menu-btn span{display:block;width:17px;height:2px;border-radius:2px;background:#faf5ff;transition:transform .35s var(--ease-smooth),opacity .25s var(--ease-smooth)}
 .nav.menu-open .menu-btn span:nth-child(1){transform:translateY(7px) rotate(45deg)}
 .nav.menu-open .menu-btn span:nth-child(2){opacity:0}
 .nav.menu-open .menu-btn span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}

 /* the page links become a dropdown */
 .nav .links{position:absolute;top:calc(100% + 8px);left:0;right:0;z-index:20;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:4px;padding:8px;overflow:visible;border:0;border-radius:16px;background:#120a21;box-shadow:0 18px 40px #000b;opacity:0;visibility:hidden;transform:translateY(-8px);pointer-events:none;transition:opacity .3s var(--ease-smooth),transform .3s var(--ease-smooth),visibility 0s .3s}
 .nav.menu-open .links{opacity:1;visibility:visible;transform:none;pointer-events:auto;transition:opacity .3s var(--ease-smooth),transform .3s var(--ease-smooth),visibility 0s}
 .nav .links button{justify-content:flex-start;gap:14px;padding:14px 16px;border-radius:12px;font-size:15px}
 .nav .links .nav-page-icon{width:22px;height:22px;flex-basis:22px}
}
`}));

const btn=document.createElement("button");
btn.type="button";
btn.className="menu-btn";
btn.setAttribute("aria-label","Menu");
btn.setAttribute("aria-expanded","false");
btn.setAttribute("aria-controls","navLinks");
btn.innerHTML="<span></span><span></span><span></span>";
links.id="navLinks";
right.append(btn);

const setOpen=open=>{
  bar.classList.toggle("menu-open",open);
  btn.setAttribute("aria-expanded",String(open));
};
btn.addEventListener("click",e=>{
  e.stopPropagation();
  setOpen(!bar.classList.contains("menu-open"));
});
// choosing a page (or pressing Log in) closes the menu
links.addEventListener("click",e=>{if(e.target.closest("button"))setOpen(false)});
right.addEventListener("click",()=>setOpen(false));
// tapping anywhere else, Escape, or turning the phone sideways also closes it
document.addEventListener("click",e=>{if(!e.target.closest("header .nav"))setOpen(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")setOpen(false)});
matchMedia("(min-width:721px)").addEventListener("change",e=>{if(e.matches)setOpen(false)});
})();
