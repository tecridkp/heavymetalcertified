#!/usr/bin/env node
// build-standard-datapackage.mjs: write a Frictionless Data Package (https://specs.frictionlessdata.io/data-package/)
// for every standard that has a verified edition record (data/standards/editions/<slug>.json).
// Output: content/static/standards/<slug>/datapackage.json and limits.csv, served at
// https://heavymetalcertified.com/static/standards/<slug>/. Limit values are read from the compiled
// record only; the edition record supplies identity, dates, instruments and labels
// (HMTC-STANDARDS-GOVERNANCE-AND-SCHEMA section 4).
//
// Usage: node tools/build-standard-datapackage.mjs [<slug> ...]   (default: every edition record)
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const REPO = process.cwd()
const DATA = path.join(REPO, "data/standards")
const EDITIONS = path.join(DATA, "editions")
const OUT = path.join(REPO, "content/static/standards")
const UNIT = "µg/kg"
const ORDER = ["Pb", "Cd", "tAs", "iAs", "tHg", "MeHg", "Ni", "Cr", "Cr-VI", "Sn", "Al"]
const NAMES = { Pb: "Lead", Cd: "Cadmium", tAs: "Total arsenic", iAs: "Inorganic arsenic", tHg: "Total mercury", MeHg: "Methylmercury", Ni: "Nickel", Cr: "Total chromium", "Cr-VI": "Hexavalent chromium", Sn: "Tin", Al: "Aluminum" }

function findCompiled(slug) {
  for (const d of fs.readdirSync(DATA)) {
    if (!/-compiled$/.test(d)) continue
    const p = path.join(DATA, d, `${slug}.json`)
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf8"))
  }
  return null
}
const csvCell = (v) => {
  if (v == null) return ""
  const s = String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function buildRows(ed, cells) {
  const inst = new Map(ed.instruments.map((i) => [i.key, i]))
  return ORDER.filter((k) => ed.analytes[k] && cells[k]).map((k) => {
    const a = ed.analytes[k]
    const c = cells[k]
    const i = inst.get(a.instrument) || null
    const species = !!a.species_parent
    const limit = species ? null : c.value
    return {
      analyte: k,
      analyte_name: NAMES[k] || k,
      class: a.class,
      limit,
      unit: UNIT,
      basis: "as sold",
      species_parent: a.species_parent || "",
      limit_note: species ? `at or below ${a.species_parent}` : "",
      basis_label: species ? "bounded by parent total" : a.basis_label,
      binding_jurisdiction: i ? i.jurisdiction : "",
      instrument_id: i ? i.name : "",
      instrument_title: i ? i.title : "",
      article_or_table: i ? i.article_or_table : "",
      instrument_url: i ? i.url : "",
      instrument_effective_date: i ? i.effective_date : "",
      instrument_checked_on: i ? i.checked_on : "",
      read_across: !!a.read_across,
      analog_product: a.analog_product || "",
      conditional_on: a.conditional_on || "",
      all_jurisdictions: JSON.stringify(Object.fromEntries(Object.entries(c.per_country || {}).map(([j, x]) => [j, x.value]))),
      note: a.note || "",
    }
  })
}

const FIELDS = [
  ["analyte", "string", "Analyte code"],
  ["analyte_name", "string", "Analyte name"],
  ["class", "string", "routine, baseline, reflex or conditional"],
  ["limit", "number", "HMTc limit; empty for a species bounded by its parent total"],
  ["unit", "string", "Unit of the limit"],
  ["basis", "string", "Measurement basis"],
  ["species_parent", "string", "Parent total that bounds a species"],
  ["limit_note", "string", "Inequality for species cells"],
  ["basis_label", "string", "strictest government maximum level, disclosed read-across, or HMTc house benchmark"],
  ["binding_jurisdiction", "string", "Jurisdiction of the binding or analog instrument"],
  ["instrument_id", "string", "Instrument identifier"],
  ["instrument_title", "string", "Instrument title"],
  ["article_or_table", "string", "Annex point, table and row"],
  ["instrument_url", "string", "Official text or ELI"],
  ["instrument_effective_date", "date", "Instrument effective or application date"],
  ["instrument_checked_on", "date", "Date the primary text was checked"],
  ["read_across", "boolean", "True when the value is a disclosed read-across"],
  ["analog_product", "string", "Analog product for a read-across"],
  ["conditional_on", "string", "Condition that triggers testing for a conditional analyte"],
  ["all_jurisdictions", "string", "JSON object of every government value checked, in µg/kg"],
  ["note", "string", "Analyte note"],
]

export function buildPackage(ed, rows) {
  return {
    profile: "data-package",
    name: `hmtc-std-${ed.slug}`,
    id: `https://doi.org/${ed.doi}`,
    title: ed.title,
    description: ed.dek || ed.title,
    version: ed.edition,
    created: `${ed.dates.updated}T00:00:00+02:00`,
    homepage: `https://heavymetalcertified.com/standards/${ed.slug}`,
    keywords: ["heavy metals", "maximum levels", "certification standard", ed.slug.replace(/-/g, " ")],
    contributors: [
      { title: ed.creator.name, path: ed.creator.ror, role: "author", organization: ed.creator.name },
      { title: ed.editor.name, path: ed.editor.orcid, role: "contributor", organization: ed.creator.name },
      { title: ed.publisher, role: "publisher" },
    ],
    licenses: [{ name: ed.license.prose.name, title: ed.license.prose.title, path: ed.license.prose.path }],
    rights: `${ed.license.structured_data} ${ed.license.marks}`,
    sources: ed.instruments.map((i) => ({ title: `${i.name}: ${i.title}`, path: i.url })),
    hmtc: {
      standard_id: ed.standard_id,
      doi: ed.doi,
      citation: ed.citation,
      program: ed.program,
      edition: ed.edition,
      edition_label: ed.edition_label,
      dates: ed.dates,
      timezone: ed.timezone,
      product_scope: ed.product_scope,
      hmi_companion: { doi: ed.hmi.doi, url: ed.hmi.url, revision_used: ed.hmi.revision_used, relation: ed.hmi.relation },
      conformity_reference: ed.conformity_reference,
      transition: ed.transition,
      corpus_counts: ed.corpus_counts,
      change_log: ed.change_log,
      prior_edition_doi: ed.prior_edition_doi,
      next_edition_doi: ed.next_edition_doi,
    },
    resources: [
      {
        name: "limits",
        path: "limits.csv",
        profile: "tabular-data-resource",
        format: "csv",
        mediatype: "text/csv",
        encoding: "utf-8",
        schema: {
          fields: FIELDS.map(([name, type, description]) => ({ name, type, description, ...(name === "limit" ? { constraints: { minimum: 0 } } : {}) })),
          primaryKey: ["analyte"],
          missingValues: [""],
        },
      },
    ],
  }
}

export function toCsv(rows) {
  const head = FIELDS.map(([n]) => n)
  return [head.join(","), ...rows.map((r) => head.map((h) => csvCell(r[h])).join(","))].join("\n") + "\n"
}

function build(slug) {
  const ed = JSON.parse(fs.readFileSync(path.join(EDITIONS, `${slug}.json`), "utf8"))
  const rec = findCompiled(slug)
  if (!rec) throw new Error(`no compiled record for ${slug}`)
  const cells = Object.assign({}, ...Object.values(rec.variants || {}))
  const rows = buildRows(ed, cells)
  const dir = path.join(OUT, slug)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, "limits.csv"), toCsv(rows))
  fs.writeFileSync(path.join(dir, "datapackage.json"), JSON.stringify(buildPackage(ed, rows), null, 2) + "\n")
  console.log(`standard-datapackage: wrote content/static/standards/${slug}/datapackage.json (${rows.length} rows)`)
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
if (isMain) {
  let targets = process.argv.slice(2).filter((a) => !a.startsWith("--"))
  if (!targets.length) targets = fs.existsSync(EDITIONS) ? fs.readdirSync(EDITIONS).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, "")) : []
  for (const s of targets) build(s)
}
