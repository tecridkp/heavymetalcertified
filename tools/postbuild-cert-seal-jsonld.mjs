#!/usr/bin/env node
// postbuild-cert-seal-jsonld.mjs: add ImageObject JSON-LD for the canonical
// black-and-white Heavy Metal Tested & Certified seal on every built page that
// shows it (top nav on all pages, plus the homepage, /mark, and /apply artwork),
// so Google Images can associate the seal with its name, caption, and credit.
// Idempotent: reruns replace the owned block instead of duplicating it.

import fs from "node:fs"
import path from "node:path"

const PUBLIC = path.join(process.cwd(), "public")
const CERT_BASE = "https://heavymetalcertified.com"
const SEAL_FILE = "heavy-metal-tested-certified-seal.png"
const SEAL_URL = `${CERT_BASE}/static/${SEAL_FILE}`
const MARKER = "data-cert-seal-image"

const sealImage = {
  "@context": "https://schema.org",
  "@type": "ImageObject",
  "@id": `${SEAL_URL}#image`,
  contentUrl: SEAL_URL,
  url: SEAL_URL,
  name: "Heavy Metal Tested & Certified Official Seal",
  description:
    "Official certification mark for Heavy Metal Tested & Certified (HMTc) by the Institute of Contaminant Standards.",
  caption:
    "Heavy Metal Tested & Certified official certification seal by the Institute of Contaminant Standards",
  width: 1286,
  height: 1285,
  encodingFormat: "image/png",
  creditText: "Institute of Contaminant Standards",
  copyrightNotice: "Institute of Contaminant Standards",
  creator: { "@type": "Organization", name: "Institute of Contaminant Standards", url: "https://contaminantstandards.com" },
  copyrightHolder: { "@type": "Organization", name: "Institute of Contaminant Standards" },
}

const tag = `<script type="application/ld+json" ${MARKER}>${JSON.stringify(sealImage).replace(/</g, "\\u003c")}</script>`
const owned = new RegExp(`<script\\b[^>]*${MARKER}[^>]*>[\\s\\S]*?</script>`, "gi")

function* htmlFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* htmlFiles(full)
    else if (entry.isFile() && entry.name.endsWith(".html")) yield full
  }
}

let injected = 0
for (const file of htmlFiles(PUBLIC)) {
  let html = fs.readFileSync(file, "utf8")
  const showsSeal = html.includes(SEAL_FILE)
  const had = owned.test(html)
  owned.lastIndex = 0
  if (!showsSeal && !had) continue
  html = html.replace(owned, "")
  if (showsSeal) {
    if (!html.includes("</head>")) throw new Error(`${file} has no </head> for seal ImageObject`)
    html = html.replace("</head>", `${tag}</head>`)
    injected++
  }
  fs.writeFileSync(file, html, "utf8")
}
console.log(`postbuild-cert-seal-jsonld: injected seal ImageObject into ${injected} pages.`)
