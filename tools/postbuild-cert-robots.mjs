#!/usr/bin/env node
// postbuild-cert-robots.mjs: write the cert site's robots.txt at the site root.
//
// Purpose: advertise the auto-generated sitemaps for crawler auto-discovery and
// explicitly allow AI search/retrieval crawlers (OAI-SearchBot, PerplexityBot,
// Claude-SearchBot). Per-page indexing control is handled separately by the
// noindex meta tag in Head.tsx.

import fs from "node:fs"
import path from "node:path"

const PUBLIC = path.join(process.cwd(), "public")
const SITE = "https://heavymetalcertified.com"

const body = `# heavymetalcertified.com
# Heavy Metal Tested & Certified: published standards & certification authority.

User-agent: *
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

Sitemap: ${SITE}/sitemap.xml
Sitemap: ${SITE}/sitemap-scholarly.xml
Sitemap: ${SITE}/sitemap-articles.xml
`

fs.mkdirSync(PUBLIC, { recursive: true })
fs.writeFileSync(path.join(PUBLIC, "robots.txt"), body, "utf8")
console.log("postbuild-cert-robots: wrote public/robots.txt")
