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
const directory=path.join(root,"data/hmtc-directory");
const downloadManifest=JSON.parse(fs.readFileSync(path.join(directory,"certificate-downloads.json"),"utf8"));
const downloads=Object.create(null);
for(const entry of downloadManifest.certificates){
 const id=entry.certificate_number;
 if(typeof id!=="string"||!id.trim()||Object.hasOwn(downloads,id)) throw new Error("Invalid or duplicate certificate download: "+id);
 if(!/^certificates\/[A-Za-z0-9][A-Za-z0-9._-]*\.pdf$/.test(entry.file||"")) throw new Error("Invalid certificate file for "+id);
 if(!/^[A-Za-z0-9][A-Za-z0-9._-]*\.pdf$/.test(entry.filename||"")) throw new Error("Invalid certificate filename for "+id);
 const bytes=fs.readFileSync(path.join(directory,entry.file));
 if(bytes.subarray(0,5).toString()!=="%PDF-") throw new Error("Certificate is not a PDF: "+id);
 const digest=crypto.createHash("sha256").update(bytes).digest("hex");
 if(digest!==entry.sha256) throw new Error("Certificate checksum mismatch: "+id);
 const published=entry.file.replace(/\.pdf$/,"-"+digest.slice(0,12)+".pdf");
 write("static/hmtc-directory/"+published,bytes);
 downloads[id]={href:"/static/hmtc-directory/"+published,filename:entry.filename};
}

for(const name of fs.readdirSync(path.join(src,"assets"))) write("static/hmtc-directory/"+name,fs.readFileSync(path.join(src,"assets",name)));
write("static/hmtc-directory/styles.css",fs.readFileSync(path.join(src,"styles.css")));
for(const page of pages){
 let html=fs.readFileSync(path.join(src,page),"utf8");
 if(page==="verify.html"){
  const marker="<!-- certificate-downloads -->";
  if(!html.includes(marker)) throw new Error("Missing certificate download marker");
  const escape=v=>String(v).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  // Each verification record identifies itself with data-certificate-number.
  html=html.replace(/<(dd|div)([^>]*data-certificate-number="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/g,(whole,tag,attrs,id,inner)=>{
   const item=Object.hasOwn(downloads,id)?downloads[id]:null;
   const anchor=/<a class="btn ghost certificate-download"[^>]*>Download certificate \(PDF\)<\/a>/;
   if(!anchor.test(inner)) return whole;
   const existing=/<a class="btn ghost certificate-download" id="([^"]+)"/.exec(inner);
   const idAttr=existing?' id="'+existing[1]+'"':"";
   const link=item
    ? '<a class="btn ghost certificate-download"'+idAttr+' href="'+escape(item.href)+'" download="'+escape(item.filename)+'">Download certificate (PDF)</a>'
    : '<a class="btn ghost certificate-download"'+idAttr+' hidden>Download certificate (PDF)</a>';
   return '<'+tag+attrs+'>'+inner.replace(anchor,()=>link)+'</'+tag+'>';
  });
  const json=JSON.stringify(downloads).replace(/</g,"\\u003c");
  html=html.replace(marker,()=>'<script type="application/json" id="certificate-downloads">'+json+'</script>');
 }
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
