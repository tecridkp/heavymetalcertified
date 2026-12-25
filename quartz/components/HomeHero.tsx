import { homeStats } from "./generated/home-stats"

// HMTC-HOME-GLANCE-THIN-1: homepage glance is these three live rows only.
const GLANCE_LABELS = [
  "Subcategory standards in force",
  "Live DOIs",
  "Priority metals",
] as const

function glanceKey(label: string) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

function glanceRows(candidates: readonly (readonly string[])[]): [string, string][] {
  const byLabel = new Map<string, string>()
  for (const row of candidates) {
    if (Array.isArray(row) && row.length >= 2) byLabel.set(String(row[0]), String(row[1]))
  }
  return GLANCE_LABELS.flatMap((label) => {
    const value = byLabel.get(label)
    return value == null ? [] : [[label, value]]
  })
}

export function HomeHero({ fm }: { fm: Record<string, any> }) {
  const generated = Array.isArray(homeStats.snapshot_rows) ? homeStats.snapshot_rows : []
  const fallback = Array.isArray(fm.home_snapshot) ? fm.home_snapshot : []
  const rows = glanceRows(generated.length ? generated : fallback)
  return (
    <section class="hmtc-home-hero" aria-label="Heavy Metal Tested & Certified" style="background:#480C24;color:#F1EBDF" data-no-cite>
      <div class="hmtc-home-hero-grid">
        <div class="hmtc-home-copy">
          <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px">
            <img src="/static/heavy-metal-tested-certified-seal.png" alt="Heavy Metal Tested &amp; Certified official certification seal by the Institute of Contaminant Standards" title="Heavy Metal Tested &amp; Certified Official Seal" width="1286" height="1285" style="display:block;width:54px;height:auto" />
            <span style="font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#EAA221">Heavy Metal Tested &amp; Certified (HMTc)</span>
          </div>
          <h1 class="hmtc-home-title" style="color:#F1EBDF">A mark that says what it means{" "}<br class="hmtc-home-title-break" /><span style="color:#EAA221">in less than a split second.</span></h1>
          <p class="hmtc-home-dek" style="color:#F1EBDF">Buyers should never have to guess what &ldquo;clean&rdquo; means or email you to ask if a batch was heavy metal tested. Heavy Metal Tested &amp; Certified puts third-party heavy metal testing, publicly available numeric standards, and checkable lot-level lab proof right on the pack, cutting consumer friction and building instant trust.</p>
          <div id="site-search" class="hmtc-hero-search">
            <form class="hmtc-search-form" role="search" aria-label="Search the site" action="/" method="get">
              <label class="hmi-sr-only" for="site-search-input">Search standards, briefings and analytes</label>
              <div class="hmtc-search-field">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
                <input id="site-search-input" name="q" type="search" placeholder="Search standards, briefings, analytes..." autocomplete="off" aria-describedby="site-search-status" aria-controls="site-search-results" />
                <button type="submit">Search</button>
              </div>
            </form>
            <div class="hmtc-search-response" hidden>
              <div id="site-search-status" class="hmtc-search-status" role="status" aria-live="polite"></div>
              <ul id="site-search-results" class="hmtc-search-results" aria-label="Search results" hidden></ul>
            </div>
          </div>
          <nav class="hmtc-home-actions" aria-label="Explore certification">
            <a class="hmtc-home-action hmtc-home-action--primary" href="/standards" style="background:#EAA221;color:#480C24;border-color:#EAA221">Browse Public Standards</a>
            <a class="hmtc-home-action" href="/apply" style="background:#F1EBDF;color:#480C24;border-color:#F1EBDF">Apply for the 50-Brand Founding Cohort</a>
            <a class="hmtc-home-action" href="/how-to-get-certified">How to Get Certified</a>
            <a class="hmtc-home-action" href="/pricing">Pricing</a>
          </nav>
        </div>
        <aside class="hmtc-home-sidebar" aria-label="Program snapshot">
          <section class="hmtc-home-snapshot" aria-label="Program snapshot">
            <div class="hmtc-home-snapshot-inner"><h2>Program at a glance</h2>
            <dl>{rows.map(([label,value]) => <div key={label} data-glance-row={glanceKey(label)}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <a href="/standards">Explore the standards register <span aria-hidden="true">-&gt;</span></a></div>
          </section>
        </aside>
      </div>
    </section>
  )
}
