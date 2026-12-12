---
title: How HMTc standards are made
type: program
audience: [regulator, brand-legal, retailer-compliance, certifier]
description: "How each HMTc standard is derived, dated, revised and cited, from Heavy Metal Index evidence to a DOI and a machine-readable data package."
updated: 2026-12-12
breadcrumb_leaf: Standards methodology
snapshot_title: Standards methodology
author: "Institute of Contaminant Standards"
scholar_eligible: false
snapshot:
  - { k: "Edition cycle", v: "Annual, CalVer" }
  - { k: "Publish / effective", v: "1 March / 1 June" }
  - { k: "Comment window", v: "90 days from 1 December" }
  - { k: "Out of cycle", v: "Interim Revision Amendment, 3 triggers" }
connections:
  - { label: "Method v1 to Method v2", href: "/program/method" }
  - { label: "How limits are derived", href: "/program/structure" }
  - { label: "The subcategory standards register", href: "/standards" }
  - { label: "Testing rules: core four, tin and packaging, baseline", href: "/program/testing-rules" }
  - { label: "Regulatory Watch", href: "/articles/regulatory-watch" }
  - { label: "Example: olive oil standard (HMTC-STD-30)", href: "/standards/olive-oil" }
  - { label: "Heavy Metal Index", href: "https://heavymetalindex.com" }
rail_box:
  variant: note
  title: "Scope of this page"
  body: "This page states how HMTc standards are produced and maintained. It sets no limit itself. Each standard page names its own instruments, dates and change log."
---

<section id="boundary" class="hmtc-section">
  <h2 style="font-family:Lora,serif;font-weight:400;font-size:30px;line-height:1.2;color:#2b1f1f;border-bottom:1px solid #e8e1db;padding-bottom:10px">Two programs, one boundary</h2>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">The Heavy Metal Index (HMI) and Heavy Metal Tested &amp; Certified (HMTc) are separate programs with separate editorial processes, both operated by the Institute of Contaminant Standards. HMI decides which analytes are worth testing in a food. HMTc states the government limits that apply and the threshold a certified lot must meet.</p>
  <div style="overflow-x:auto">
  <table>
    <thead>
      <tr>
        <th></th>
        <th>HMI ingredient record</th>
        <th>HMTc standard</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Question answered</td>
        <td>Which metals occur in this food, by what pathway, at what measured levels, with what regulatory and toxicological weight</td>
        <td>What is the strictest government limit for each retained analyte, and what must a certified lot meet</td>
      </tr>
      <tr>
        <td>Identifier</td>
        <td>DOI under prefix 10.83376 (for example 10.83376/hmi.ingredient.olive-oil)</td>
        <td>DOI under prefix 10.83138 (for example 10.83138/hmtc.std.30.olive-oil) and a Standard ID (for example HMTC-STD-30)</td>
      </tr>
      <tr>
        <td>Output</td>
        <td>Analyte materiality: included, conditional or not material, with evidence counts</td>
        <td>Limit table: analyte, limit, unit, basis, binding instrument, read-across flag</td>
      </tr>
      <tr>
        <td>Never does</td>
        <td>State a certification threshold or use HMTc values as evidence</td>
        <td>Use occurrence statistics to set a limit value</td>
      </tr>
    </tbody>
  </table>
  </div>
  <p style="font-size:13.5px;line-height:1.7;color:#736b6b;margin:0 0 20px;max-width:84ch">In DataCite, each HMTc standard record Cites its HMI companion record, and the HMI record IsCitedBy the standard. HMTc limit values are not derived from HMI content.</p>
</section>

<section id="pipeline" class="hmtc-section">
  <h2 style="font-family:Lora,serif;font-weight:400;font-size:30px;line-height:1.2;color:#2b1f1f;border-bottom:1px solid #e8e1db;padding-bottom:10px">The six step derivation pipeline</h2>
  <ol style="font-size:16px;line-height:1.75;color:#3f3a3a;max-width:var(--prose-max);margin:0 0 18px">
    <li>Evidence decides the panel. The HMI record for the food classifies each metal as included, conditional (for example, only with tin or aluminum packaging) or not material, using four criteria: repeated quantified occurrence, a plausible pathway, regulatory relevance and toxicological weight.</li>
    <li>Primary text is compiled. For every retained analyte, the maximum level of every tracked jurisdiction is read from the primary legal text, with the instrument ID, article or table, effective date and the date it was checked.</li>
    <li>Values are put on one basis. Each government value is converted, with at most one disclosed conversion, to the product's own basis (for most foods, as sold, in &micro;g/kg).</li>
    <li>The strictest value is selected. The HMTc limit is the lowest government maximum level in force for the product. Where no government regulates the exact product, the standard uses a disclosed read-across from the nearest government value for an analogous product. Where a value is carried from a guideline that is no longer in force, it is labeled an HMTc house benchmark. A number is never invented from occurrence data.</li>
    <li>Species are bounded by their totals. Inorganic arsenic can never exceed total arsenic, and methylmercury can never exceed total mercury, so each species is bounded by its parent total and speciated by reflex whenever the total exceeds its limit.</li>
    <li>The edition is verified and published. Every value is traced to primary text or a labeled read-across, then published as a web page, a PDF, a Frictionless data package and a DataCite DOI record, each checked live on the day of publication.</li>
  </ol>
</section>

<section id="calendar" class="hmtc-section">
  <h2 style="font-family:Lora,serif;font-weight:400;font-size:30px;line-height:1.2;color:#2b1f1f;border-bottom:1px solid #e8e1db;padding-bottom:10px">Annual edition cycle</h2>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">Standards change on a fixed annual calendar, so brands, laboratories and regulators always know when a limit can move. Editions are named by calendar year (CalVer): Edition 2027, with interim revisions numbered 2027.1, 2027.2 and so on.</p>
  <div style="overflow-x:auto">
  <table>
    <thead>
      <tr>
        <th>Step</th>
        <th>Date</th>
        <th>What happens</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Comment window opens</td>
        <td>1 December</td>
        <td>The draft edition is posted for a 90 day public comment period.</td>
      </tr>
      <tr>
        <td>Publication</td>
        <td>1 March</td>
        <td>The edition, its PDF, data package, change log and DataCite record go live and are verified the same day.</td>
      </tr>
      <tr>
        <td>Effective date</td>
        <td>1 June</td>
        <td>The edition takes effect about three months after publication; certificates issued after this date cite it.</td>
      </tr>
      <tr>
        <td>Framework review</td>
        <td>1 December</td>
        <td>This methodology is reviewed once a year when the comment window opens. Editorial fixes may be made at any time.</td>
      </tr>
    </tbody>
  </table>
  </div>
  <p style="font-size:13.5px;line-height:1.7;color:#736b6b;margin:0 0 20px;max-width:84ch">Every standard page states its edition, issued date, effective date, next scheduled edition and a dated change log. Dates are ISO 8601.</p>
</section>

<section id="regulatory-watch" class="hmtc-section">
  <h2 style="font-family:Lora,serif;font-weight:400;font-size:30px;line-height:1.2;color:#2b1f1f;border-bottom:1px solid #e8e1db;padding-bottom:10px">Quarterly Regulatory Watch</h2>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">On the first business day of January, April, July and October, the Regulatory Watch scans for new and amended government limits. Each candidate row carries the instrument ID, the primary text, the product scope, the old and new value, the government effective date and the proposed HMTc action.</p>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">A Regulatory Watch candidate is a preview only. It is not part of any standard until an annual edition or an Interim Revision Amendment adopts it.</p>
</section>

<section id="ira" class="hmtc-section">
  <h2 style="font-family:Lora,serif;font-weight:400;font-size:30px;line-height:1.2;color:#2b1f1f;border-bottom:1px solid #e8e1db;padding-bottom:10px">Interim Revision Amendments: three triggers only</h2>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">Outside the annual cycle, a standard changes only through an Interim Revision Amendment (IRA), and only for one of three triggers:</p>
  <ol style="font-size:16px;line-height:1.75;color:#3f3a3a;max-width:var(--prose-max);margin:0 0 18px">
    <li>A government sets a stricter binding limit than the current HMTc value for a retained analyte in the product or a defined analog. Because HMTc takes the strictest limit, the HMTc value follows.</li>
    <li>The binding instrument is repealed or withdrawn.</li>
    <li>A documented error is found in the published edition.</li>
  </ol>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">An IRA that implements a government tightening takes effect on the later of the government's own effective date and 30 days after publication. An error correction takes effect on publication. Comment on an IRA is shortened to 14 days where a statute fixes the date, and the Regulatory Watch row serves as public notice.</p>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">Loosening never triggers an IRA. If the binding government limit is raised, or repealed in favor of a looser one, the HMTc value waits for the next annual edition.</p>
</section>

<section id="transition" class="hmtc-section">
  <h2 style="font-family:Lora,serif;font-weight:400;font-size:30px;line-height:1.2;color:#2b1f1f;border-bottom:1px solid #e8e1db;padding-bottom:10px">Transition rule for certified lots</h2>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">HMTc follows the transitional pattern of EU Regulation 2023/915. A lot certified under a prior edition or IRA before the new effective date stays valid until its own certificate expiry or the product's date of minimum durability, whichever is earlier. The brand bears the burden of proving the date the lot was certified, using the ledger certificate date and the TECRID record. A new lot, a new source or a retest after the effective date uses the new edition. Brands in good standing receive the Regulatory Watch notice when a candidate touches their category.</p>
</section>

<section id="citation" class="hmtc-section">
  <h2 style="font-family:Lora,serif;font-weight:400;font-size:30px;line-height:1.2;color:#2b1f1f;border-bottom:1px solid #e8e1db;padding-bottom:10px">Citing a standard and its data</h2>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">Every HMTc standard has a DataCite DOI under the 10.83138 prefix and a Standard ID. The DataCite record carries three public dates (Issued, Available and Valid), the edition as its version, a Cites relation to the HMI companion DOI and one References relation per binding legal instrument. Each new edition after the DOI freeze receives its own DOI, linked to the prior edition by IsNewVersionOf and IsPreviousVersionOf.</p>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">Cite a standard in this form:</p>
  <p style="font-family:'IBM Plex Mono',monospace;font-size:12px;line-height:1.75;color:#5a4141;margin:0 0 18px;max-width:84ch">Institute of Contaminant Standards. (2026). <em style="font-style:italic">Olive oil (virgin, refined, pomace): HMTc standard</em> (Edition 2026.1). Heavy Metal Tested &amp; Certified. <a href="https://doi.org/10.83138/hmtc.std.30.olive-oil" style="color:#1c43ad">https://doi.org/10.83138/hmtc.std.30.olive-oil</a></p>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">Each standard also ships a <a href="https://specs.frictionlessdata.io/data-package/" style="color:#1c43ad">Frictionless Data Package</a> at /static/standards/&lt;slug&gt;/datapackage.json, with a CSV limits table: one row per analyte with the limit, unit, basis, binding instrument, article or table, effective date, the date the text was checked, the read-across flag and every government value checked. The package carries the standard DOI and the HMI companion DOI. For example, the <a href="/static/standards/olive-oil/datapackage.json" style="color:#1c43ad">olive oil data package</a>.</p>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">Standard prose is licensed CC BY 4.0. Database rights in the compiled structured data are reserved by the Institute of Contaminant Standards, and the HMTc and ICS marks are trademarks that the license does not cover.</p>
</section>

<section id="governance" class="hmtc-section">
  <h2 style="font-family:Lora,serif;font-weight:400;font-size:30px;line-height:1.2;color:#2b1f1f;border-bottom:1px solid #e8e1db;padding-bottom:10px">Governance and conformity</h2>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">Every limit, edition date and rights line is approved by the Institute of Contaminant Standards before publication, and the approval is recorded against the published files. HMTc scheme documents are organized with reference to ISO/IEC 17067:2026, the current edition of the fundamentals of product certification and guidelines for product certification schemes (the 2013 edition is withdrawn). No claim of conformity or accreditation is made on this page.</p>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:var(--prose-max)">Limits of the approach: a government maximum level reflects that government's own risk assessment and feasibility judgment, and a read-across is the weakest form of limit in a standard, so read-across values are first in line for review whenever better regulatory text becomes available.</p>
</section>
