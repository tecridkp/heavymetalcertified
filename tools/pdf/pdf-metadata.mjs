// pdf-metadata.mjs: stamp DataCite-aligned machine metadata into a finished PDF.
//   PDF Info dictionary: Title, Author, Subject, Keywords, Creator (Producer is kept, so
//   tools/pdf-producer-lint.mjs still sees the house react-pdf signature).
//   XMP packet (ISO 16684-1) on the document catalog: Dublin Core (dc:title, dc:creator,
//   dc:publisher, dc:rights, dc:identifier, dc:description, dc:subject, dc:language),
//   PRISM (prism:doi, prism:url) and pdfx:doi, the fields Zotero, Mendeley, Google Scholar
//   and LLM crawlers read from a downloaded PDF.
// Runs locally after react-pdf renders (pdf-lib is a local-only tool, like @react-pdf/renderer:
// npm i --no-save @react-pdf/renderer pdf-lib). Saved without object streams so the Info
// dictionary stays byte-visible.
import fs from "node:fs"
import { dedashMeta } from "../lib/pdf-identity.mjs"

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const alt = (v) => '<rdf:Alt><rdf:li xml:lang="x-default">' + esc(v) + "</rdf:li></rdf:Alt>"
const seq = (a) => "<rdf:Seq>" + a.map((v) => "<rdf:li>" + esc(v) + "</rdf:li>").join("") + "</rdf:Seq>"
const bag = (a) => "<rdf:Bag>" + a.map((v) => "<rdf:li>" + esc(v) + "</rdf:li>").join("") + "</rdf:Bag>"

export function buildXmp(m) {
  const doi = m.doi || null
  const lines = [
    '<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>',
    '<x:xmpmeta xmlns:x="adobe:ns:meta/">',
    '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">',
    '<rdf:Description rdf:about=""',
    ' xmlns:dc="http://purl.org/dc/elements/1.1/"',
    ' xmlns:prism="http://prismstandard.org/namespaces/basic/3.0/"',
    ' xmlns:pdfx="http://ns.adobe.com/pdfx/1.3/"',
    ' xmlns:pdf="http://ns.adobe.com/pdf/1.3/"',
    ' xmlns:xmp="http://ns.adobe.com/xap/1.0/"',
    ' xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/">',
    "<dc:format>application/pdf</dc:format>",
    "<dc:title>" + alt(m.title) + "</dc:title>",
    "<dc:creator>" + seq(m.creators) + "</dc:creator>",
    "<dc:publisher>" + bag([m.publisher]) + "</dc:publisher>",
    "<dc:rights>" + alt(m.rights) + "</dc:rights>",
    "<dc:identifier>" + esc(doi ? "doi:" + doi : m.url) + "</dc:identifier>",
    m.description ? "<dc:description>" + alt(m.description) + "</dc:description>" : "",
    m.keywords && m.keywords.length ? "<dc:subject>" + bag(m.keywords) + "</dc:subject>" : "",
    "<dc:language>" + bag([m.language || "en-US"]) + "</dc:language>",
    m.date ? "<dc:date>" + seq([m.date]) + "</dc:date>" : "",
    doi ? "<prism:doi>" + esc(doi) + "</prism:doi>" : "",
    "<prism:url>" + esc(doi ? "https://doi.org/" + doi : m.url) + "</prism:url>",
    doi ? "<pdfx:doi>" + esc(doi) + "</pdfx:doi>" : "",
    m.keywords && m.keywords.length ? "<pdf:Keywords>" + esc(m.keywords.join(", ")) + "</pdf:Keywords>" : "",
    m.producer ? "<pdf:Producer>" + esc(m.producer) + "</pdf:Producer>" : "",
    "<xmp:CreatorTool>" + esc(m.creatorTool || "Heavy Metal Certified scholarly-pdf") + "</xmp:CreatorTool>",
    m.licenseUrl ? "<xmpRights:WebStatement>" + esc(m.licenseUrl) + "</xmpRights:WebStatement>" : "",
    "<xmpRights:Marked>True</xmpRights:Marked>",
    "</rdf:Description>",
    "</rdf:RDF>",
    "</x:xmpmeta>",
    '<?xpacket end="w"?>',
  ]
  return lines.filter(Boolean).join("\n")
}

export function normalizeMeta(m) {
  return {
    ...m,
    title: dedashMeta(m.title),
    author: dedashMeta(m.author),
    subject: dedashMeta(m.subject),
    description: m.description ? dedashMeta(m.description) : null,
    rights: dedashMeta(m.rights),
    creators: (m.creators || []).map(dedashMeta),
    keywords: [...new Set((m.keywords || []).map(dedashMeta).filter(Boolean))],
  }
}

export async function embedPdfMetadata(pdfPath, raw) {
  let lib
  try { lib = await import("pdf-lib") } catch {
    throw new Error("pdf-metadata: pdf-lib is not installed. Run: npm i --no-save @react-pdf/renderer pdf-lib")
  }
  const { PDFDocument, PDFName } = lib
  const m = normalizeMeta(raw)
  const doc = await PDFDocument.load(fs.readFileSync(pdfPath), { updateMetadata: false })
  const producer = doc.getProducer() || "react-pdf"
  doc.setTitle(m.title, { showInWindowTitleBar: true })
  doc.setAuthor(m.author)
  doc.setSubject(m.subject)
  doc.setKeywords([m.keywords.join(", ")])
  doc.setCreator(m.creatorTool || "Heavy Metal Certified scholarly-pdf")
  doc.setProducer(producer)
  doc.setLanguage(m.language || "en-US")
  const xml = buildXmp({ ...m, producer })
  const stream = doc.context.stream(new TextEncoder().encode(xml), { Type: "Metadata", Subtype: "XML" })
  doc.catalog.set(PDFName.of("Metadata"), doc.context.register(stream))
  fs.writeFileSync(pdfPath, await doc.save({ useObjectStreams: false, updateFieldAppearances: false }))
  return m
}
