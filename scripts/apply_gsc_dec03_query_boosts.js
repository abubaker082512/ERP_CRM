const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

// Exact winning & rising queries exported from Google Search Console (2026-12-03)
const GSC_EXACT_BOOSTS = {
  "retail-supermarkets": {
    metaTitle: "Cheap Retail ERP Software & Supermarket Barcode POS ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Looking for cheap retail ERP software? Get sub-second barcode POS, multi-store stock transfers, lot expiry tracking & automated GAAP ledgers. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap retail erp software",
      "cheap retail pos software",
      "affordable retail erp",
      "multi store retail inventory software",
    ],
  },
  "padel-clubs": {
    extraKeywords: [
      "padel club management software",
      "padel venue software",
      "padel booking crm",
    ],
  },
  "hospitality-hotels": {
    metaTitle: "Hotel PMS, Reporting & Hospitality BI Software ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Unified cloud hotel ERP & business intelligence software for hospitality managing multiple revenue streams: room folios, dining KDS POS, hotel reporting & GAAP accounting for $1/mo.",
    extraKeywords: [
      "hotel business intelligence software",
      "hotel reporting software",
      "erp solutions for hospitality businesses managing multiple revenue streams",
      "hotel software saas",
      "erp hotels",
      "hotel erp systems",
    ],
  },
  "construction-contracting": {
    metaTitle: "AI-Powered Construction ERP, BOQ Costing & Contractor Software ($1/Mo) | BERAXIS AI",
    metaDescription:
      "AI-powered construction ERP replacing Robaws & expensive Odoo consultancies. Track milestone BOQ job costing, subcontractor progress claims & architecture milestone billing for $1/mo.",
    extraKeywords: [
      "ai-powered construction erp",
      "robaws alternative",
      "architecture accounting platforms milestone billing",
      "construction project costing ERP",
    ],
  },
  "call-centers-bpo": {
    extraKeywords: [
      "dialers software bpo",
      "ai voice agent erp",
      "enterprise speech ai crm",
      "bpo call center software $1/mo",
    ],
  },
  "real-estate": {
    extraKeywords: [
      "mobile CRM for leasing agents track leads viewings conversion rates",
      "no code real estate leasing dashboard",
      "property brokerage crm",
    ],
  },
  "manufacturing": {
    extraKeywords: [
      "cloud erp for manufacturers remote access real-time visibility",
      "rds alternatives for industrial erp applications",
      "industrial manufacturing mrp software",
    ],
  },
  "agriculture-agritech": {
    extraKeywords: [
      "solar manager mobile apps erp",
      "solar epc monitoring and billing software",
      "agri supply chain erp",
    ],
  },
  "dental-clinics": {
    extraKeywords: [
      "salesforce health cloud alternatives",
      "affordable healthcare clinic emr",
    ],
  },
  "education-academies": {
    extraKeywords: [
      "salesforce education cloud alternatives",
      "affordable school erp alternative",
    ],
  },
};

function applyBoosts(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) return;
  let src = fs.readFileSync(fullPath, "utf8");

  for (const [slug, cfg] of Object.entries(GSC_EXACT_BOOSTS)) {
    const startToken = `  "${slug}": {`;
    const idx = src.indexOf(startToken);
    if (idx === -1) continue;
    const nextIdx = src.indexOf('\n  "', idx + startToken.length);
    const blockEnd = nextIdx === -1 ? src.length : nextIdx;
    let block = src.slice(idx, blockEnd);

    if (cfg.metaTitle) {
      block = block.replace(/metaTitle:\s*"[^"]*"/, `metaTitle: ${JSON.stringify(cfg.metaTitle)}`);
    }
    if (cfg.metaDescription) {
      block = block.replace(/metaDescription:\s*"[^"]*"/, `metaDescription: ${JSON.stringify(cfg.metaDescription)}`);
    }
    if (cfg.extraKeywords) {
      block = block.replace(/keywords:\s*\[([\s\S]*?)\]/, (m, inner) => {
        const existing = [...inner.matchAll(/"([^"]+)"/g)].map((x) => x[1]);
        const merged = Array.from(new Set([...cfg.extraKeywords, ...existing]));
        return (
          "keywords: [\n      " +
          merged.map((k) => JSON.stringify(k)).join(",\n      ") +
          "\n    ]"
        );
      });
    }

    src = src.slice(0, idx) + block + src.slice(blockEnd);
  }

  fs.writeFileSync(fullPath, src, "utf8");
  console.log("Applied GSC query boosts to:", relPath);
}

applyBoosts("lib/industryData.ts");
applyBoosts("frontend/lib/industryData.ts");
