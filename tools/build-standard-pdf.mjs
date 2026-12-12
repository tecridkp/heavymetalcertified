#!/usr/bin/env node
// build-standard-pdf.mjs — render each HMTc certification STANDARD to the scholarly
// "Content Page PDF v2" design (tools/pdf/scholarly-pdf.mjs), at
// content/static/standards/<slug>.pdf.
//
// COMMITTED static artifacts, exactly like the briefing/manual PDFs: generated
// locally (needs @react-pdf/renderer, which Vercel does NOT have), committed, and
// served. wire-standard-pdf-links.mjs turns the Rail Download button + citation
// meta on for any standard page whose PDF exists. This driver reads the FROZEN
// compiled record (data/standards/<cat>-compiled/<slug>.json — every number already
// traces to a named register row) plus the rendered page's frontmatter, and emits a
// clean-markdown source for the scholarly renderer. No number is authored here.
//
// Usage: node tools/build-standard-pdf.mjs <slug> [<slug> ...]
//        node tools/build-standard-pdf.mjs --all
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { renderScholarlyPdf } from "./pdf/scholarly-pdf.mjs"
import {
  SPECIES, isTotalsOnlySlug, isFirmClaimCell, speciesParentViolations,
} from "./lib/claim-surface.mjs"
import { loadPageJoins } from "./lib/page-record-join.mjs"
import { cellRow, derivRow, references, collapseLimitCell, cellKindOf, publishedValue } from "./lib/standard-pdf-rows.mjs"

const REPO = process.cwd()
const OUT = path.join(REPO, "content/static/standards")
const CONTENT = path.join(REPO, "content/standards")
const DATA = path.join(REPO, "data/standards")
const JOINS = loadPageJoins(DATA)

const ANALYTES = [
  ["Pb", "Lead (Pb)"], ["Cd", "Cadmium (Cd)"], ["tAs", "Total arsenic (tAs)"],
  ["iAs", "Inorganic arsenic (iAs)"], ["tHg", "Mercury, total (tHg)"],
  ["MeHg", "Methylmercury (MeHg)"], ["Ni", "Nickel (Ni)"], ["Sn", "Tin (Sn)"],
  ["Al", "Aluminum (Al)"], ["Cr", "Total chromium (Cr)"], ["Cr-VI", "Hexavalent chromium (Cr-VI)"],
]
const EXTRA_LABELS = { Sb: "Antimony (Sb)" }

// A verified edition record (data/standards/editions/<slug>.json, HMTC-STANDARDS-GOVERNANCE-AND-SCHEMA
// section 4) carries identity, dates, instruments, corpus notes and the change log. When one exists it
// drives the citation, creator, license, dates and governance sections of the PDF. Numbers still come
// only from the compiled record.
function readEdition(slug) {
  const p = path.join(DATA, "editions", `${slug}.json`)
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null
}
const JUR_LABEL = { EU: "EU", CODEX: "Codex", GSO: "GSO", IN: "India", MERCOSUR: "Mercosur", FJ: "Fiji", IL: "Israel (2016 guideline)", PA: "Panama", PY: "Paraguay", SG: "Singapore", TH: "Thailand", VN: "Vietnam", HK: "Hong Kong" }
// Dash-free house style for edition-driven PDFs: no em or en dashes on the page.
export function dedash(t) {
  return String(t).replace(/(\d)\s*[\u2013\u2014]\s*(\d)/g, "$1 to $2").replace(/\s*\u2014\s*/g, ", ").replace(/\u2013/g, " to ")
}
function editionSections(ed, cells) {
  const inst = new Map(ed.instruments.map((i) => [i.key, i]))
  const d = ed.dates
  const lines = []
  lines.push("## Edition and dates")
  lines.push(`Standard ID: ${ed.standard_id}. DOI: ${ed.doi}. Edition: ${ed.edition_label}.`)
  lines.push("")
  lines.push("| Field | Value |", "| --- | --- |")
  lines.push(`| Issued (first edition) | ${d.issued} |`, `| Updated | ${d.updated} |`, `| Valid from (effective) | ${d.valid_from} |`, `| Next scheduled edition | published ${d.next_review}, effective ${d.next_edition_effective} |`, `| Creator | ${ed.creator.name} |`, `| Editor | ${ed.editor.name} {{ORCID}} |`, `| HMI companion | doi:${ed.hmi.doi} |`)
  lines.push("")
  lines.push(`Dates are ISO 8601, ${ed.timezone}. The Heavy Metal Index companion record (https://doi.org/${ed.hmi.doi}) decides which analytes are worth testing; this standard states the limits. HMTc limit values are never derived from HMI occurrence statistics.`)
  lines.push("")
  lines.push("## Legal instruments checked")
  lines.push(`Every instrument below was checked against primary text on ${ed.instruments[0].checked_on}.`)
  lines.push("")
  lines.push("| Instrument | Provision | Effective |", "| --- | --- | --- |")
  for (const i of ed.instruments) lines.push(`| ${i.name} | ${i.article_or_table.replace(/\|/g, "/")} | ${i.effective_date} (${i.effective_note}) |`)
  lines.push("")
  lines.push("## Derivation matrix")
  lines.push("Every government value checked for each limited analyte, in µg/kg on the as sold basis. The HMTc value is the strictest, or a disclosed read-across or house benchmark where no government regulates olive oil.")
  lines.push("")
  lines.push("| Analyte | Values by jurisdiction |", "| --- | --- |")
  for (const [k, a] of Object.entries(ed.analytes)) {
    const c = cells[k]
    if (!c) continue
    const pc = Object.entries(c.per_country || {}).map(([j, x]) => `${JUR_LABEL[j] || j} ${Number(x.value).toLocaleString("en-US")}`)
    const i = inst.get(a.instrument)
    const text = pc.length ? pc.join("; ") : (a.species_parent ? `bounded by ${a.species_parent}` : `no government value for olive oil; ${a.basis_label || "read-across"} from ${i ? i.name : "the named analog"}`)
    lines.push(`| ${k} | ${text} |`)
  }
  lines.push("")
  lines.push("## Analyte notes")
  for (const [k, a] of Object.entries(ed.analytes)) if (a.note) lines.push(`- ${k}: ${a.note}`)
  lines.push("")
  lines.push("## Evidence counts from the Heavy Metal Index")
  for (const [k, t] of Object.entries(ed.corpus_counts || {})) lines.push(`- ${k}: ${t}`)
  lines.push("")
  lines.push("## Governance, transition and conformity")
  lines.push("Editions follow an annual calendar: a 90 day comment window opens 1 December, the edition is published 1 March and takes effect 1 June. A quarterly Regulatory Watch queue previews candidate changes. Out of cycle Interim Revision Amendments are issued for three triggers only: a stricter binding government limit, a repealed or withdrawn binding instrument, or a documented error. Loosening waits for the next annual edition. The full method is at https://heavymetalcertified.com/program/standards-methodology.")
  lines.push("")
  lines.push(ed.transition)
  lines.push("")
  lines.push(ed.conformity_reference)
  lines.push("")
  lines.push("## Machine-readable data")
  lines.push(`Frictionless Data Package: https://heavymetalcertified.com/static/standards/${ed.slug}/datapackage.json (limits table: limits.csv).`)
  lines.push("")
  lines.push("## Change log")
  for (const e of ed.change_log) {
    const items = [...(e.fixed || []).map((x) => "Fixed: " + x), ...(e.changed || []).map((x) => "Changed: " + x), ...(e.added || []).map((x) => "Added: " + x)]
    lines.push(`${e.version} (${e.date}, ${e.type}, effective ${e.effective}).`)
    for (const x of items) lines.push(`- ${x}`)
    lines.push("")
  }
  return lines.join("\n")
}

function readFm(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---/)
  const fm = {}
  if (m) for (const line of m[1].split("\n")) { const mm = line.match(/^([A-Za-z_]+):\s*(.*)$/); if (mm) fm[mm[1]] = mm[2].replace(/^["']|["']$/g, "").trim() }
  return fm
}
function findRecord(slug) {
  for (const d of fs.readdirSync(DATA)) {
    if (!/-compiled$/.test(d)) continue
    const p = path.join(DATA, d, `${slug}.json`)
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf8"))
  }
  return null
}
function cellsOf(rec) {
  if (rec.variants && typeof rec.variants === "object" && !rec.cells) return Object.assign({}, ...Object.values(rec.variants))
  return rec.cells || {}
}

// Resolve a page slug to its rendered variant(s). Direct path: a compiled record whose slug equals
// the page slug (the common case) — one variant built from its merged cells, unchanged behavior.
// Aggregate path: no such record, but a *-pages.json join groups one or more records onto this page
// (ORDER S-DOI-P0-AGG-1) — one variant per join entry, cells taken from that record's named variant.
function resolveVariants(slug) {
  const direct = findRecord(slug)
  if (direct) return { variants: [{ label: null, cells: cellsOf(direct) }], primary: direct, aggregated: false }
  const join = JOINS.get(slug)
  if (!join) return null
  const variants = join.variants.map((v) => {
    const rec = findRecord(v.record)
    if (!rec) throw new Error(`page "${slug}" joins record "${v.record}" but no compiled record exists`)
    const cells = rec.variants && rec.variants[v.variant] ? rec.variants[v.variant] : cellsOf(rec)
    return { label: v.label, cells, rec }
  })
  return { variants, primary: variants[0].rec, aggregated: true }
}


async function build(slug) {
  const resolved = resolveVariants(slug)
  if (!resolved) throw new Error(`no compiled record or page-join for "${slug}"`)
  const { variants, primary: rec, aggregated } = resolved
  const pagePath = path.join(CONTENT, `${slug}.md`)
  const pfm = fs.existsSync(pagePath) ? readFm(fs.readFileSync(pagePath, "utf8")) : {}
  const ed = readEdition(slug)
  // The derivation table is rendered for the primary variant (matching the page renderer), but the
  // species<=parent physics cap is checked on EVERY joined variant so a rice child cannot smuggle a
  // species ceiling above its parent total onto the aggregate PDF.
  const cells = variants[0].cells
  for (const v of variants) {
    const caps = speciesParentViolations(v.cells)
    if (caps.length) {
      throw new Error(`${slug}${v.label ? ` [${v.label}]` : ""} species>parent ${caps.map((h) => `${h.species}=${h.species_value} > ${h.parent}=${h.parent_value}`).join("; ")}`)
    }
  }
  const claimAnalytes = ANALYTES.filter(([k]) => {
    if (!SPECIES.includes(k)) return true
    if (isTotalsOnlySlug(slug)) {
      if (isFirmClaimCell(cells[k])) return true
      // Totals-only pages omit a blank species cell. A subsumed species with no
      // number of its own still prints, as the parent inequality (iAs ≤ tAs).
      const c = cells[k]
      return !!(c && cellKindOf(c) === "subsumed" && c.value == null && (c.subsumed_by || c.bounded_by))
    }
    return true
  })
  const known = new Set(ANALYTES.map(([k]) => k))
  const extraAnalytes = Object.keys(cells)
    .filter((k) => !known.has(k) && publishedValue(cells[k]) != null)
    .map((k) => [k, EXTRA_LABELS[k] || k])
  const tableAnalytes = claimAnalytes.concat(extraAnalytes)
  const derivAnalytes = ANALYTES.concat(extraAnalytes)
  const title = (pfm.title || `${rec.name || slug}: HMTc Standard`).replace(/\s*[—–\-:]*\s*HMTc Standard.*$/i, "").trim()
  const basisRaw = String(pfm.native_basis || rec.native_basis || "as placed on market").toLowerCase().replace(/[_-]/g, " ")
  const basisLabel = /\bsold\b/.test(basisRaw) ? "as sold" : /\bconsumed\b/.test(basisRaw) ? "as consumed" : (basisRaw || "as placed on market")
  const dek = (pfm.description || `The Heavy Metal Tested & Certified certification standard for ${title}, stated ${basisLabel}. Every analyte is set to the strictest applicable government maximum for the nearest analog; the derivation is disclosed for each cell.`).replace(/&amp;/g, "&")
  const catName = pfm.category_name || rec.category_name || ""
  const version = pfm.standard_version || rec.standard_version || "1.0"
  const eff = pfm.effective_date || rec.effective_date || "2026"
  // The minted DataCite DOI (written back to the page frontmatter by mint-dois) prints on the
  // PDF face — both the scholarly "Cite as" block and the body citation. (S-DOI-OLIVE-DOI-SURFACE-1)
  const certDoi = pfm.cert_doi && String(pfm.cert_doi).toLowerCase() !== "null" ? String(pfm.cert_doi) : null

  const limitRows = tableAnalytes.map((a) => cellRow(a, cells[a[0]], variants.length > 1 ? collapseLimitCell(variants, a[0]) : null)).join("\n")
  const derivRows = derivAnalytes.map((a) => derivRow(a, cells[a[0]])).join("\n")
  const variantNote = variants.length > 1
    ? `\nVariants on this standard: ${variants.map((v) => v.label).join(" and ")}. Where a cell differs between them the limit column shows both (value per variant); the derivation below is stated for ${variants[0].label}.`
    : ""

  const body = [
    `## How every number on this standard is set`,
    (rec.feed_law_note || rec.method || `The standard for each analyte is the strictest maximum level a credible government sets for the nearest applicable product, converted into this product's ${basisLabel} basis. It is a lookup of sovereign law, carrying at most one disclosed basis conversion, with an explicit read-across where no government regulates the exact product. A certified product sits at or below every applicable sovereign limit at once.`).replace(/&mdash;/g, "—").replace(/&rsquo;/g, "'").replace(/&amp;/g, "&").replace(/&nbsp;/g, " "),
    ``,
    `## Master limit table`,
    `All values in ppb (µg/kg), ${basisLabel} basis. A brand meeting every value qualifies for the mark.${variantNote}`,
    ``,
    `| Analyte | HMTc limit | Basis |`,
    `| --- | --- | --- |`,
    limitRows,
    ``,
    `## Derivation: where each number comes from`,
    `Every cell traces to one named sovereign maximum level (the strictest for the nearest analog), or to an explicit control, not-material, or species-bounded determination. No occurrence statistic selects a certification value.`,
    ``,
    `| Analyte | HMTc | Sovereign analog / determination |`,
    `| --- | --- | --- |`,
    derivRows,
    ``,
    ...(ed ? [editionSections(ed, cells), ``, `## Cite this standard`, ed.citation, ``, `Prose: ${ed.license.prose.title} (CC BY 4.0). ${ed.license.structured_data} ${ed.license.marks}`] : [
    `## Cite this standard`,
    // APA "Standard No." form, network-locked to All-rights-reserved (ORDER S-DOI-CITE-LICENSE-1):
    // Standard No. = cert_doi, URL = doi.org only, no version element, no licence on the cite line,
    // never "registration pending". The licence line is separate, below.
    `Pendergrass, K. (${String(eff).slice(0, 4) || "2026"}). *${title}: HMTc standard*${certDoi ? ` (Standard No. ${certDoi})` : ""}. Institute of Contaminant Standards.${certDoi ? ` https://doi.org/${certDoi}` : ""}`,
    ``,
    `© ${String(eff).slice(0, 4) || "2026"} Institute of Contaminant Standards / Heavy Metal Certified. All rights reserved.`,
  ]),
  ].join("\n")

  const fm = ed
    ? {
        title: ed.title,
        dek: dedash(ed.dek || dek),
        established: ed.dates.issued,
        updated: ed.dates.updated,
        cert_doi: ed.doi,
        cite_as: ed.citation,
        license_line: "Prose CC BY 4.0; structured data rights reserved; marks not licensed.",
        footer_license: "Prose CC BY 4.0",
        doc_author: ed.creator.name,
        author_line: { name: ed.creator.name, editor: ed.editor.name, orcid: ed.editor.orcid.replace(/^https?:\/\/orcid\.org\//, ""), affil: ed.program },
        back_matter: {
          "Status and license": `A normative certification standard, editorially reviewed and version controlled by the ${ed.creator.name}. Each value traces to a named government instrument, a disclosed read-across, or a labeled HMTc house benchmark, as shown in the derivation. Prose is licensed CC BY 4.0. ${ed.license.structured_data} ${ed.license.marks}`,
          "Competing interests": `The Heavy Metal Index and Heavy Metal Tested & Certified are separate programs with separate editorial processes, both operated by the ${ed.creator.name}. HMI evidence decides which analytes are tested; HMTc limit values are not derived from HMI occurrence statistics.`,
          "Publication history": `First published ${ed.dates.issued}. This revision ${ed.edition} (${ed.dates.updated}). The full dated record is maintained at https://heavymetalcertified.com/standards/${slug}.`,
        },
      }
    : { title: `${title}: HMTc Standard`, dek, updated: /^\d{4}-\d{2}/.test(eff) ? eff.slice(0, 7) : "2026-08", ...(certDoi ? { cert_doi: certDoi } : {}) }
  fs.mkdirSync(OUT, { recursive: true })
  await renderScholarlyPdf({ fm, body: ed ? dedash(body) : body, outPath: path.join(OUT, `${slug}.pdf`), cfg: { masthead: "Heavy Metal Certified  ·  Certification Standard", slug, pathSeg: "standards", references: references(cells), meta: {
    edition: ed ? ed.edition : (pfm.edition || null),
    standardId: ed ? ed.standard_id : (pfm.standard_id || null),
    year: ed ? ed.dates.valid_from : String(eff),
    subject: pfm.subcategory || title,
    creators: ed ? [ed.creator.name, ed.editor.name] : undefined,
    rights: ed ? "Prose " + ed.license.prose.title + " (CC BY 4.0). " + ed.license.structured_data + " " + ed.license.marks : undefined,
    licenseUrl: ed ? ed.license.prose.path : undefined,
    keywords: [catName, "heavy metals", "certification standard"].filter(Boolean),
  } } })
  console.log(`standard-pdf: wrote content/static/standards/${slug}.pdf`)
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
if (isMain) {
  const args = process.argv.slice(2)
  let targets = args.filter((a) => !a.startsWith("--"))
  if (args.includes("--all")) targets = fs.readdirSync(CONTENT).filter((f) => f.endsWith(".md") && f !== "index.md").map((f) => f.replace(/\.md$/, "")).filter((s) => findRecord(s) || JOINS.has(s))
  let ok = 0; const failed = []
  for (const s of targets) { try { await build(s); ok++ } catch (e) { failed.push(s); console.error(`standard-pdf: FAILED ${s}: ${e.message}`) } }
  console.log(`standard-pdf: ${ok}/${targets.length} rendered${failed.length ? `; failed: ${failed.join(", ")}` : ""}`)
  if (failed.length) process.exitCode = 1
}
