import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..")
const read = (p) => fs.readFileSync(path.join(root, p), "utf8")
const DASH = /[\u2013\u2014]/

test("olive-oil edition record carries identity, dates, HMI companion and no dashes", () => {
  const raw = read("data/standards/editions/olive-oil.json")
  assert.doesNotMatch(raw, DASH)
  const ed = JSON.parse(raw)
  assert.equal(ed.standard_id, "HMTC-STD-30")
  assert.equal(ed.doi, "10.83138/hmtc.std.30.olive-oil")
  assert.equal(ed.hmi.doi, "10.83376/hmi.ingredient.olive-oil")
  assert.equal(ed.creator.name, "Institute of Contaminant Standards")
  assert.equal(ed.editor.orcid, "https://orcid.org/0000-0002-2348-7259")
  assert.match(ed.conformity_reference, /ISO\/IEC 17067:2026/)
  assert.doesNotMatch(ed.citation, /Standard No\./)
  for (const k of ["issued", "updated", "valid_from", "next_review"]) assert.match(ed.dates[k], /^\d{4}-\d{2}-\d{2}$/)
  assert.match(ed.corpus_counts.iAs, /8 findings across 4 sources/)
  assert.match(ed.corpus_counts.tHg, /6 findings across 3 sources/)
  assert.match(ed.corpus_counts.Ni, /spiked/)
  assert.equal(ed.analytes.Cd.basis_label, "HMTc house benchmark")
  assert.equal(ed.analytes.tHg.basis_label, "HMTc house benchmark")
})

test("olive-oil data package is a valid Frictionless tabular package and matches the compiled limits", () => {
  const pkgRaw = read("content/static/standards/olive-oil/datapackage.json")
  assert.doesNotMatch(pkgRaw, DASH)
  const pkg = JSON.parse(pkgRaw)
  assert.equal(pkg.profile, "data-package")
  assert.match(pkg.name, /^[a-z0-9._-]+$/)
  assert.ok(pkg.licenses.length)
  const res = pkg.resources[0]
  assert.equal(res.profile, "tabular-data-resource")
  const csv = read("content/static/standards/olive-oil/" + res.path)
  assert.doesNotMatch(csv, DASH)
  const header = csv.split("\n")[0].split(",")
  assert.deepEqual(header, res.schema.fields.map((f) => f.name))
  const cells = JSON.parse(read("data/standards/cat30-compiled/olive-oil.json")).variants.default
  const want = { Pb: 80, Cd: 30, tAs: 100, tHg: 20, Ni: 100, Cr: 300, "Cr-VI": 10, Sn: 200000, Al: 1000 }
  for (const [k, v] of Object.entries(want)) assert.equal(cells[k].value, v)
  const lines = csv.trim().split("\n").slice(1)
  assert.equal(lines.length, 11)
  for (const [k, v] of Object.entries(want)) assert.ok(lines.some((l) => l.startsWith(k + ",") && l.includes("," + v + ",")), k)
  assert.equal(pkg.hmtc.hmi_companion.doi, "10.83376/hmi.ingredient.olive-oil")
  assert.equal(pkg.id, "https://doi.org/10.83138/hmtc.std.30.olive-oil")
})
