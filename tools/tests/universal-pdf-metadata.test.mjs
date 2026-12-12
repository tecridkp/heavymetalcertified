// Universal PDF + DOI publishing guard (12 Dec 2026, second brain
// standards/UNIVERSAL-PDF-DOI-PUBLISHING-STANDARD.md). Fails the moment ANY committed
// standard PDF loses the linked ORCID iD icon, the XMP/PRISM DOI metadata, or its
// descriptive download filename and cite-as header, so the olive-oil fixes stay universal.
import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { standardDownloadFilename, standardDocTitle, productBase, standardIdOf, BRAND } from "../lib/pdf-identity.mjs"
import { buildXmp, normalizeMeta } from "../pdf/pdf-metadata.mjs"
import { buildRules, SOURCE_PREFIX } from "../build-pdf-headers.mjs"

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const PDF_DIR = path.join(REPO, "content/static/standards")
const MD_DIR = path.join(REPO, "content/standards")
const ORCID = "https://orcid.org/0000-0002-2348-7259"
const fm = (slug) => {
  const md = fs.readFileSync(path.join(MD_DIR, slug + ".md"), "utf8")
  const m = md.match(/^cert_doi:\s*"?([^"\n]*)"?/m)
  return { doi: m && m[1] !== "null" ? m[1] : null }
}
const slugs = fs.readdirSync(PDF_DIR).filter((f) => f.endsWith(".pdf")).map((f) => f.slice(0, -4)).filter((s) => fs.existsSync(path.join(MD_DIR, s + ".md")))

test("descriptive download filename is strict ASCII and matches the house pattern", () => {
  const f = standardDownloadFilename({ title: "Olive oil (virgin, refined, pomace): HMTc standard", edition: "2026.1", standardId: "HMTC-STD-30" })
  assert.equal(f, "Heavy-Metal-Tested-and-Certified-Olive-Oil-Standard-2026-1-HMTC-STD-30.pdf")
  assert.equal(standardDownloadFilename({ title: "Antiperspirant (Al-salt) \u2014 HMTc Standard", year: "2026-08-17" }), "Heavy-Metal-Tested-and-Certified-Antiperspirant-Standard-2026.pdf")
  assert.equal(standardIdOf({ doi: "10.83138/hmtc.std.26.aas-injectable" }), "HMTC-STD-26")
  assert.equal(productBase("Caf\u00e9 au lait \u2014 HMTc Standard"), "Caf\u00e9 Au Lait")
  assert.match(standardDownloadFilename({ title: "Caf\u00e9 au lait \u2014 HMTc Standard", year: "2026" }), /^[A-Za-z0-9._-]+$/)
  assert.equal(standardDocTitle({ title: "Olive oil (virgin, refined, pomace): HMTc standard", edition: "2026.1" }), BRAND + " Olive Oil Standard 2026.1")
})

test("XMP packet carries Dublin Core + PRISM DOI and no em or en dashes", () => {
  const m = normalizeMeta({ title: "A \u2014 B", author: "Karen Pendergrass; Institute of Contaminant Standards", creators: ["Institute of Contaminant Standards", "Karen Pendergrass"], publisher: "Institute of Contaminant Standards", subject: "S", rights: "R", keywords: ["k"], doi: "10.83138/x", url: "https://heavymetalcertified.com/standards/x" })
  const x = buildXmp(m)
  for (const tag of ["dc:title", "dc:creator", "dc:publisher", "dc:rights", "dc:identifier", "prism:doi", "pdfx:doi"]) assert.ok(x.includes("<" + tag + ">"), tag)
  assert.ok(x.includes("<prism:doi>10.83138/x</prism:doi>"))
  assert.ok(x.startsWith("<?xpacket begin=") && x.trim().endsWith('<?xpacket end="w"?>'))
  assert.ok(!/[\u2013\u2014]/.test(x))
})

test("EVERY committed standard PDF has the linked ORCID iD icon and XMP/PRISM DOI metadata", () => {
  assert.ok(slugs.length > 300, "expected the full standards set, got " + slugs.length)
  const missing = []
  for (const s of slugs) {
    const bytes = fs.readFileSync(path.join(PDF_DIR, s + ".pdf")).toString("latin1")
    const { doi } = fm(s)
    if (!bytes.includes("/URI (" + ORCID + ")")) missing.push(s + ": no ORCID iD link")
    if (!bytes.includes("<x:xmpmeta")) missing.push(s + ": no XMP packet")
    if (!bytes.includes('<dc:title><rdf:Alt><rdf:li xml:lang="x-default">Heavy Metal Tested &amp; Certified ')) missing.push(s + ": dc:title not branded")
    if (doi && !bytes.includes("<prism:doi>" + doi + "</prism:doi>")) missing.push(s + ": no prism:doi " + doi)
  }
  assert.deepEqual(missing, [])
})

test("vercel.json serves every standard PDF with a descriptive filename and RFC 8574 cite-as", () => {
  const v = JSON.parse(fs.readFileSync(path.join(REPO, "vercel.json"), "utf8"))
  const committed = v.headers.filter((r) => r.source.startsWith(SOURCE_PREFIX))
  assert.deepEqual(committed, buildRules(), "run node tools/build-pdf-headers.mjs and commit vercel.json")
  assert.equal(committed.length, slugs.length)
  for (const r of committed) {
    const cd = r.headers.find((h) => h.key === "Content-Disposition")
    assert.match(cd.value, /^inline; filename="Heavy-Metal-Tested-and-Certified-[A-Za-z0-9._-]+\.pdf"$/)
    const slug = r.source.slice(SOURCE_PREFIX.length, -4)
    const { doi } = fm(slug)
    const link = r.headers.find((h) => h.key === "Link")
    if (doi) assert.equal(link.value, "<https://doi.org/" + doi + '>; rel="cite-as"')
    else assert.equal(link, undefined)
  }
})
