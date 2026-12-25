import identity from "../../data/researcher-identity.json"
import { KAREN_PERSON, PALEO_ORGANIZATION } from "../../tools/lib/researcher-schema.mjs"

export default function ResearcherProfileMetadata({ frontmatter, slug }: {
  frontmatter: Record<string, unknown> | undefined
  slug: string | undefined
}) {
  if (frontmatter?.type !== "author-profile" || slug !== "authors/karen-pendergrass") return null
  const url = identity.profiles.heavyMetalCertified
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ProfilePage", "@id": `${url}#profile`, url,
        name: identity.name, mainEntity: { "@id": identity.personId } },
      {
        ...KAREN_PERSON,
        image: "https://heavymetalcertified.com/static/authors/karen-pendergrass-red.png",
        description: "Karen Pendergrass is a standards architect and independent researcher. She co-founded the Paleo Foundation, founded and serves as standards architect of the Institute of Contaminant Standards, designed the Heavy Metal Index evidence system, and founded Microbiome Medicine, WikiBiome, and the Microbial Metallomics textbook series.",
        knowsAbout: [
          ...identity.researchTopics,
          "Heavy metal certification standards",
          "Supplier ingredient remediation",
          "Lot-level laboratory records",
        ],
        affiliation: [
          ...(KAREN_PERSON.affiliation as Record<string, unknown>[]),
          { "@type": "Organization", "@id": "https://microbialmetallomics.com/#organization", name: "Microbial Metallomics", url: "https://microbialmetallomics.com/" },
          { "@type": "Organization", "@id": "https://heavymetalindex.com/#organization", name: "Heavy Metal Index", url: "https://heavymetalindex.com/" },
          { "@type": "Organization", "@id": "https://tecrid.com/#organization", name: "TECRID", url: "https://tecrid.com/" },
          { "@type": "Organization", "@id": "https://vle.exchange/#organization", name: "Verified Lot Exchange", url: "https://vle.exchange/" },
          { "@type": "Organization", name: "Microbiome Medicine", url: "https://microbiomemedicine.com/" },
          { "@type": "Organization", name: "WikiBiome", url: "https://www.wikibiome.com/" },
        ],
        sameAs: [
          ...(KAREN_PERSON.sameAs as string[]),
          "https://microbialmetallomics.com/",
          "https://microbialmetallomics.com/people/karen-pendergrass",
          "https://www.wikibiome.com/researchers/0000-0002-2348-7259",
          "https://microbiomemedicine.com/",
        ],
      },
      { "@type": "Organization", "@id": identity.affiliations[0].id,
        name: identity.affiliations[0].name, url: identity.affiliations[0].url },
      PALEO_ORGANIZATION,
    ],
  }
  return <script type="application/ld+json" data-researcher-profile
    dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
}
