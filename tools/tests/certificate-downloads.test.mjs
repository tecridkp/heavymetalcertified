import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");

function fixture(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"certificate-downloads-"));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 fs.cpSync(path.join(root,"data/hmtc-directory"),path.join(dir,"data/hmtc-directory"),{recursive:true});
 fs.mkdirSync(path.join(dir,"tools"));
 fs.copyFileSync(path.join(root,"tools/postbuild-hmtc-directory.mjs"),path.join(dir,"tools/postbuild-hmtc-directory.mjs"));
 return dir;
}
const run=dir=>execFileSync(process.execPath,[path.join(dir,"tools/postbuild-hmtc-directory.mjs")],{cwd:dir,stdio:"pipe"});
const read=dir=>fs.readFileSync(path.join(dir,"public/verify.html"),"utf8");
const manifest=dir=>JSON.parse(fs.readFileSync(path.join(dir,"data/hmtc-directory/certificate-downloads.json"),"utf8"));
function save(dir,data){fs.writeFileSync(path.join(dir,"data/hmtc-directory/certificate-downloads.json"),JSON.stringify(data));}

test("publishes each certificate PDF beside its own verification record",t=>{
 const dir=fixture(t);
 run(dir);
 for(const entry of manifest(dir).certificates){
  const html=read(dir);
  const href="/static/hmtc-directory/"+entry.file.replace(/\.pdf$/,"-"+entry.sha256.slice(0,12)+".pdf");
  assert.ok(html.includes('href="'+href+'"'));
  assert.equal(crypto.createHash("sha256").update(fs.readFileSync(path.join(dir,"public",href))).digest("hex"),entry.sha256);
 }

 const data=manifest(dir);
 const second={...data.certificates[0],certificate_number:"TEST-CERTIFICATE-2",filename:"second-certificate.pdf"};
 data.certificates.push(second);
 save(dir,data);
 const page=path.join(dir,"data/hmtc-directory/site/verify.html");
 fs.appendFileSync(page,'<dl><dd data-certificate-number="TEST-CERTIFICATE-2"><div class="verify-certificate-links"><a class="btn ghost certificate-download" hidden>Download certificate (PDF)</a></div></dd></dl>');
 run(dir);
 assert.match(read(dir),/data-certificate-number="TEST-CERTIFICATE-2"[^\n]*download="second-certificate\.pdf"/);
});

test("omits the download when a certificate has no PDF entry",t=>{
 const dir=fixture(t);
 save(dir,{certificates:[]});
 run(dir);
 assert.match(read(dir),/<a class="btn ghost certificate-download" id="certificate-download" hidden>Download certificate \(PDF\)<\/a>/);
});

test("rejects a certificate PDF whose checksum does not match",t=>{
 const dir=fixture(t);
 const data=manifest(dir);
 data.certificates[0].sha256="0".repeat(64);
 save(dir,data);
 assert.throws(()=>run(dir));
});
