export function normalize(s){return String(s??"").normalize("NFKC").toLocaleLowerCase("ru").replace(/\u0451/g,"е").replace(/\s+/g," ").trim()}

export function esc(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}

export function entries(reg){return reg.articles.filter(a=>a.publication_status==="published")}

export function facets(items,field){const map=new Map();for(const a of items){const seen=new Set();for(const label of a[field]||[]){const key=normalize(label);if(!key||seen.has(key))continue;seen.add(key);const v=map.get(key)||{key,label,count:0};v.count++;map.set(key,v)}}return [...map.values()].sort((a,b)=>a.label.localeCompare(b.label,"ru"))}

export function rank(a,q,body=""){const terms=normalize(q).split(" ").filter(Boolean);const fields=[[a.title,10],[(a.categories||[]).join(" "),6],[(a.tags||[]).join(" "),7],[a.summary,4],[a.evidence_status,2],[a.path,2],[body,1]].map(([s,w])=>[normalize(s),w]);let total=0;for(const term of terms){let score=0;for(const [s,w] of fields)if(s.includes(term))score+=w;if(!score)return -1;total+=score}return total}

export function matches(a,s,body=""){return (!s.category||(a.categories||[]).some(c=>normalize(c)===s.category))&&(s.tags||[]).every(t=>(a.tags||[]).some(v=>normalize(v)===t))&&rank(a,s.q,body)>=0}

export function compare(a,b,s,bodies=new Map()){const newest=()=>String(b.published).localeCompare(String(a.published))||Number(b.id)-Number(a.id)||a.path.localeCompare(b.path);if(s.sort==="title")return a.title.localeCompare(b.title,"ru")||newest();if(s.sort==="oldest")return -newest();if(s.sort==="updated")return String(b.updated||b.published).localeCompare(String(a.updated||a.published))||newest();if(s.sort==="auto"&&s.q){const d=rank(b,s.q,bodies.get(b.path))-rank(a,s.q,bodies.get(a.path));if(d)return d}return newest()}

export function renderCards(items){return [...items].sort((a,b)=>compare(a,b,{sort:"newest"})).map(a=>`<a class="card card-link" href="${esc(a.path)}" data-category="${esc(a.category)}" data-categories="${esc(a.categories.join("|"))}" data-tags="${esc(a.tags.join(" "))}" data-entry="${esc(JSON.stringify(a))}"><div class="cover"><img src="${esc(a.cover)}" alt="" width="640" height="330" loading="lazy" decoding="async"></div><div class="card-body"><div class="meta"><span class="card-categories">${a.categories.map(c=>`<span class="category-label">${esc(c)}</span>`).join("")}</span><time datetime="${esc(a.published)}">${esc(a.published.split("-").reverse().join("."))}</time></div><h3>${esc(a.title)}</h3><p>${esc(a.summary)}</p></div></a>`).join("")}

export function renderCategories(items){return [{key:"",label:"Все материалы",count:items.length},...facets(items,"categories")].map(c=>`<button type="button" data-category-filter="${esc(c.key)}" aria-pressed="${c.key===""}"><span>${esc(c.label)}</span><span class="facet-count">${c.count}</span></button>`).join("")}
