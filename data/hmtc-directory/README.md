# HMTc directory pages

Adapted from the approved Second Brain template standards/hmtc-directory-page-template/.
tools/postbuild-hmtc-directory.mjs writes these standalone pages to the public output after the Quartz build.
The matching content/brands.md and content/verify.md entries keep the site search index consistent.

Non-production builds show a small Preview label and prevent indexing. Vercel production builds remove the label and allow indexing.

Certification record: ICS-HMTC-2027-0001, TECRID·LLTIE5A-26-X2WX3UHC, lot KAS 118 K/B.
The only exception to the signed-agreement rule is Kasandrinos, granted by Karen Pendergrass on December 31, 2026 at 7:00 PM Asia/Nicosia.
Do not publish COA test values or link to the laboratory report.
The HMTc logo must remain byte-identical to standards/logos/HMTc-logo-FINAL-2026-12-31.png.

## Certificate downloads

Store approved public certificate PDFs in `data/hmtc-directory/certificates/` and add one entry per certificate to `data/hmtc-directory/certificate-downloads.json`: certificate number, relative file path, download filename, and SHA-256.
On `site/verify.html`, place a `<dt>TECRID</dt>` row with `<dd data-certificate-number="...">`, an inner `<div class="verify-certificate-links">`, the TECRID link, and a `Download certificate (PDF)` anchor with class `btn ghost certificate-download`.
The postbuild script publishes the listed PDFs with a content hash in the URL and connects each one to the matching certificate. Records without an entry show no download.
Only list certificates approved for public display. Never list laboratory reports.
Test: `node --test tools/tests/certificate-downloads.test.mjs`.
