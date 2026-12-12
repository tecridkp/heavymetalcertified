#!/usr/bin/env node
// build-pdf-headers.mjs: write per-PDF HTTP headers for EVERY committed standard PDF into
// vercel.json, so each PDF downloads under a descriptive, citable filename and points
// machines at its DOI. Universal rule from 12 Dec 2026 (second brain:
// standards/UNIVERSAL-PDF-DOI-PUBLISHING-STANDARD.md).
//   Content-Disposition: inline; filename="Heavy-Metal-Tested-and-Certified-<Product>-Standard-<Edition|Year>[-<StdID>].pdf"
//   Link: <https://doi.org/<doi>>; rel="cite-as"   (FAIR Signposting, RFC 8574; only when minted)
// The canonical short URLs (/standards/<slug>.pdf and /static/standards/<slug>.pdf) never change.
// Usage: node tools/build-pdf-headers.mjs          (rewrite vercel.json)
//        node tools/build-pdf-headers.mjs --check  (prebuild gate: fail on drift)
import fs from "node:fs"
import path from "node:path"
import { standardDownloadFilename } from "./lib/pdf-identity.mjs"

const REPO = process.cwd()
const PDF_DIR = path.join(REPO, "content/static/standards")
const MD_DIR = path.join(REPO, "content/standards")
const ED_DIR = path.join(REPO, "data/standards/editions")
const VERCEL = path.join(REPO, "vercel.json")
export const SOURCE_PREFIX = "/(static/standards|standards)/"

function fmOf(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---/)
  const fm = {}
  if (m) for (const line of m[1].split("\n")) { const mm = line.match(/^([A-Za-z_]+):\s*(.*)$/); if (mm) fm[mm[1]] = mm[2].replace(/^["']|["']$/g, "").trim() }
  return fm
}
const nn = (v) => (v && String(v).toLowerCase() !== "null" ? String(v) : null)

export function headerRuleFor(slug, fm, ed) {
  const doi = ed ? ed.doi : nn(fm.cert_doi)
  const filename = standardDownloadFilename({
    title: fm.title || slug,
    edition: ed ? ed.edition : nn(fm.edition),
    year: ed ? ed.dates.valid_from : nn(fm.effective_date) || "2026",
    standardId: ed ? ed.standard_id : nn(fm.standard_id),
    doi,
  })
  if (!/^[A-Za-z0-9._-]+\.pdf$/.test(filename)) throw new Error("unsafe filename for " + slug + ": " + filename)
  const headers = [{ key: "Content-Disposition", value: 'inline; filename="' + filename + '"' }]
  if (doi) headers.push({ key: "Link", value: "<https://doi.org/" + doi + '>; rel="cite-as"' })
  return { source: SOURCE_PREFIX + slug + ".pdf", headers }
}

export function buildRules() {
  const rules = []
  for (const f of fs.readdirSync(PDF_DIR).filter((x) => x.endsWith(".pdf")).sort()) {
    const slug = f.replace(/\.pdf$/, "")
    const mdPath = path.join(MD_DIR, slug + ".md")
    if (!fs.existsSync(mdPath)) continue // frozen legacy file with no page: served with default headers
    const edPath = path.join(ED_DIR, slug + ".json")
    const ed = fs.existsSync(edPath) ? JSON.parse(fs.readFileSync(edPath, "utf8")) : null
    rules.push(headerRuleFor(slug, fmOf(fs.readFileSync(mdPath, "utf8")), ed))
  }
  return rules
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)
if (isMain) {
  const cfg = JSON.parse(fs.readFileSync(VERCEL, "utf8"))
  const keep = (cfg.headers || []).filter((r) => !String(r.source).startsWith(SOURCE_PREFIX))
  const next = { ...cfg, headers: [...keep, ...buildRules()] }
  const out = JSON.stringify(next, null, 2) + "\n"
  if (process.argv.includes("--check")) {
    // Semantic compare: the build host may reformat or augment vercel.json, so only the
    // generated PDF rules are compared, in order.
    const current = (cfg.headers || []).filter((r) => String(r.source).startsWith(SOURCE_PREFIX))
    if (JSON.stringify(current) !== JSON.stringify(next.headers.slice(keep.length))) {
      const want = next.headers.slice(keep.length)
      const firstBad = want.findIndex((r, i) => JSON.stringify(r) !== JSON.stringify(current[i]))
      console.error("build-pdf-headers: first drift at rule " + firstBad + ": want " + JSON.stringify(want[firstBad]) + " have " + JSON.stringify(current[firstBad]) + " (have " + current.length + ", want " + want.length + ")")
      console.error("build-pdf-headers: vercel.json PDF headers are stale. Run node tools/build-pdf-headers.mjs and commit.")
      process.exit(1)
    }
    console.log("build-pdf-headers: OK, " + (next.headers.length - keep.length) + " standard PDFs carry descriptive filenames.")
  } else {
    fs.writeFileSync(VERCEL, out)
    console.log("build-pdf-headers: wrote " + (next.headers.length - keep.length) + " PDF header rules to vercel.json")
  }
}
