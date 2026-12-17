const client=window.supabase.createClient(window.HC_SUPABASE_URL,window.HC_SUPABASE_PUBLISHABLE_KEY);
const root=document.getElementById("movieDetail");
function safeUrl(s){try{const u=new URL(s);return ["https:","http:"].includes(u.protocol)?u.href:""}catch{return ""}}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function loadMovie(){
 const id=new URLSearchParams(location.search).get("id");if(!id){root.textContent="Movie not found.";return}
 const {data:m,error}=await client.from("movies").select("*").eq("id",id).eq("published",true).maybeSingle();
 if(error||!m){root.textContent="This movie is unavailable or has not been published.";return}
 document.title=m.title+" | HYBRID CINEMAS";
 const poster=safeUrl(m.poster_url||""),rs=m.resolutions&&typeof m.resolutions==="object"?m.resolutions:{};
 const rows=["480p","720p","1080p","4K"].map(n=>{const u=safeUrl(rs[n]||"");return u?`<div class="resolution-row"><strong>${n}</strong><a href="${u}" target="_blank" rel="noopener noreferrer">DOWNLOAD HBDCMS ↓</a></div>`:`<div class="resolution-row unavailable"><strong>${n}</strong><span>Link not available</span></div>`}).join("");
 const legacyLink=safeUrl(m.watch_url||"");\n const legacyDownload=legacyLink?`<a class="legacy-exclusive-link" href="${legacyLink}" target="_blank" rel="noopener noreferrer">DOWNLOAD HYBRID CINEMAS EXCLUSIVE LINK ↓</a>`:"";\n const eps=Array.isArray(m.episodes)?m.episodes:[];
 const episodes=eps.length?`<section class="detail-episodes"><h2>Episodes</h2>${eps.map(e=>{const u=safeUrl(e.url||"");return u?`<a class="episode-link" href="${u}" target="_blank" rel="noopener noreferrer"><span>${esc(e.season||"")} · ${esc(e.title||"Episode")}</span><b>OPEN ↗</b></a>`:""}).join("")}</section>`:"";
 root.className="detail-card";
 root.innerHTML=`<div>${poster?`<img class="detail-poster" src="${poster}" alt="${esc(m.title)} poster">`:`<div class="detail-poster detail-poster-placeholder">${esc(m.title)}</div>`}</div><div><p class="eyebrow">${esc(m.language||"")} · ${esc(m.release_year||"")}</p><h1>${esc(m.title)}</h1><p>${esc(m.description||"Movie details and authorized viewing links.")}</p><p class="meta">${esc(m.genre||"Film")}</p><section class="resolution-panel"><h2>HYBRID Download Links</h2><div class="resolution-list">${rows}</div></section>${legacyDownload}${episodes}</div>`;
}
loadMovie();