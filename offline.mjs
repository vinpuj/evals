// Generate a content-addressed app shell from all build outputs, including lazy chunks.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== "sw.js")
  .map((f) => ("./" + f.parentPath + "/" + f.name).replace("./dist/", "./"))
  .sort();
const hash = createHash("sha256");
for (const file of files)
  hash.update(file).update(readFileSync("dist/" + file));
writeFileSync(
  "dist/sw.js",
  `
const prefix='atlas-evals-'+self.registration.scope+'-'
const cacheName=prefix+'${hash.digest("hex").slice(0, 16)}'
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(${JSON.stringify(["./", ...files])}))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET' && e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request,{ignoreSearch:true,ignoreVary:true}))||fetch(e.request)))
})`,
);
