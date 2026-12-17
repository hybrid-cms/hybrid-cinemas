const client=window.supabase.createClient(window.HC_SUPABASE_URL,window.HC_SUPABASE_PUBLISHABLE_KEY);
let movieCache=[];let currentPage=1;const PAGE_SIZE=10;
function safeUrl(s){try{const u=new URL(s);return ["https:","http:"].includes(u.protocol)?u.href:""}catch{return ""}}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function loadMovies(){const empty=document.getElementById("empty");empty.textContent="Loading movies…";const {data,error}=await client.from("movies").select("*").eq("published",true).order("created_at",{ascending:false});if(error){empty.textContent="Database error: "+error.message;console.error("HYBRID CINEMAS Supabase load error:",error);return}movieCache=(data||[]).map(m=>({...m,year:m.release_year,poster:m.poster_url,videoUrl:m.watch_url,episodes:Array.isArray(m.episodes_jsonb)&&m.episodes_jsonb.length?m.episodes_jsonb:(Array.isArray(m.episodes)?m.episodes:[])}));render()}
function render(){
 const grid=document.getElementById("movieGrid");if(!grid)return;
 const q=(document.getElementById("search")?.value||"").toLowerCase(),lang=document.querySelector(".filter.active")?.dataset.lang||"All";
 const list=movieCache.filter(m=>(lang==="All"||m.language===lang)&&(`${m.title} ${m.genre||""} ${m.language} ${m.year||""}`).toLowerCase().includes(q));
 const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));currentPage=Math.min(currentPage,pages);
 const visible=list.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
 grid.innerHTML=visible.map(m=>`<a class="movie-card" href="movie.html?id=${encodeURIComponent(m.id)}"><div class="poster">${m.poster&&safeUrl(m.poster)?`<img src="${safeUrl(m.poster)}" alt="">`:`<div class="poster-placeholder">${escapeHtml(m.title)}</div>`}</div><div class="movie-info"><h3>${escapeHtml(m.title)}</h3><div class="meta">${escapeHtml(m.language)} · ${escapeHtml(m.year||"Year not set")} · ${escapeHtml(m.genre||"Film")}</div>${m.episodes.length?`<div class="meta episode-count">${m.episodes.length} EPISODES</div>`:""}</div></a>`).join("");
 document.getElementById("empty").classList.toggle("hidden",list.length!==0);if(!list.length)document.getElementById("empty").textContent=movieCache.length?"No movies found. Please try another search.":"No movies published yet. Please check back soon.";
 let pager=document.getElementById("moviePagination");if(!pager){pager=document.createElement("div");pager.id="moviePagination";pager.className="pagination";grid.after(pager)}
 pager.innerHTML=pages>1?`<button class="page-btn" data-page="${currentPage-1}" ${currentPage===1?"disabled":""}>← Previous</button><span>PAGE ${currentPage} OF ${pages}</span><button class="page-btn" data-page="${currentPage+1}" ${currentPage===pages?"disabled":""}>Next →</button>`:"";
 pager.querySelectorAll("[data-page]").forEach(btn=>btn.addEventListener("click",()=>{currentPage=Number(btn.dataset.page);render();document.getElementById("movies").scrollIntoView({behavior:"smooth"})}));
}
function showMovie(id){const m=movieCache.find(x=>String(x.id)===decodeURIComponent(id));if(!m)return;const v=safeUrl(m.videoUrl||"");const seasons=[...new Set(m.episodes.map(e=>e.season||"Episodes"))];const episodeHtml=m.episodes.length?seasons.map(season=>`<section class="episode-season"><h3>${escapeHtml(season)}</h3>${m.episodes.filter(e=>(e.season||"Episodes")===season).map(e=>{const url=safeUrl(e.url||"");return url?`<a class="episode-link" href="${url}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(e.title||"Episode")}</span><b>WATCH ↗</b></a>`:`<p class="warning">Invalid episode link: ${escapeHtml(e.title||"Episode")}</p>`}).join("")}</section>`).join(""):"";document.getElementById("modalContent").innerHTML=`<p class="eyebrow">${escapeHtml(m.language)} · ${escapeHtml(m.year||"")}</p><h2>${escapeHtml(m.title)}</h2><p>${escapeHtml(m.description||"")}</p>${v?`<a class="watch-link" href="${v}" target="_blank" rel="noopener noreferrer">WATCH MOVIE ↗</a>`:""}${episodeHtml}${!v&&!m.episodes.length?`<p class="warning">A verified, authorized viewing link has not been added yet.</p>`:""}`;document.getElementById("movieModal").classList.remove("hidden")}
function closeMovie(){document.getElementById("movieModal")?.classList.add("hidden")}
document.addEventListener("DOMContentLoaded",()=>{document.getElementById("year").textContent=new Date().getFullYear();document.getElementById("search")?.addEventListener("input",()=>{currentPage=1;render()});document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelector(".filter.active")?.classList.remove("active");b.classList.add("active");currentPage=1;render()}));document.getElementById("movieModal")?.addEventListener("click",e=>{if(e.target.id==="movieModal")closeMovie()});loadMovies()});

const requestForm=document.getElementById("requestForm");
requestForm?.addEventListener("submit",async e=>{
 e.preventDefault();
 const status=document.getElementById("requestStatus");
 const title=document.getElementById("requestTitle").value.trim();
 if(!title){status.textContent="Please enter a movie name.";return}
 status.textContent="Submitting request…";
 const {error}=await client.from("movie_requests").insert({
  movie_title:title,
  release_year:Number(document.getElementById("requestYear").value),
  language:document.getElementById("requestLanguage").value,
  requester_name:document.getElementById("requestName").value.trim()||null,
  message:document.getElementById("requestMessage").value.trim()||null
 });
 if(error){console.error("Movie request error:",error);status.textContent="Could not submit right now. Please try again later.";return}
 requestForm.reset();
 status.textContent="Request submitted! Thank you for your suggestion.";
});
