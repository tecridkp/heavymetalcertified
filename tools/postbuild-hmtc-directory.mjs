#!/usr/bin/env node
// Publish the approved HMTc directory template at the public brand, product and
// verification routes. Source: Second Brain standards/hmtc-directory-page-template/.
// Kasandrinos only: Karen granted a one-time exception on December 31, 2026 to
// show this brand as certified before its licensing agreement is signed.
// Do not add another brand without a signed agreement and a passing test.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root=process.cwd();
const src=path.join(root,"data/hmtc-directory/site");
const pub=path.join(root,"public");
const production=process.env.VERCEL_ENV==="production";
const pages=["brands.html","brands/kasandrinos.html","brands/kasandrinos/products/organic-extra-virgin-olive-oil.html","verify.html"];
const logo=path.join(src,"assets/hmtc-logo-final-2026-12-31.png");
const hash=crypto.createHash("sha256").update(fs.readFileSync(logo)).digest("hex");
if(hash!=="3c0736c8daab0312c95c6cd7e8645b50b3173a2d8f48f3becf5200a2da618a43") throw new Error("HMTc directory logo does not match the canonical file");

function write(rel,data){
 const dest=path.join(pub,rel);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.writeFileSync(dest,data);
}
for(const name of fs.readdirSync(path.join(src,"assets"))) write("static/hmtc-directory/"+name,fs.readFileSync(path.join(src,"assets",name)));
write("static/hmtc-directory/styles.css",fs.readFileSync(path.join(src,"styles.css")));
for(const page of pages){
 let html=fs.readFileSync(path.join(src,page),"utf8");
 if(/[\u2013\u2014]/.test(html)) throw new Error("Dash violation in "+page);
 if(production){
  html=html.replace('<div class="preview-bar">Preview</div>',"")
   .replace('<meta name="robots" content="noindex, nofollow">','<meta name="robots" content="index, follow">');
 }
 write(page,html);
}
const sitemap=path.join(pub,"sitemap.xml");
if(fs.existsSync(sitemap)){
 let xml=fs.readFileSync(sitemap,"utf8");
 const existing=new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
 if(xml.includes("</urlset>")){
  const add=pages.map(p=>"https://heavymetalcertified.com/"+p.replace(/\.html$/,"")).filter(u=>!existing.has(u));
  xml=xml.replace("</urlset>",add.map(u=>"  <url><loc>"+u+"</loc></url>\n").join("")+"</urlset>");
  fs.writeFileSync(sitemap,xml);
 }
}
console.log("postbuild-hmtc-directory: published "+pages.length+" directory pages ("+(production?"production":"preview")+")");
