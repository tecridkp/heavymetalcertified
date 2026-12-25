#!/usr/bin/env node
// postbuild-cert-jsonld.mjs: inject the cross-site Organization, Dataset, and
// Certification entity graph into the cert homepage (plan 6.B / Gate 2).
//
// Shared stable IDs express the author/operator relationships. Uses active
// Schema.org types (Organization + sameAs, Dataset, Certification, WebSite, Service)
// rather than retired Google FAQPage or HowTo rich snippet types.

import fs from "node:fs"
import path from "node:path"

import {
  CERT_BASE,
  CERT_ORGANIZATION,
  CERT_ORGANIZATION_ID,
  CERT_SERVICE_ID,
  CERT_WEBSITE_ID,
  ICS_ORGANIZATION,
  KAREN_PERSON,
  KAREN_PERSON_ID,
  PALEO_ORGANIZATION,
  HMI_BASE,
  HMI_WEBSITE_ID,
  ICS_ORGANIZATION_ID,
  ICS_BASE,
  ICS_TEXTBOOKS_SERIES_ID,
  TECRID_BASE,
  TECRID_WEBSITE_ID,
  MM_BASE,
  MM_WEBSITE_ID,
} from "./lib/entity-graph.mjs"

const PUBLIC = path.join(process.cwd(), "public")
const CERT_DATASET_ID = `${CERT_BASE}/data#dataset`
const CERT_MARK_ID = `${CERT_BASE}/mark#certification`

const orgGraph = {
  "@context": "https://schema.org",
  "@graph": [
    ICS_ORGANIZATION,
    CERT_ORGANIZATION,
    KAREN_PERSON,
    PALEO_ORGANIZATION,
    {
      "@type": "WebSite",
      "@id": HMI_WEBSITE_ID,
      name: "Heavy Metal Index",
      url: HMI_BASE,
      description: "A public evidence system for heavy metal occurrence, exposure pathways, and regulatory sources.",
      creator: { "@id": KAREN_PERSON_ID },
      publisher: { "@id": ICS_ORGANIZATION_ID },
    },
    {
      "@type": "WebSite",
      "@id": TECRID_WEBSITE_ID,
      name: "TECRID",
      url: TECRID_BASE,
      description: "Verifiable laboratory evidence and COA integrity infrastructure for lot-level contaminant testing.",
      publisher: { "@id": ICS_ORGANIZATION_ID },
    },
    {
      "@type": "WebSite",
      "@id": MM_WEBSITE_ID,
      name: "Microbial Metallomics",
      url: MM_BASE,
      description: "Peer-reviewed clinical and analytical textbook series published by the Institute of Contaminant Standards (ISBN prefix 979-8-94583).",
      publisher: { "@id": ICS_ORGANIZATION_ID },
    },
    {
      "@type": "BookSeries",
      "@id": ICS_TEXTBOOKS_SERIES_ID,
      name: "ICS Supplier Ingredient Remediation Handbooks",
      url: `${ICS_BASE}/textbooks`,
      description: "25 live 2027 Edition supplier remediation handbooks with DataCite DOIs and Bowker ISBN-13s under ICS publisher prefix 979-8-94583.",
      publisher: { "@id": ICS_ORGANIZATION_ID },
      editor: { "@id": KAREN_PERSON_ID },
    },
    {
      "@type": "WebSite",
      "@id": CERT_WEBSITE_ID,
      name: "Heavy Metal Tested & Certified",
      alternateName: "HMTc",
      url: CERT_BASE,
      description:
        "Published heavy-metal testing limits for eight priority metals and third-party certification for food, supplements, and supply-chain products.",
      inLanguage: "en",
      publisher: { "@id": CERT_ORGANIZATION_ID },
    },
    {
      "@type": "Service",
      "@id": CERT_SERVICE_ID,
      serviceType: "Heavy metal testing and certification",
      name: "Heavy Metal Tested & Certified (HMTc) certification",
      url: `${CERT_BASE}/how-to-get-certified`,
      description:
        "Third-party certification of food, supplements, and supply-chain products against published numeric heavy-metal limits, verified by ISO/IEC 17025 accredited laboratory testing on a ten-analyte panel in the product's native basis.",
      provider: { "@id": CERT_ORGANIZATION_ID },
      areaServed: "US",
    },
    // Schema.org Certification node (Product Certification markup)
    {
      "@type": "Certification",
      "@id": CERT_MARK_ID,
      name: "Heavy Metal Tested & Certified (HMTc)",
      alternateName: "HMTc",
      url: `${CERT_BASE}/mark`,
      logo: `${CERT_BASE}/static/heavy-metal-tested-certified-seal.png`,
      description:
        "Third-party heavy metal certification mark backed by publicly published subcategory limits for eight priority metals (ten analytes), ISO/IEC 17025 laboratory testing billed at cost, and verifiable lot-level registry records.",
      issuedBy: { "@id": ICS_ORGANIZATION_ID },
      certificationStatus: "https://schema.org/CertificationActive",
      about: {
        "@type": "Thing",
        name: "Heavy metal limits for food, dietary supplements, and consumer packaged goods",
      },
    },
    // Schema.org Dataset node pointing to the canonical machine-readable standards export
    {
      "@type": "Dataset",
      "@id": CERT_DATASET_ID,
      name: "Heavy Metal Tested & Certified (HMTc) Published Subcategory Standards Dataset",
      url: `${CERT_BASE}/data`,
      description:
        "Machine-readable JSON and CSV export of published HMTc numeric limits for eight priority heavy metals (lead, cadmium, arsenic, mercury, nickel, tin, aluminum, chromium) per product subcategory in native basis.",
      creator: { "@id": CERT_ORGANIZATION_ID },
      publisher: { "@id": ICS_ORGANIZATION_ID },
      isAccessibleForFree: true,
      inLanguage: "en",
      distribution: [
        {
          "@type": "DataDownload",
          encodingFormat: "application/json",
          contentUrl: `${CERT_BASE}/data`,
        },
        {
          "@type": "DataDownload",
          encodingFormat: "text/csv",
          contentUrl: `${CERT_BASE}/data`,
        },
      ],
    },
  ],
}

const homepage = path.join(PUBLIC, "index.html")
if (!fs.existsSync(homepage)) {
  console.error("postbuild-cert-jsonld: public/index.html not found; run the build first.")
  process.exit(1)
}

let html = fs.readFileSync(homepage, "utf8")
const tag = `<script type="application/ld+json" data-cert-entity-graph>${JSON.stringify(orgGraph).replace(/</g, "\\u003c")}</script>`
// Refresh the owned graph, including legacy unmarked output. Preserve unrelated
// JSON-LD blocks and make reruns update changed identity data without duplication.
html = html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi, (block, json) => {
  try {
    const graph = JSON.parse(json)
    return graph["@graph"]?.some(node => node["@id"] === CERT_WEBSITE_ID) ? "" : block
  } catch { return block }
})
if (!html.includes("</head>")) throw new Error("Homepage has no head for entity metadata")
html = html.replace("</head>", `${tag}</head>`)
fs.writeFileSync(homepage, html, "utf8")
console.log("postbuild-cert-jsonld: refreshed author, organization, certification, dataset, and website graph.")
