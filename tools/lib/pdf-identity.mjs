// pdf-identity.mjs: ONE source of truth for how every HMTc document PDF names itself to
// machines (PDF Info, XMP, HTTP Content-Disposition, FAIR Signposting). Shared by
// tools/pdf/scholarly-pdf.mjs (embeds metadata in every rendered PDF) and
// tools/build-pdf-headers.mjs (writes the per-PDF headers into vercel.json), so the
// downloaded filename, the PDF Title and the DataCite record never drift apart.
// Second-brain rule: standards/UNIVERSAL-PDF-DOI-PUBLISHING-STANDARD.md (12 Dec 2026).

export const BRAND = "Heavy Metal Tested & Certified"
export const BRAND_ASCII = "Heavy Metal Tested and Certified"
export const PUBLISHER = "Institute of Contaminant Standards"
export const PUBLISHER_ROR = "https://ror.org/01cprbe67"
export const EDITOR = "Karen Pendergrass"
export const EDITOR_ORCID = "https://orcid.org/0000-0002-2348-7259"

// House style: no em or en dashes in any machine-readable field.
export function dedashMeta(t) {
  return String(t ?? "")
    .replace(/(\d)\s*[\u2013\u2014]\s*(\d)/g, "$1 to $2")
    .replace(/\s*[\u2013\u2014]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim()
}

// "Olive oil (virgin, refined, pomace): HMTc standard" -> "Olive Oil"
// "Antiperspirant (Al-salt, ...) — HMTc Standard"      -> "Antiperspirant"
export function productBase(title) {
  let t = String(title || "")
  t = t.replace(/\s*[\u2014\u2013:-]*\s*HMTc\s+standard.*$/i, "")
  t = t.replace(/\s*\([^)]*\)/g, "")
  t = t.replace(/\s*[\u2014\u2013]\s*.*$/, "")
  t = t.replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()
  return t.split(" ").map((w) => (/^[a-z]/.test(w) && !/^(and|or|of|for|the|in|on|with|to|a)$/.test(w) ? w[0].toUpperCase() + w.slice(1) : w)).join(" ")
    .replace(/^./, (c) => c.toUpperCase())
}

// Standard ID: explicit frontmatter/edition value first, else read from the minted DOI
// suffix (10.83138/hmtc.std.<category>.<slug>), else none. Never invented.
export function standardIdOf({ standardId, doi } = {}) {
  if (standardId) return String(standardId)
  const m = String(doi || "").match(/hmtc\.std\.(\d+)\./i)
  return m ? "HMTC-STD-" + m[1] : null
}

export function editionTag({ edition, year } = {}) {
  if (edition) return String(edition)
  const y = String(year || "").slice(0, 4)
  return /^\d{4}$/.test(y) ? y : null
}

// Human title for PDF Info /Title and dc:title on a standard.
export function standardDocTitle({ title, edition, year }) {
  const tag = editionTag({ edition, year })
  return dedashMeta(BRAND + " " + productBase(title) + " Standard" + (tag ? " " + tag : ""))
}

// Strict ASCII [A-Za-z0-9._-] download filename.
export function asciiFilename(parts) {
  const s = parts.filter(Boolean).join(" ")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^A-Za-z0-9.]+/g, "-")
    .replace(/\.(?=.*\.)/g, "-")
    .replace(/-+/g, "-").replace(/^-|-$/g, "")
  return s + ".pdf"
}

// Heavy-Metal-Tested-and-Certified-Olive-Oil-Standard-2026-1-HMTC-STD-30.pdf
export function standardDownloadFilename({ title, edition, year, standardId, doi }) {
  const tag = editionTag({ edition, year })
  const id = standardIdOf({ standardId, doi })
  return asciiFilename([BRAND_ASCII, productBase(title), "Standard", tag ? tag.replace(/\./g, "-") : null, id])
}
