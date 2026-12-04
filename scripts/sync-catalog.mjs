import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {entries,normalize,facets,renderCards,renderCategories,matches,compare} from "../assets/catalog-core.mjs";
const root=fileURLToPath(new URL("../",import.meta.url));
const check=process.argv.includes("--check"),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const registry=JSON.parse(read("editorial-registry.json")), items=entries(registry), errors=[];
const seen=new Set(),ids=new Set(),covers=new Set(), sitemap=read("sitemap.xml"), prompts=read("prompts/index.html");
for(const a of items){
 if(!/^\/posts\/[a-z0-9-]+\/$/.test(a.path||"")){errors.push("Invalid article path: "+a.path);continue}
 if(seen.has(a.path)||ids.has(a.id)||covers.has(a.cover))errors.push("Duplicate path, id or cover: "+a.path);seen.add(a.path);ids.add(a.id);covers.add(a.cover);
 if(!a.title||!a.summary||!a.published||!a.updated||!a.evidence_status||!a.categories?.length||!a.tags?.length||a.categories[0]!==a.category)errors.push("Incomplete metadata: "+a.path);
 for(const field of ["categories","tags"]){const v=a[field]||[];if(v.some(x=>typeof x!=="string"||!normalize(x))||new Set(v.map(normalize)).size!==v.length)errors.push("Invalid or duplicate "+field+": "+a.path)}
 if(!/^\/assets\/covers\/[a-z0-9-]+\.svg$/.test(a.cover||"")||!fs.existsSync(path.join(root,(a.cover||"").replace(/^\//,""))))errors.push("Missing cover: "+a.path);
 const articlePath=path.join(root,a.path.slice(1),"index.html");if(!fs.existsSync(articlePath)){errors.push("Missing article: "+a.path);continue}
 const page=fs.readFileSync(articlePath,"utf8"), label=page.match(/<article\b[\s\S]*?<div class="meta"><span>([^<]*)<\/span>/)?.[1];
 if(label!==a.categories.join(" · "))errors.push("Article category mismatch: "+a.path);
 if(a.categories.some(c=>["разработка","автоматизация"].includes(normalize(c))))errors.push("Overly broad category: "+a.path);
 if(!sitemap.includes("<loc>https://bogdan0dzuba.github.io"+a.path+"</loc>"))errors.push("Missing sitemap entry: "+a.path);
 for(const p of a.prompts||[]){const id=p.split("#")[1];if(!id||!prompts.includes('id="'+id+'"'))errors.push("Missing prompt: "+p)}
}
const cat=facets(items,"categories"),tags=facets(items,"tags");
for(const a of items){if(!(a.categories||[]).every(c=>cat.some(f=>f.key===normalize(c)))||!(a.tags||[]).every(t=>tags.some(f=>f.key===normalize(t))))errors.push("Unsearchable facet: "+a.path)}
if(errors.length){console.error(errors.join("\n"));process.exit(1)}
const old=read("index.html");let next=old;
for(const [name,value] of [["categories",renderCategories(items)],["cards",renderCards(items)]]){const start="<!-- "+name+":start -->",end="<!-- "+name+":end -->",i=next.indexOf(start),j=next.indexOf(end);if(i<0||j<i)throw Error("Missing markers: "+name);next=next.slice(0,i+start.length)+value+next.slice(j)}
next=next.replace(/(<p id="count" class="count" aria-live="polite">)\d+ материалов/,"$1"+items.length+" материалов").replace(/(<summary>Теги <span class="facet-count">)\d+/,"$1"+tags.length);
if(check&&next!==old){console.error("Catalog is stale. Run node scripts/sync-catalog.mjs and commit index.html.");process.exit(1)}if(!check&&next!==old)fs.writeFileSync(path.join(root,"index.html"),next);
console.log("Catalog OK: "+items.length+" articles, "+cat.length+" categories, "+tags.length+" tags.");
