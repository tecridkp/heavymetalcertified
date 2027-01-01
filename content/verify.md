---
title: Verify a certificate
type: verify
audience: [regulator, consumer, retailer-compliance]
description: "Check a lot number, a certificate number or a product code against the register. One query returns one record: what it was certified against, on which analyte panel, in which basis, and whether that certificate is in force today."
snapshot:
  - { k: "Certificates in force", v: "1" }
  - { k: "Standards available", v: "15" }
  - { k: "Register opened", v: "2027-01-01" }
  - { k: "Lookup routes", v: "3" }
connections:
  - { label: "The standard this certifies against", href: "/standards" }
  - { label: "Mark usage and scope", href: "/program/structure" }
  - { label: "Apply for certification", href: "/apply" }
  - { label: "Heavy Metal Index: evidence base", href: "https://heavymetalindex.com" }
---
<section id="lookup">
<h2>Look up a certificate</h2>
<p><a href="/verify?id=ICS-HMTC-2027-0001">Verify certificate ICS-HMTC-2027-0001</a> for <a href="/brands/kasandrinos/products/organic-extra-virgin-olive-oil">Kasandrinos Organic Extra Virgin Olive Oil</a>.</p>
<p>Look up a certificate using its certificate number, TECRID identifier or lot number.</p>
</section>

<section id="regulators">
  <h2 style="font-family:Lora,serif;font-weight:400;font-size:30px;line-height:1.2;color:#2b1f1f;border-bottom:1px solid #e8e1db;padding-bottom:10px;margin:0 0 20px">For regulators</h2>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:72ch">A regulator or a state attorney general needs three things from a certifier: the standard a product was held to, the evidence that standard rests on, and the ability to check both without asking permission. All three are public here.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));gap:1px;background:#e8e1db;border:1px solid #e8e1db;margin-bottom:20px">
    <div style="background:#fffdfb;padding:18px 19px"><div style="font-family:Lora,serif;font-size:18px;line-height:1.3;color:#2b1f1f;margin-bottom:8px">The standard, in full</div><p style="font-size:14px;line-height:1.7;color:#3f3a3a;margin:0">Every threshold, its pooled value before rounding, the rationale tag, the contributing source count and the sensitivity band. Published, versioned and dated.</p></div>
    <div style="background:#fffdfb;padding:18px 19px"><div style="font-family:Lora,serif;font-size:18px;line-height:1.3;color:#2b1f1f;margin-bottom:8px">The evidence beneath it</div><p style="font-size:14px;line-height:1.7;color:#3f3a3a;margin:0">Each limit traces to source records on the Heavy Metal Index, which is operated separately and does not depend on this program.</p></div>
    <div style="background:#fffdfb;padding:18px 19px"><div style="font-family:Lora,serif;font-size:18px;line-height:1.3;color:#2b1f1f;margin-bottom:8px">The gap, named</div><p style="font-size:14px;line-height:1.7;color:#3f3a3a;margin:0">Where a limit sits tighter or looser than the literature strictly supports, the standard says so and says why. Nothing is asserted as settled that is not.</p></div>
    <div style="background:#fffdfb;padding:18px 19px"><div style="font-family:Lora,serif;font-size:18px;line-height:1.3;color:#2b1f1f;margin-bottom:8px">The conformity record</div><p style="font-size:14px;line-height:1.7;color:#3f3a3a;margin:0">Lot-level laboratory reports and chain of custody are produced to a regulator on request, without a subpoena.</p></div>
  </div>
  <p style="font-size:16.5px;line-height:1.78;color:#3f3a3a;margin:0 0 18px;max-width:72ch">Requests for the full lot-level record behind a certificate, including laboratory reports and chain of custody, are handled directly. The program does not require a subpoena to produce its own conformity evidence to a regulator.</p>
</section>

**Program basis and material-connection disclosure:** Heavy Metal Tested & Certified (HMTc) is a voluntary third-party certification program licensed for a fee. Every seal and verification record ties to a published subcategory standard, edition, numeric limit table, and tested lot scope verified by ISO/IEC 17025 accredited laboratory analysis. Full standards: [/standards](/standards).
